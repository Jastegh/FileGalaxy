import {
  AlertTriangle,
  ArrowUpRight,
  Box,
  Braces,
  Check,
  Clock3,
  Copy,
  Eye,
  FileSearch,
  GitCompareArrows,
  Link2,
  Network,
  ScanSearch,
  Sparkles,
  Stars,
  WandSparkles,
} from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useMemo, useState } from 'react'
import { formatDate, formatRelativeDate, formatSize } from '../lib/intelligence'
import type { FileNode, FileRelationship } from '../types'
import { FileGlyph } from './FileGlyph'

type InspectorProps = {
  file: FileNode | null
  files: FileNode[]
  relationships: FileRelationship[]
  onSelect: (id: string) => void
  onHighlight: (ids: string[]) => void
}

export function Inspector({
  file,
  files,
  relationships,
  onSelect,
  onHighlight,
}: InspectorProps) {
  const [copied, setCopied] = useState(false)
  const [dnaTargetId, setDnaTargetId] = useState<string | null>(null)
  const fileMap = useMemo(() => new Map(files.map((item) => [item.id, item])), [files])

  useEffect(() => {
    setDnaTargetId(null)
    setCopied(false)
  }, [file?.id])

  if (!file) {
    return <WorkspaceInspector files={files} onSelect={onSelect} onHighlight={onHighlight} />
  }

  const related = file.relatedFileIds
    .map((id) => fileMap.get(id))
    .filter(Boolean)
    .slice(0, 4) as FileNode[]
  const selectedRelationship = dnaTargetId
    ? relationships.find(
        (item) =>
          (item.sourceId === file.id && item.targetId === dnaTargetId) ||
          (item.targetId === file.id && item.sourceId === dnaTargetId),
      )
    : null
  const dnaTarget = dnaTargetId ? fileMap.get(dnaTargetId) : null
  const actions = getActions(file.fileType)

  return (
    <aside className="inspector" aria-label={`Inspector for ${file.name}`}>
      <AnimatePresence mode="wait">
        <motion.div
          key={file.id}
          initial={{ opacity: 0, x: 8 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -5 }}
          transition={{ duration: 0.18 }}
          className="inspector-inner"
        >
          <div className="inspector-kicker">
            <span>Inspector</span>
            <span className="confidence-chip">
              <Sparkles size={10} />
              Understood
            </span>
          </div>

          <div className="inspector-file-header">
            <FileGlyph file={file} size="large" />
            <div>
              <h2>{file.name}</h2>
              <p>{file.fileType} · {file.extension.toUpperCase()}</p>
            </div>
          </div>

          <button
            type="button"
            className="path-chip"
            onClick={async () => {
              await navigator.clipboard?.writeText(file.path)
              setCopied(true)
              window.setTimeout(() => setCopied(false), 1200)
            }}
          >
            <span>{file.path}</span>
            {copied ? <Check size={12} /> : <Copy size={12} />}
          </button>

          <div className="inspector-summary">
            <div className="section-heading">
              <span>What this is</span>
              <Stars size={13} />
            </div>
            <p>{file.summary}</p>
            <div className="tag-row">
              {file.tags.slice(0, 4).map((tag) => (
                <span key={tag}>{tag}</span>
              ))}
            </div>
          </div>

          {file.needsAttention ? (
            <div className="insight-callout insight-callout--warning">
              <AlertTriangle size={15} />
              <div>
                <strong>Needs attention</strong>
                <p>{file.needsAttention[0].message}</p>
              </div>
            </div>
          ) : null}

          {file.versionGroupId ? (
            <div className="insight-callout">
              <GitCompareArrows size={15} />
              <div>
                <strong>Likely version family</strong>
                <p>
                  {files.filter((item) => item.versionGroupId === file.versionGroupId).length} related
                  resume versions detected.
                </p>
              </div>
            </div>
          ) : null}

          {file.duplicateGroupId ? (
            <div className="insight-callout">
              <ScanSearch size={15} />
              <div>
                <strong>{Math.round((file.duplicateSimilarity ?? 0.96) * 100)}% similar</strong>
                <p>Another file has a matching name, size, or content signature.</p>
              </div>
            </div>
          ) : null}

          <div className="metadata-grid">
            <div>
              <span>Size</span>
              <strong>{formatSize(file.size)}</strong>
            </div>
            <div>
              <span>Modified</span>
              <strong>{formatRelativeDate(file.modifiedAt)}</strong>
            </div>
            <div>
              <span>Created</span>
              <strong>{formatDate(file.createdAt)}</strong>
            </div>
            <div>
              <span>Space</span>
              <strong>{file.project ?? file.semanticCategory}</strong>
            </div>
          </div>

          <div className="inspector-section">
            <div className="section-heading">
              <span>Related files</span>
              <small>{related.length}</small>
            </div>
            <div className="related-list">
              {related.map((relatedFile) => (
                <div key={relatedFile.id} className="related-row">
                  <button type="button" onClick={() => onSelect(relatedFile.id)}>
                    <FileGlyph file={relatedFile} size="small" />
                    <span>
                      <strong>{relatedFile.name}</strong>
                      <small>{relatedFile.project}</small>
                    </span>
                  </button>
                  <button
                    type="button"
                    className="relationship-button"
                    onClick={() => {
                      setDnaTargetId(relatedFile.id)
                      onHighlight([file.id, relatedFile.id])
                    }}
                    title="Why are these related?"
                  >
                    <Link2 size={12} />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <AnimatePresence>
            {selectedRelationship && dnaTarget ? (
              <motion.div
                className="file-dna-card"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
              >
                <div className="file-dna-card__top">
                  <span>File DNA</span>
                  <strong>{Math.round(selectedRelationship.score * 100)}%</strong>
                </div>
                <h3>Why are these related?</h3>
                <p>{file.name} ↔ {dnaTarget.name}</p>
                <ul>
                  {selectedRelationship.reasons.map((reason) => (
                    <li key={reason}>
                      <Check size={11} />
                      {reason}
                    </li>
                  ))}
                </ul>
              </motion.div>
            ) : null}
          </AnimatePresence>

          <div className="inspector-section inspector-actions">
            <div className="section-heading">
              <span>Actions</span>
            </div>
            <div className="action-grid">
              {actions.map(({ label, icon: Icon }) => (
                <button
                  type="button"
                  key={label}
                  onClick={() => onHighlight([file.id, ...file.relatedFileIds.slice(0, 4)])}
                >
                  <Icon size={14} />
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="inspector-safe-note">
            <Box size={12} />
            Suggestions never change files without confirmation.
          </div>
        </motion.div>
      </AnimatePresence>
    </aside>
  )
}

type WorkspaceInspectorProps = {
  files: FileNode[]
  onSelect: (id: string) => void
  onHighlight: (ids: string[]) => void
}

function WorkspaceInspector({ files, onSelect, onHighlight }: WorkspaceInspectorProps) {
  const duplicates = new Set(files.map((item) => item.duplicateGroupId).filter(Boolean)).size
  const attention = files.filter((item) => item.needsAttention?.length).length
  const projectCounts = new Map<string, number>()
  files.forEach((item) => {
    const label = item.project ?? item.semanticCategory
    projectCounts.set(label, (projectCounts.get(label) ?? 0) + 1)
  })
  const currentProject =
    files.some((item) => item.project === 'Cursor Hackathon')
      ? 'Cursor Hackathon'
      : [...projectCounts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? 'Selected Folder'
  const current = files
    .filter((item) => (item.project ?? item.semanticCategory) === currentProject)
    .sort((a, b) => b.importanceScore - a.importanceScore)

  return (
    <aside className="inspector inspector--workspace" aria-label="Workspace intelligence">
      <div className="inspector-inner">
        <div className="inspector-kicker">
          <span>Workspace intelligence</span>
          <span className="status-fresh">
            <i /> Fresh
          </span>
        </div>
        <div className="workspace-orb" aria-hidden="true">
          <span />
          <i />
          <b />
        </div>
        <h2 className="workspace-title">Your files, understood.</h2>
        <p className="workspace-copy">
          {projectCounts.size} semantic spaces emerged from project context, content signals, and
          recent activity.
        </p>

        <div className="workspace-stats">
          <div>
            <strong>{files.length}</strong>
            <span>files</span>
          </div>
          <div>
            <strong>{projectCounts.size}</strong>
            <span>spaces</span>
          </div>
          <div>
            <strong>{duplicates}</strong>
            <span>duplicates</span>
          </div>
        </div>

        <div className="focus-card">
          <div className="section-heading">
            <span>Your current focus</span>
            <Clock3 size={13} />
          </div>
          <button
            type="button"
            onClick={() => {
              onHighlight(current.map((item) => item.id))
              if (current[0]) onSelect(current[0].id)
            }}
          >
            <span className="focus-card__visual">
              <i />
              <b />
            </span>
            <span>
              <strong>{currentProject}</strong>
              <small>{current.length} files · active recently</small>
            </span>
            <ArrowUpRight size={14} />
          </button>
          <p>{current[0]?.summary ?? 'Files connected by shared folder and type context.'}</p>
        </div>

        <div className="inspector-section">
          <div className="section-heading">
            <span>Quick insights</span>
            <WandSparkles size={13} />
          </div>
          <button
            type="button"
            className="quick-insight"
            onClick={() => onHighlight(files.filter((item) => item.needsAttention).map((item) => item.id))}
          >
            <span className="quick-insight__icon quick-insight__icon--warning">
              <AlertTriangle size={14} />
            </span>
            <span>
              <strong>{attention} files need attention</strong>
              <small>Duplicates, stale downloads, and naming issues</small>
            </span>
            <ArrowUpRight size={13} />
          </button>
          <button
            type="button"
            className="quick-insight"
            onClick={() => onHighlight(files.filter((item) => item.duplicateGroupId).map((item) => item.id))}
          >
            <span className="quick-insight__icon">
              <Network size={14} />
            </span>
            <span>
              <strong>{duplicates} duplicate groups</strong>
              <small>One group is an exact content match</small>
            </span>
            <ArrowUpRight size={13} />
          </button>
        </div>

        <div className="inspector-safe-note">
          <Sparkles size={12} />
          Analysis is cached locally for the demo.
        </div>
      </div>
    </aside>
  )
}

function getActions(fileType: FileNode['fileType']) {
  if (fileType === 'Image') {
    return [
      { label: 'Describe', icon: Eye },
      { label: 'Find similar', icon: ScanSearch },
      { label: 'Relationships', icon: Network },
    ]
  }
  if (fileType === 'Code') {
    return [
      { label: 'Explain', icon: Braces },
      { label: 'Related code', icon: Network },
      { label: 'Architecture', icon: GitCompareArrows },
    ]
  }
  return [
    { label: 'Summarize', icon: FileSearch },
    { label: 'Find related', icon: Network },
    { label: 'Compare', icon: GitCompareArrows },
  ]
}
