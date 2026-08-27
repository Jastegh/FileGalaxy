import type {
  AssistantAnswer,
  FileNode,
  FileRelationship,
  FileType,
  SearchMatch,
} from '../types'

const STOP_WORDS = new Set([
  'a',
  'about',
  'all',
  'and',
  'anything',
  'everything',
  'file',
  'files',
  'find',
  'for',
  'from',
  'i',
  'in',
  'is',
  'me',
  'my',
  'of',
  'only',
  'show',
  'that',
  'the',
  'this',
  'to',
  'was',
  'where',
  'with',
])

const CONCEPT_EXPANSIONS: Record<string, string[]> = {
  ai: ['semantic', 'intelligence', 'search', 'ranking'],
  auth: ['authentication', 'oauth', 'login', 'token'],
  authentication: ['auth', 'oauth', 'login', 'token'],
  cloud: ['aws', 'azure', 'serverless', 'architecture'],
  frontend: ['react', 'tsx', 'ui', 'design', 'galaxy'],
  hackathon: ['cursor', 'galaxy', 'judging', 'demo'],
  japan: ['travel', 'tokyo', 'kyoto', 'flight', 'hotel'],
  login: ['auth', 'authentication', 'oauth', 'token'],
  pdfs: ['pdf'],
  resume: ['career', 'job', 'application'],
  screenshot: ['png', 'image', 'screen'],
  screenshots: ['png', 'image', 'screen'],
  yesterday: ['recent'],
}

const PROJECT_SUMMARIES: Record<string, string> = {
  'Cursor Hackathon':
    'A React prototype for exploring files by meaning, finding forgotten documents, and making file relationships visible.',
  'Job Search':
    'An active job-search space containing resume versions, application material, and interview preparation.',
  'Japan Trip':
    'A ten-day Japan trip with travel confirmations, an itinerary, identity documents, and a working budget.',
  Downloads:
    'A mixed staging area containing repeat downloads, screenshots, a stale installer, and several project artifacts.',
  'Cloud Learning':
    'An AWS-focused learning space combining study notes, cloud architecture references, and small code labs.',
  'Personal Finance':
    'A lightweight collection of budgets, receipts, and notes used for expense and tax tracking.',
}

const TYPE_BY_EXTENSION: Record<string, FileType> = {
  css: 'Code',
  html: 'Code',
  js: 'Code',
  json: 'Code',
  jsx: 'Code',
  py: 'Code',
  ts: 'Code',
  tsx: 'Code',
  doc: 'Document',
  docx: 'Document',
  md: 'Document',
  pdf: 'Document',
  txt: 'Document',
  gif: 'Image',
  jpeg: 'Image',
  jpg: 'Image',
  png: 'Image',
  webp: 'Image',
  csv: 'Spreadsheet',
  xls: 'Spreadsheet',
  xlsx: 'Spreadsheet',
  '7z': 'Archive',
  rar: 'Archive',
  zip: 'Archive',
  mov: 'Video',
  mp4: 'Video',
  dmg: 'Installer',
  exe: 'Installer',
  msi: 'Installer',
}

function clean(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()
}

function queryTerms(query: string) {
  const raw = clean(query).split(/\s+/).filter((term) => term && !STOP_WORDS.has(term))
  return [...new Set(raw.flatMap((term) => [term, ...(CONCEPT_EXPANSIONS[term] ?? [])]))]
}

function fuzzyTermMatch(text: string, term: string) {
  if (text.includes(term)) return true
  if (term.length < 4) return false

  let cursor = 0
  for (const character of text) {
    if (character === term[cursor]) cursor += 1
    if (cursor === term.length) return true
  }
  return false
}

