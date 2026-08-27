import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Boxes,
  CalendarClock,
  Check,
  CheckCircle2,
  ChevronRight,
  CircleGauge,
  Copy,
  FileCode2,
  FileText,
  FolderKanban,
  GitCompareArrows,
  HardDrive,
  Image,
  Network,
  Package,
  ScanSearch,
  ShieldCheck,
  Sparkles,
  WandSparkles,
  X,
} from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useMemo, useState } from 'react'
import {
  formatRelativeDate,
  formatSize,
  groupFiles,
} from '../lib/intelligence'
import type { AssistantAnswer, FileNode } from '../types'
import { FileGlyph } from './FileGlyph'

type CommonViewProps = {
  files: FileNode[]
  onSelect: (id: string) => void
  onHighlight: (ids: string[]) => void
}

export function DownloadsHealth({
  files,
  onSelect,
  onHighlight,
  onOpenDuplicates,
}: CommonViewProps & { onOpenDuplicates: () => void }) {
  const duplicateFiles = files.filter((item) => item.duplicateGroupId)
  const screenshots = files.filter(
    (item) => item.fileType === 'Image' && /screenshot|screen/i.test(`${item.name} ${item.summary}`),
  )
  const installers = files.filter((item) => item.fileType === 'Installer')
  const documents = files.filter((item) => item.fileType === 'Document')
  const archives = files.filter((item) => item.fileType === 'Archive')
  const attention = files.filter((item) => item.needsAttention?.length)
  const totalSize = files.reduce((sum, item) => sum + item.size, 0)
  const [organizationPreview, setOrganizationPreview] = useState(false)

  const groups = [
    {
      label: 'Project files',
      count: files.filter((item) => item.project !== 'Downloads').length,
      color: '#78a7ff',
      ids: files.filter((item) => item.project !== 'Downloads').map((item) => item.id),
    },
    { label: 'Screenshots', count: screenshots.length, color: '#e497b5', ids: screenshots.map((item) => item.id) },
    { label: 'Documents', count: documents.length, color: '#a99aef', ids: documents.map((item) => item.id) },
    { label: 'Installers', count: installers.length, color: '#8993a6', ids: installers.map((item) => item.id) },
    { label: 'Archives', count: archives.length, color: '#efb66f', ids: archives.map((item) => item.id) },
    {
      label: 'Possible junk',
      count: attention.length,
      color: '#e08272',
      ids: attention.map((item) => item.id),
    },
  ].filter((group) => group.count > 0)

  return (
    <div className="special-view downloads-health">
      <div className="special-view__header">
        <div>
          <span className="view-eyebrow">
            <CircleGauge size={13} />
            Smart space
          </span>
          <h1>Downloads Health</h1>
          <p>Your staging area, explained before anything gets moved.</p>
        </div>
        <div className="health-score" aria-label="Downloads health score 68 out of 100">
          <span>68</span>
          <small>Good</small>
        </div>
      </div>

      <div className="download-stat-grid">
        <button type="button" onClick={() => onHighlight(duplicateFiles.map((item) => item.id))}>
          <span className="stat-icon stat-icon--coral"><Copy size={16} /></span>
          <strong>{new Set(duplicateFiles.map((item) => item.duplicateGroupId)).size}</strong>
          <span>duplicate groups</span>
          <small>Worth reviewing</small>
        </button>
        <button type="button" onClick={() => onHighlight(screenshots.map((item) => item.id))}>
          <span className="stat-icon stat-icon--pink"><Image size={16} /></span>
          <strong>{screenshots.length}</strong>
          <span>screenshots</span>
          <small>Can be grouped</small>
        </button>
        <button type="button" onClick={() => onHighlight(installers.map((item) => item.id))}>
          <span className="stat-icon"><Package size={16} /></span>
          <strong>{installers.length}</strong>
          <span>old installer</span>
          <small>130 days old</small>
        </button>
        <div className="download-storage">
          <span className="stat-icon stat-icon--blue"><HardDrive size={16} /></span>
          <strong>{formatSize(totalSize)}</strong>
          <span>total size</span>
          <small>Mostly one archive</small>
        </div>
      </div>

      <div className="downloads-grid">
        <section className="organization-card">
          <div className="card-heading">
            <div>
              <span>Suggested organization</span>
              <small>Based on meaning, not filenames</small>
            </div>
            <WandSparkles size={16} />
          </div>
          <div className="organization-list">
            {groups.map((group) => (
              <button
                type="button"
                key={group.label}
                onClick={() => onHighlight(group.ids)}
                style={{ '--group-bar': group.color } as React.CSSProperties}
              >
                <i />
                <span>{group.label}</span>
                <b>{group.count}</b>
                <small style={{ width: `${Math.max(12, (group.count / files.length) * 100)}%` }} />
                <ChevronRight size={13} />
              </button>
            ))}
          </div>
          <button
            type="button"
            className="primary-soft-button"
            onClick={() => setOrganizationPreview((current) => !current)}
          >
            <Sparkles size={14} />
            {organizationPreview ? 'Hide preview' : 'Preview organization'}
          </button>
          <AnimatePresence>
            {organizationPreview ? (
              <motion.div
                className="organization-preview"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
              >
                <ShieldCheck size={14} />
                <p>
                  Preview only. This would create 5 suggested groups and leave every physical file
                  exactly where it is.
                </p>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </section>

        <section className="downloads-review">
          <div className="card-heading">
            <div>
              <span>Review first</span>
              <small>{attention.length} suggestions · no automatic cleanup</small>
            </div>
            <AlertTriangle size={15} />
          </div>
          <div className="review-list">
            {attention.slice(0, 5).map((file) => (
              <button type="button" key={file.id} onClick={() => onSelect(file.id)}>
                <FileGlyph file={file} size="small" />
                <span>
                  <strong>{file.name}</strong>
                  <small>{file.needsAttention?.[0]?.message}</small>
                </span>
                <ChevronRight size={14} />
              </button>
            ))}
          </div>
          <button type="button" className="secondary-button" onClick={onOpenDuplicates}>
            <ScanSearch size={14} />
            Review duplicates
            <ArrowRight size={13} />
          </button>
        </section>
      </div>

      <div className="safe-banner">
        <ShieldCheck size={15} />
        <span>
          <strong>You stay in control.</strong> File Galaxy only suggests organization. Moving,
          renaming, or deleting always requires confirmation.
        </span>
      </div>
    </div>
  )
}

export function DuplicateRadar({
  files,
  initialTab,
  onSelect,
  onHighlight,
}: CommonViewProps & { initialTab: 'duplicates' | 'versions' }) {
  const [tab, setTab] = useState(initialTab)
  const duplicateGroups = useMemo(() => groupFiles(files, 'duplicateGroupId'), [files])
  const versionGroups = useMemo(() => groupFiles(files, 'versionGroupId'), [files])

  return (
    <div className="special-view duplicate-radar">
      <div className="special-view__header duplicate-header">
        <div>
          <span className="view-eyebrow">
            {tab === 'duplicates' ? <ScanSearch size={13} /> : <GitCompareArrows size={13} />}
            File intelligence
          </span>
          <h1>{tab === 'duplicates' ? 'Duplicate Radar' : 'Likely Versions'}</h1>
          <p>
            {tab === 'duplicates'
              ? 'Review content overlap without deleting the wrong file.'
              : 'Messy filenames reconstructed into a useful history.'}
          </p>
        </div>
        <div className="intelligence-tabs">
          <button
            type="button"
            className={tab === 'duplicates' ? 'is-active' : ''}
            onClick={() => setTab('duplicates')}
          >
            <Copy size={13} />
            Duplicates
            <b>{duplicateGroups.length}</b>
          </button>
          <button
            type="button"
            className={tab === 'versions' ? 'is-active' : ''}
            onClick={() => setTab('versions')}
          >
            <GitCompareArrows size={13} />
            Versions
            <b>{versionGroups.length}</b>
          </button>
        </div>
      </div>

      {tab === 'duplicates' ? (
        <div className="duplicate-groups">
          {duplicateGroups.map(([groupId, group], index) => {
            const similarity = Math.round(
              Math.max(...group.map((item) => item.duplicateSimilarity ?? 0.96)) * 100,
            )
            return (
              <motion.section
                key={groupId}
                className="duplicate-group-card"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <div className="duplicate-card-top">
                  <span className="similarity-ring" style={{ '--similarity': `${similarity}%` } as React.CSSProperties}>
                    <strong>{similarity}%</strong>
                  </span>
                  <div>
                    <span>Likely duplicate group {index + 1}</span>
                    <strong>{group.map((item) => item.name).join(' ↔ ')}</strong>
                  </div>
                  <span className={similarity === 100 ? 'exact-chip' : 'similar-chip'}>
                    {similarity === 100 ? 'Exact content' : 'Very similar'}
                  </span>
                </div>
                <div className="duplicate-file-pair">
                  {group.map((file, fileIndex) => (
                    <button type="button" key={file.id} onClick={() => onSelect(file.id)}>
                      <FileGlyph file={file} size="medium" />
                      <span>
                        <strong>{file.name}</strong>
                        <small>{file.path}</small>
                      </span>
                      <span className="file-facts">
                        {formatSize(file.size)}
                        <b>{fileIndex === 0 ? 'Original?' : 'Copy?'}</b>
                      </span>
                    </button>
                  ))}
                </div>
                <div className="duplicate-signals">
                  <span><Check size={11} /> Similar filename</span>
                  <span><Check size={11} /> Matching file type</span>
                  <span><Check size={11} /> {similarity === 100 ? 'Identical hash' : 'Similar visual content'}</span>
                  <button
                    type="button"
                    onClick={() => onHighlight(group.map((item) => item.id))}
                  >
                    Compare in Galaxy <ArrowRight size={12} />
                  </button>
                </div>
              </motion.section>
            )
          })}
        </div>
      ) : (
        <div className="version-layout">
          {versionGroups.map(([groupId, group]) => {
            const sorted = [...group].sort(
              (left, right) => Date.parse(left.modifiedAt) - Date.parse(right.modifiedAt),
            )
            const newest = sorted.at(-1)
            return (
              <section key={groupId} className="version-card">
                <div className="version-card__header">
                  <span className="version-icon"><FileText size={18} /></span>
                  <div>
                    <span>Version cluster</span>
                    <h2>Resume</h2>
                    <p>{group.length} files appear to be iterations of the same document.</p>
                  </div>
                  <span className="confidence-score">96% confidence</span>
                </div>
                <div className="version-timeline">
                  {sorted.map((file, index) => (
                    <button
                      type="button"
                      key={file.id}
                      className={file.id === newest?.id ? 'is-newest' : ''}
                      onClick={() => onSelect(file.id)}
                    >
                      <span className="timeline-marker">{index + 1}</span>
                      <FileGlyph file={file} size="small" />
                      <span className="version-name">
                        <strong>{file.name}</strong>
                        <small>{file.path}</small>
                      </span>
                      <span className="version-date">
                        {formatRelativeDate(file.modifiedAt)}
                        {file.id === newest?.id ? <b><CheckCircle2 size={11} /> Newest</b> : null}
                      </span>
                    </button>
                  ))}
                </div>
                <div className="naming-suggestion">
                  <WandSparkles size={15} />
                  <div>
                    <span>Cleaner naming suggestion</span>
                    <strong>resume-2026-08-product-engineer.pdf</strong>
                    <small>Suggestion only · nothing has been renamed</small>
                  </div>
                  <button
                    type="button"
                    onClick={() => onHighlight(group.map((item) => item.id))}
                  >
                    Show relationships
                  </button>
                </div>
              </section>
            )
          })}
          <aside className="version-explanation">
            <Sparkles size={16} />
            <h3>How File Galaxy knows</h3>
            <ul>
              <li><Check size={11} /> “final” and “FINAL” are version markers</li>
              <li><Check size={11} /> All three files share a normalized name</li>
              <li><Check size={11} /> File sizes increase incrementally</li>
              <li><Check size={11} /> Modified dates form a clear sequence</li>
            </ul>
          </aside>
        </div>
      )}
    </div>
  )
}

export function CurrentWork({ files, onHighlight }: Omit<CommonViewProps, 'onSelect'>) {
  const projects = useMemo(() => {
    const grouped = new Map<string, FileNode[]>()
    for (const file of files) {
      if (!file.project || file.project === 'Downloads' || file.project === 'Personal Finance') continue
      grouped.set(file.project, [...(grouped.get(file.project) ?? []), file])
    }
    return [...grouped.entries()]
      .map(([name, projectFiles]) => ({
        name,
        files: projectFiles,
        latest: Math.max(...projectFiles.map((item) => Date.parse(item.modifiedAt))),
      }))
      .sort((a, b) => b.latest - a.latest)
      .slice(0, 3)
  }, [files])

  const descriptions: Record<string, string> = {
    'Cursor Hackathon': 'Building an AI-native semantic file explorer.',
    'Cloud Learning': 'Cloud certification notes and hands-on exercises.',
    'Job Search': 'Refining applications and preparing interview stories.',
    'Japan Trip': 'Flights, hotels, and a ten-day itinerary.',
  }

  return (
    <div className="special-view current-work">
      <div className="special-view__header">
        <div>
          <span className="view-eyebrow"><Sparkles size={13} /> Activity intelligence</span>
          <h1>Your Current Focus</h1>
          <p>Projects inferred from recent edits and files that move together.</p>
        </div>
        <span className="updated-chip"><i /> Updated just now</span>
      </div>
      <div className="focus-projects">
        {projects.map((project, index) => {
          const important = [...project.files]
            .sort((a, b) => b.importanceScore - a.importanceScore)
            .slice(0, 4)
          return (
            <motion.button
              type="button"
              key={project.name}
              className={`focus-project focus-project--${index + 1}`}
              onClick={() => onHighlight(project.files.map((item) => item.id))}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.07 }}
            >
              <span className="focus-project__index">0{index + 1}</span>
              <span className="focus-project__orbit">
                {important.map((file, fileIndex) => (
                  <i key={file.id} style={{ '--orbit-index': fileIndex } as React.CSSProperties}>
                    <FileGlyph file={file} size="small" />
                  </i>
                ))}
                <b />
              </span>
              <span className="focus-project__copy">
                <small>{project.files.length} files · {formatRelativeDate(new Date(project.latest).toISOString())}</small>
                <strong>{project.name}</strong>
                <p>{descriptions[project.name]}</p>
                <span className="file-stack">
                  {important.map((file) => (
                    <em key={file.id}>{file.name}</em>
                  ))}
                </span>
              </span>
              <ArrowRight size={16} />
            </motion.button>
          )
        })}
      </div>
      <div className="activity-insight">
        <CalendarClock size={17} />
        <div>
          <strong>Yesterday was focused.</strong>
          <p>Most activity connected File Galaxy implementation with AWS learning notes.</p>
        </div>
        <span>17 edits</span>
      </div>
    </div>
  )
}

export function AttentionView({ files, onSelect, onHighlight }: CommonViewProps) {
  const attention = files.filter((file) => file.needsAttention?.length)
  const categories = [
    { label: 'Duplicates', type: 'duplicate', color: '#e08272' },
    { label: 'Versions', type: 'version', color: '#a99aef' },
    { label: 'Old files', type: 'old', color: '#8993a6' },
    { label: 'Large files', type: 'large', color: '#efb66f' },
    { label: 'Unfinished', type: 'unfinished', color: '#78a7ff' },
  ]

  return (
    <div className="special-view attention-view">
      <div className="special-view__header">
        <div>
          <span className="view-eyebrow"><AlertTriangle size={13} /> Review queue</span>
          <h1>Needs Attention</h1>
          <p>Useful signals, ranked by confidence. Nothing is changed automatically.</p>
        </div>
        <span className="attention-total">{attention.length}<small>suggestions</small></span>
      </div>
      <div className="attention-category-row">
        {categories.map((category) => {
          const matches = attention.filter((file) =>
            file.needsAttention?.some((item) => item.type === category.type),
          )
          return (
            <button
              type="button"
              key={category.type}
              onClick={() => onHighlight(matches.map((file) => file.id))}
              style={{ '--attention-color': category.color } as React.CSSProperties}
            >
              <i />
              <strong>{matches.length}</strong>
              <span>{category.label}</span>
            </button>
          )
        })}
      </div>
      <section className="attention-list-card">
        <div className="card-heading">
          <div><span>Suggested review</span><small>Highest confidence first</small></div>
          <span className="safe-review"><ShieldCheck size={12} /> Review only</span>
        </div>
        <div className="attention-list">
          {attention.map((file) => (
            <button type="button" key={file.id} onClick={() => onSelect(file.id)}>
              <FileGlyph file={file} size="medium" />
              <span className="attention-file-copy">
                <strong>{file.name}</strong>
                <small>{file.path}</small>
              </span>
              <span className={`attention-type attention-type--${file.needsAttention?.[0]?.type}`}>
                <AlertTriangle size={11} />
                {file.needsAttention?.[0]?.type}
              </span>
              <span className="attention-message">{file.needsAttention?.[0]?.message}</span>
              <ChevronRight size={14} />
            </button>
          ))}
        </div>
      </section>
    </div>
  )
}