export function rankFiles(files: FileNode[], query: string): SearchMatch[] {
  const normalizedQuery = clean(query)
  const terms = queryTerms(query)
  if (!normalizedQuery || terms.length === 0) return []

  const wantsRecent = /\b(recent|latest|yesterday|this week|working on)\b/i.test(query)
  const wantsYesterday = /\byesterday\b/i.test(query)
  const wantsPdf = /\bpdfs?\b/i.test(query)
  const wantsImages = /\b(screenshots?|images?|photos?)\b/i.test(query)
  const wantsCode = /\b(code|implemented|implementation)\b/i.test(query)
  const reference = new Date('2026-08-26T23:59:00.000Z')

  return files
    .map((item) => {
      const name = clean(item.name)
      const path = clean(item.path)
      const summary = clean(item.summary)
      const project = clean(item.project ?? '')
      const category = clean(item.semanticCategory)
      const tags = clean(item.tags.join(' '))
      const reasons: string[] = []
      let score = 0

      if (name.includes(normalizedQuery)) {
        score += 72
        reasons.push('exact filename match')
      }

      for (const term of terms) {
        if (name.includes(term)) {
          score += 28
          if (!reasons.some((reason) => reason.startsWith('filename'))) {
            reasons.push(`filename mentions “${term}”`)
          }
        } else if (fuzzyTermMatch(name, term)) {
          score += 9
          if (!reasons.includes('similar filename')) reasons.push('similar filename')
        }

        if (project.includes(term)) {
          score += 18
          if (!reasons.includes('same project')) reasons.push('same project')
        }
        if (category.includes(term)) {
          score += 13
          if (!reasons.includes('semantic category')) reasons.push('semantic category')
        }
        if (tags.includes(term)) {
          score += 15
          if (!reasons.some((reason) => reason.startsWith('tagged'))) reasons.push(`tagged “${term}”`)
        }
        if (summary.includes(term)) {
          score += 12
          if (!reasons.some((reason) => reason.startsWith('content'))) reasons.push(`content mentions “${term}”`)
        }
        if (path.includes(term)) {
          score += 7
          if (!reasons.includes('path context')) reasons.push('path context')
        }
      }

      if (wantsPdf && item.extension === 'pdf') {
        score += 30
        reasons.push('PDF document')
      }
      if (wantsImages && item.fileType === 'Image') {
        score += 30
        reasons.push('image match')
      }
      if (wantsCode && item.fileType === 'Code') {
        score += 22
        reasons.push('source code')
      }

      const modified = new Date(item.modifiedAt)
      const ageInDays = (reference.getTime() - modified.getTime()) / 86_400_000
      if (wantsYesterday && ageInDays >= 1 && ageInDays < 2) {
        score += 42
        reasons.push('modified yesterday')
      } else if (wantsRecent && ageInDays <= 7) {
        score += Math.max(4, 24 - ageInDays * 2)
        reasons.push('recently modified')
      }

      return {
        file: item,
        score,
        confidence: Math.min(0.99, Math.max(0.42, 0.48 + score / 180)),
        reasons: [...new Set(reasons)].slice(0, 3),
      }
    })
    .filter((match) => match.score >= 11)
    .sort((a, b) => b.score - a.score || b.file.importanceScore - a.file.importanceScore)
}