type ArchitectureViewProps = {
  onBack: () => void
  onHighlight: (ids: string[]) => void
}

export function ArchitectureView({ onBack, onHighlight }: ArchitectureViewProps) {
  const nodes = [
    { id: 'ui', label: 'React UI', detail: 'Shell · Inspector', x: 50, y: 12, icon: FileCode2, files: ['hack-app'] },
    { id: 'graph', label: 'Galaxy', detail: 'Layout · Motion', x: 20, y: 42, icon: Network, files: ['hack-galaxy'] },
    { id: 'search', label: 'Intelligence', detail: 'Search · Ranking', x: 50, y: 45, icon: Sparkles, files: ['hack-search'] },
    { id: 'auth', label: 'Auth', detail: 'OAuth · Tokens', x: 80, y: 42, icon: ShieldCheck, files: ['hack-auth'] },
    { id: 'data', label: 'Workspace data', detail: 'Metadata · Cache', x: 50, y: 78, icon: Boxes, files: ['hack-package', 'hack-architecture'] },
  ]

  return (
    <div className="special-view architecture-view">
      <div className="special-view__header">
        <div>
          <button type="button" className="back-button" onClick={onBack}><ArrowLeft size={13} /> Back to project</button>
          <span className="view-eyebrow"><Network size={13} /> Derived system map</span>
          <h1>Project Architecture</h1>
          <p>Functional groups inferred from filenames, summaries, imports, and relationships.</p>
        </div>
        <span className="architecture-confidence"><Sparkles size={12} /> High confidence</span>
      </div>
      <div className="architecture-canvas">
        <svg aria-hidden="true">
          <line x1="50%" y1="22%" x2="23%" y2="44%" />
          <line x1="50%" y1="22%" x2="50%" y2="45%" />
          <line x1="50%" y1="22%" x2="77%" y2="44%" />
          <line x1="23%" y1="49%" x2="48%" y2="72%" />
          <line x1="50%" y1="53%" x2="50%" y2="72%" />
          <line x1="77%" y1="49%" x2="52%" y2="72%" className="is-dashed" />
        </svg>
        {nodes.map((node) => {
          const Icon = node.icon
          return (
            <motion.button
              type="button"
              key={node.id}
              style={{ left: `${node.x}%`, top: `${node.y}%` }}
              onClick={() => onHighlight(node.files)}
              whileHover={{ scale: 1.04 }}
            >
              <span><Icon size={18} /></span>
              <strong>{node.label}</strong>
              <small>{node.detail}</small>
            </motion.button>
          )
        })}
        <div className="architecture-legend">
          <span><i /> Strong relationship</span>
          <span><i className="is-dashed" /> Inferred dependency</span>
        </div>
      </div>
    </div>
  )
}

type ProjectSummaryCardProps = {
  label: string
  files: FileNode[]
  onClose: () => void
  onAsk: (query: string) => void
  onArchitecture: () => void
  onSelect: (id: string) => void
}

export function ProjectSummaryCard({
  label,
  files,
  onClose,
  onAsk,
  onArchitecture,
  onSelect,
}: ProjectSummaryCardProps) {
  const topFiles = [...files].sort((a, b) => b.importanceScore - a.importanceScore).slice(0, 4)
  const categories = new Map<string, number>()
  files.forEach((file) => categories.set(file.semanticCategory, (categories.get(file.semanticCategory) ?? 0) + 1))
  const descriptions: Record<string, string> = {
    'Cursor Hackathon': 'React application for exploring files by meaning, memory, and relationships.',
    Development: 'Implementation files that power the interactive File Galaxy experience.',
    Planning: 'Architecture, documentation, and product thinking for the current workspace.',
    Design: 'Visual references and screenshots supporting the File Galaxy demo.',
    Career: 'Resume versions, applications, and active interview preparation.',
    Travel: 'A coordinated set of bookings, plans, identity documents, and budget files.',
    Downloads: 'A mixed staging area with duplicate, stale, and unclassified files.',
    Learning: 'Cloud learning notes, reference material, and TypeScript labs.',
    Finance: 'Budgets, receipts, and expense planning documents.',
  }

  return (
    <motion.aside
      className="project-summary-card"
      initial={{ opacity: 0, y: 12, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 8, scale: 0.98 }}
    >
      <div className="project-summary-card__top">
        <span className="project-summary-icon"><FolderKanban size={16} /></span>
        <div>
          <small>Focused space</small>
          <h2>{label}</h2>
        </div>
        <button type="button" onClick={onClose} aria-label="Close project summary"><X size={14} /></button>
      </div>
      <p>{descriptions[label] ?? `${files.length} semantically connected files.`}</p>
      <div className="project-facts">
        <span><strong>{files.length}</strong> files</span>
        <span><strong>{formatSize(files.reduce((sum, file) => sum + file.size, 0))}</strong> total</span>
        <span><strong>{categories.size}</strong> areas</span>
      </div>
      <div className="project-structure">
        {[...categories.entries()].slice(0, 3).map(([category, count]) => (
          <span key={category}><i /> {category}<b>{count}</b></span>
        ))}
      </div>
      <div className="important-files">
        <span>Important files</span>
        {topFiles.map((file) => (
          <button type="button" key={file.id} onClick={() => onSelect(file.id)}>
            <FileGlyph file={file} size="small" />
            {file.name}
          </button>
        ))}
      </div>
      {files.some((file) => file.needsAttention?.some((item) => item.type === 'unfinished')) ? (
        <div className="project-insight">
          <AlertTriangle size={13} />
          <span>Authentication appears incomplete. OAuth TODOs remain in auth-flow.ts.</span>
        </div>
      ) : null}
      <div className="project-summary-actions">
        <button type="button" onClick={() => onAsk('What is this project?')}><Sparkles size={13} /> Summarize</button>
        <button type="button" onClick={onArchitecture}><Network size={13} /> Architecture</button>
      </div>
    </motion.aside>
  )
}