export function answerQuestion(files: FileNode[], query: string, scopeLabel: string): AssistantAnswer {
  const lower = query.toLowerCase()
  const topFiles = [...files].sort((a, b) => b.importanceScore - a.importanceScore)
  const project = files[0]?.project
  const projectSummary =
    (project && PROJECT_SUMMARIES[project]) ??
    `This space contains ${files.length} files connected by shared topics, activity, and file relationships.`

  if (/what is (this|the) project|summari[sz]e (this|the) (folder|project|space)/i.test(lower)) {
    const typeCounts = countBy(files, (item) => item.semanticCategory)
    const structure = Object.entries(typeCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([label, count]) => `${label} · ${count} file${count === 1 ? '' : 's'}`)
    return {
      eyebrow: 'Space summary',
      title: project ?? scopeLabel,
      summary: projectSummary,
      bullets: structure,
      fileIds: topFiles.slice(0, 5).map((item) => item.id),
      followUp: 'The largest active area is highlighted in the galaxy.',
    }
  }

  if (/important|open first|start with/i.test(lower)) {
    const important = topFiles.slice(0, 4)
    return {
      eyebrow: 'Importance analysis',
      title: `${important.length} files to open first`,
      summary: 'These files best explain the structure, purpose, and current state of this space.',
      bullets: important.map((item) => `${item.name} — ${item.summary}`),
      fileIds: important.map((item) => item.id),
      followUp: 'Ranked by structural role, relationships, and recent activity.',
    }
  }

  if (/duplicate|same file|copies/i.test(lower)) {
    const duplicated = files.filter((item) => item.duplicateGroupId)
    const groups = countBy(duplicated, (item) => item.duplicateGroupId ?? '')
    return {
      eyebrow: 'Duplicate Radar',
      title: `${Object.keys(groups).length} likely duplicate group${Object.keys(groups).length === 1 ? '' : 's'}`,
      summary:
        duplicated.length > 0
          ? 'Filename patterns, size, and known content similarity suggest these files should be reviewed together.'
          : 'No strong duplicate candidates were found in this scope.',
      bullets: Object.keys(groups).map((groupId) =>
        duplicated
          .filter((item) => item.duplicateGroupId === groupId)
          .map((item) => item.name)
          .join(' ↔ '),
      ),
      fileIds: duplicated.map((item) => item.id),
    }
  }

  if (/unfinished|needs attention|todo|wrong/i.test(lower)) {
    const attention = files.filter((item) => item.needsAttention?.length)
    return {
      eyebrow: 'Needs attention',
      title: `${attention.length} item${attention.length === 1 ? '' : 's'} worth a look`,
      summary: 'Nothing will be changed automatically. These are review suggestions based on file state and patterns.',
      bullets: attention.slice(0, 5).map((item) => `${item.name} — ${item.needsAttention?.[0]?.message}`),
      fileIds: attention.map((item) => item.id),
    }
  }

  if (/readme/i.test(lower)) {
    const readmes = files.filter((item) => /^readme/i.test(item.name))
    return {
      eyebrow: 'Project structure',
      title: readmes.length > 0 ? 'README found' : 'No README found',
      summary:
        readmes[0]?.summary ??
        'This project does not appear to have a README. Adding one would make its purpose easier to recover later.',
      bullets: readmes.map((item) => item.path),
      fileIds: readmes.map((item) => item.id),
    }
  }

  if (/changed|recent|yesterday|working on/i.test(lower)) {
    const recent = [...files]
      .sort((a, b) => Date.parse(b.modifiedAt) - Date.parse(a.modifiedAt))
      .slice(0, 5)
    return {
      eyebrow: 'Recent activity',
      title: 'What changed recently',
      summary: 'The highlighted files form the most recent pocket of activity in this space.',
      bullets: recent.map((item) => `${item.name} · ${formatRelativeDate(item.modifiedAt)}`),
      fileIds: recent.map((item) => item.id),
    }
  }

  const matches = rankFiles(files, query).slice(0, 6)
  return {
    eyebrow: 'Semantic answer',
    title: matches.length > 0 ? `${matches.length} relevant files` : 'No confident match',
    summary:
      matches.length > 0
        ? `I matched the idea behind your question against filenames, summaries, projects, and semantic tags in ${scopeLabel}.`
        : 'Try describing what the file was about, its type, or when you last worked on it.',
    bullets: matches.slice(0, 4).map((match) => `${match.file.name} — ${match.reasons[0] ?? 'semantic match'}`),
    fileIds: matches.map((match) => match.file.id),
    followUp: matches.length > 0 ? 'The strongest matches are now emphasized.' : undefined,
  }
}

export function buildRelationships(files: FileNode[]): FileRelationship[] {
  const fileMap = new Map(files.map((item) => [item.id, item]))
  const seen = new Set<string>()
  const relationships: FileRelationship[] = []

  for (const source of files) {
    for (const targetId of source.relatedFileIds) {
      const target = fileMap.get(targetId)
      if (!target) continue
      const key = [source.id, target.id].sort().join(':')
      if (seen.has(key)) continue
      seen.add(key)

      const reasons: string[] = []
      let score = 0.64
      if (source.project === target.project) {
        reasons.push('Same project')
        score += 0.12
      }
      const sharedTags = source.tags.filter((tag) => target.tags.includes(tag))
      if (sharedTags.length > 0) {
        reasons.push(`Shared concepts: ${sharedTags.slice(0, 2).join(', ')}`)
        score += Math.min(0.12, sharedTags.length * 0.04)
      }
      const modifiedGap = Math.abs(Date.parse(source.modifiedAt) - Date.parse(target.modifiedAt))
      if (modifiedGap < 86_400_000) {
        reasons.push('Modified within 24 hours')
        score += 0.06
      }
      if (source.duplicateGroupId && source.duplicateGroupId === target.duplicateGroupId) {
        reasons.push('Similar content signature')
        score = Math.max(score, source.duplicateSimilarity ?? 0.96)
      }
      if (source.versionGroupId && source.versionGroupId === target.versionGroupId) {
        reasons.push('Likely version family')
        score = Math.max(score, 0.94)
      }

      relationships.push({
        sourceId: source.id,
        targetId: target.id,
        score: Math.min(0.99, score),
        reasons,
      })
    }
  }
  return relationships
}

export function groupFiles(files: FileNode[], key: 'duplicateGroupId' | 'versionGroupId') {
  const grouped = new Map<string, FileNode[]>()
  for (const item of files) {
    const groupId = item[key]
    if (!groupId) continue
    grouped.set(groupId, [...(grouped.get(groupId) ?? []), item])
  }
  return [...grouped.entries()].filter(([, items]) => items.length > 1)
}

export function formatSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 ** 2) return `${(bytes / 1024).toFixed(bytes < 10 * 1024 ? 1 : 0)} KB`
  if (bytes < 1024 ** 3) return `${(bytes / 1024 ** 2).toFixed(bytes < 10 * 1024 ** 2 ? 1 : 0)} MB`
  return `${(bytes / 1024 ** 3).toFixed(1)} GB`
}

export function formatRelativeDate(value: string) {
  const reference = new Date('2026-08-26T23:59:00.000Z')
  const date = new Date(value)
  const days = Math.floor((reference.getTime() - date.getTime()) / 86_400_000)
  if (days <= 0) return 'Today'
  if (days === 1) return 'Yesterday'
  if (days < 7) return `${days} days ago`
  if (days < 30) return `${Math.floor(days / 7)}w ago`
  return new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric' }).format(date)
}

export function formatDate(value: string) {
  return new Intl.DateTimeFormat('en', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date(value))
}

export function normalizeVersionName(name: string) {
  const extensionless = name.replace(/\.[^.]+$/, '')
  return clean(extensionless)
    .replace(/\b(final|actual|new|copy|draft|revised|latest)\b/g, '')
    .replace(/\bv\d+\b/g, '')
    .replace(/\b\d+\b/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}

export function createFileNodesFromUpload(fileList: FileList): FileNode[] {
  const sourceFiles = Array.from(fileList).slice(0, 60)
  const draft = sourceFiles.map((source, index): FileNode => {
    const extension = source.name.includes('.') ? source.name.split('.').pop()?.toLowerCase() ?? '' : ''
    const path = source.webkitRelativePath || source.name
    const pathParts = path.split('/')
    const project = pathParts.length > 1 ? pathParts[0] : 'Selected Folder'
    const fileType = TYPE_BY_EXTENSION[extension] ?? 'Document'
    const modifiedAt = new Date(source.lastModified || Date.now()).toISOString()
    const attention = []
    const ageInDays = (Date.now() - Date.parse(modifiedAt)) / 86_400_000
    if (source.size > 1024 ** 3) {
      attention.push({ type: 'large' as const, message: `${formatSize(source.size)} file` })
    }
    if (ageInDays > 180 && fileType === 'Installer') {
      attention.push({ type: 'old' as const, message: `Installer is ${Math.floor(ageInDays)} days old` })
    }

    return {
      id: `local-${index}-${clean(source.name).replace(/\s+/g, '-')}`,
      name: source.name,
      path: `~/${path}`,
      extension,
      fileType,
      size: source.size,
      createdAt: modifiedAt,
      modifiedAt,
      summary: `${fileType} in ${project}, inferred from local metadata and folder context.`,
      semanticCategory: fileType === 'Code' ? 'Development' : fileType,
      project,
      tags: [extension, fileType.toLowerCase(), project.toLowerCase()].filter(Boolean),
      importanceScore: Math.min(0.9, 0.35 + Math.log10(Math.max(source.size, 10)) / 20),
      relatedFileIds: [],
      needsAttention: attention.length > 0 ? attention : undefined,
    }
  })

  const versionBuckets = new Map<string, FileNode[]>()
  const exactBuckets = new Map<string, FileNode[]>()
  for (const item of draft) {
    const versionKey = `${normalizeVersionName(item.name)}:${item.extension}`
    const exactKey = `${clean(item.name).replace(/\bcopy\b|\b\d+\b/g, '').trim()}:${item.size}`
    versionBuckets.set(versionKey, [...(versionBuckets.get(versionKey) ?? []), item])
    exactBuckets.set(exactKey, [...(exactBuckets.get(exactKey) ?? []), item])
  }

  for (const [key, items] of versionBuckets) {
    if (key.startsWith(':') || items.length < 2) continue
    for (const item of items) item.versionGroupId = `local-version-${key}`
  }
  for (const [key, items] of exactBuckets) {
    if (items.length < 2) continue
    for (const item of items) {
      item.duplicateGroupId = `local-duplicate-${key}`
      item.duplicateSimilarity = 0.96
    }
  }

  for (const item of draft) {
    item.relatedFileIds = draft
      .filter(
        (candidate) =>
          candidate.id !== item.id &&
          (candidate.project === item.project ||
            candidate.extension === item.extension ||
            candidate.versionGroupId === item.versionGroupId),
      )
      .slice(0, 5)
      .map((candidate) => candidate.id)
  }
  return draft
}

function countBy(items: FileNode[], key: (item: FileNode) => string) {
  const counts: Record<string, number> = {}
  for (const item of items) {
    const label = key(item)
    counts[label] = (counts[label] ?? 0) + 1
  }
  return counts
}