type AnswerCardProps = {
  answer: AssistantAnswer
  files: FileNode[]
  onClose: () => void
  onSelect: (id: string) => void
}

export function AnswerCard({ answer, files, onClose, onSelect }: AnswerCardProps) {
  const fileMap = new Map(files.map((file) => [file.id, file]))
  return (
    <motion.aside
      className="answer-card"
      initial={{ opacity: 0, y: 10, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 8, scale: 0.98 }}
    >
      <div className="answer-card__top">
        <span><Sparkles size={13} /> {answer.eyebrow}</span>
        <button type="button" onClick={onClose} aria-label="Close answer"><X size={14} /></button>
      </div>
      <h2>{answer.title}</h2>
      <p>{answer.summary}</p>
      <ul>
        {answer.bullets.slice(0, 4).map((bullet) => <li key={bullet}><i /> {bullet}</li>)}
      </ul>
      <div className="answer-files">
        {answer.fileIds.slice(0, 5).map((id) => {
          const file = fileMap.get(id)
          return file ? (
            <button type="button" key={id} onClick={() => onSelect(id)} title={file.name}>
              <FileGlyph file={file} size="small" />
            </button>
          ) : null
        })}
        <span>{answer.fileIds.length} files highlighted</span>
      </div>
      {answer.followUp ? <small className="answer-followup">{answer.followUp}</small> : null}
    </motion.aside>
  )
}
