import { AnimatePresence, motion } from 'motion/react'
import { CornerDownRight, Sparkles } from 'lucide-react'
import { useMemo } from 'react'
import { clusterDescription, computeGalaxyLayout } from '../lib/galaxyLayout'
import type {
  Density,
  FileNode,
  FileRelationship,
  GroupMode,
  SearchMatch,
} from '../types'
import { FileGlyph, getFileColor } from './FileGlyph'

type GalaxyViewProps = {
  files: FileNode[]
  relationships: FileRelationship[]
  selectedId: string | null
  hoveredId: string | null
  activeCluster: string | null
  groupMode: GroupMode
  density: Density
  showLabels: boolean
  showRelationships: boolean
  zoom: number
  searchMatches: SearchMatch[]
  emphasizedIds: Set<string>
  onSelect: (id: string) => void
  onHover: (id: string | null) => void
  onClusterSelect: (label: string) => void
  onClear: () => void
}

export function GalaxyView({
  files,
  relationships,
  selectedId,
  hoveredId,
  activeCluster,
  groupMode,
  density,
  showLabels,
  showRelationships,
  zoom,
  searchMatches,
  emphasizedIds,
  onSelect,
  onHover,
  onClusterSelect,
  onClear,
}: GalaxyViewProps) {
  const { points, groups } = useMemo(
    () => computeGalaxyLayout(files, groupMode, density),
    [density, files, groupMode],
  )
  const fileMap = useMemo(() => new Map(files.map((item) => [item.id, item])), [files])
  const searchMap = useMemo(
    () => new Map(searchMatches.map((match) => [match.file.id, match])),
    [searchMatches],
  )

  const contextualIds = useMemo(() => {
    const ids = new Set(emphasizedIds)
    const anchorId = hoveredId ?? selectedId
    if (anchorId) {
      ids.add(anchorId)
      const anchor = fileMap.get(anchorId)
      anchor?.relatedFileIds.forEach((id) => ids.add(id))
    }
    if (activeCluster) {
      groups.find((group) => group.label === activeCluster)?.fileIds.forEach((id) => ids.add(id))
    }
    return ids
  }, [activeCluster, emphasizedIds, fileMap, groups, hoveredId, selectedId])

  const hasFocus =
    searchMatches.length > 0 ||
    emphasizedIds.size > 0 ||
    Boolean(hoveredId || selectedId || activeCluster)
  const visibleRelationships = relationships.filter((relationship) => {
    if (!points.has(relationship.sourceId) || !points.has(relationship.targetId)) return false
    const isContextual =
      relationship.sourceId === hoveredId ||
      relationship.targetId === hoveredId ||
      relationship.sourceId === selectedId ||
      relationship.targetId === selectedId
    return isContextual || (showRelationships && relationship.score >= 0.82)
  })

  return (
    <div
      className="galaxy-stage"
      style={{ transform: `scale(${zoom})` }}
      onClick={onClear}
      role="presentation"
    >
      <div className="galaxy-grid" aria-hidden="true" />
      <svg className="relationship-layer" aria-hidden="true">
        {visibleRelationships.map((relationship) => {
          const source = points.get(relationship.sourceId)
          const target = points.get(relationship.targetId)
          if (!source || !target) return null
          const isActive =
            relationship.sourceId === hoveredId ||
            relationship.targetId === hoveredId ||
            relationship.sourceId === selectedId ||
            relationship.targetId === selectedId
          const isMuted =
            hasFocus &&
            (!contextualIds.has(relationship.sourceId) || !contextualIds.has(relationship.targetId))
          return (
            <line
              key={`${relationship.sourceId}:${relationship.targetId}`}
              x1={`${source.x / 10}%`}
              y1={`${source.y / 6.2}%`}
              x2={`${target.x / 10}%`}
              y2={`${target.y / 6.2}%`}
              className={`relationship-line${isActive ? ' is-active' : ''}${isMuted ? ' is-muted' : ''}`}
              style={{ '--relationship-score': relationship.score } as React.CSSProperties}
            />
          )
        })}
      </svg>

      <div className="cluster-layer" aria-hidden="false">
        {groups.map((group) => {
          const groupFiles = group.fileIds.map((id) => fileMap.get(id)).filter(Boolean) as FileNode[]
          const isActive = activeCluster === group.label
          const isMuted = Boolean(activeCluster && !isActive)
          return (
            <motion.button
              layout
              type="button"
              key={group.id}
              className={`cluster-orbit${isActive ? ' is-active' : ''}${isMuted ? ' is-muted' : ''}`}
              style={{
                left: `${group.x / 10}%`,
                top: `${group.y / 6.2}%`,
                '--cluster-color': group.color,
              } as React.CSSProperties}
              animate={{ scale: isActive ? 1.08 : 1, opacity: isMuted ? 0.22 : 1 }}
              transition={{ type: 'spring', stiffness: 170, damping: 24 }}
              onClick={(event) => {
                event.stopPropagation()
                onClusterSelect(group.label)
              }}
              aria-label={`Focus ${group.label}, ${group.fileIds.length} files`}
            >
              <span className="cluster-orbit__ring" />
              <span className="cluster-orbit__header">
                <span className="cluster-orbit__dot" />
                <span>
                  <strong>{group.label}</strong>
                  <small>{group.fileIds.length} files</small>
                </span>
                <CornerDownRight size={12} />
              </span>
              <span className="sr-only">{clusterDescription(group.label, groupFiles)}</span>
            </motion.button>
          )
        })}
      </div>

      <div className="node-layer">
        {files.map((file) => {
          const point = points.get(file.id)
          if (!point) return null
          const searchMatch = searchMap.get(file.id)
          const isSelected = selectedId === file.id
          const isHovered = hoveredId === file.id
          const isEmphasized = emphasizedIds.has(file.id) || Boolean(searchMatch)
          const isDimmed = hasFocus && !contextualIds.has(file.id) && !searchMatch
          const showNodeLabel = showLabels || isSelected || isHovered || isEmphasized
          const color = getFileColor(file)

          return (
            <motion.button
              type="button"
              key={file.id}
              className={`galaxy-node${isSelected ? ' is-selected' : ''}${isHovered ? ' is-hovered' : ''}${isEmphasized ? ' is-emphasized' : ''}${isDimmed ? ' is-dimmed' : ''}`}
              style={{
                left: `${point.x / 10}%`,
                top: `${point.y / 6.2}%`,
                width: point.size,
                height: point.size,
                '--node-color': color,
              } as React.CSSProperties}
              animate={{
                left: `${point.x / 10}%`,
                top: `${point.y / 6.2}%`,
                scale: isSelected ? 1.15 : isEmphasized ? 1.08 : 1,
                opacity: isDimmed ? 0.15 : 1,
              }}
              transition={{
                left: { type: 'spring', stiffness: 95, damping: 20 },
                top: { type: 'spring', stiffness: 95, damping: 20 },
                scale: { type: 'spring', stiffness: 240, damping: 18 },
                opacity: { duration: 0.2 },
              }}
              onClick={(event) => {
                event.stopPropagation()
                onSelect(file.id)
              }}
              onMouseEnter={() => onHover(file.id)}
              onMouseLeave={() => onHover(null)}
              aria-pressed={isSelected}
              aria-label={`${file.name}, ${file.fileType}, ${file.project}`}
            >
              <span className="galaxy-node__core">
                <FileGlyph file={file} size="small" />
              </span>
              {file.needsAttention ? <span className="galaxy-node__attention" title="Needs attention" /> : null}
              {file.duplicateGroupId ? <span className="galaxy-node__duplicate" title="Possible duplicate" /> : null}
              <AnimatePresence>
                {showNodeLabel ? (
                  <motion.span
                    className="galaxy-node__label"
                    initial={{ opacity: 0, y: -3 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -3 }}
                  >
                    <strong>{file.name}</strong>
                    {searchMatch ? (
                      <small>
                        <Sparkles size={10} />
                        {searchMatch.reasons[0] ?? 'semantic match'}
                      </small>
                    ) : null}
                  </motion.span>
                ) : null}
              </AnimatePresence>
            </motion.button>
          )
        })}
      </div>

      <div className="galaxy-legend" aria-label="Galaxy legend">
        <span>
          <i className="legend-dot legend-dot--code" /> Code
        </span>
        <span>
          <i className="legend-dot legend-dot--document" /> Documents
        </span>
        <span>
          <i className="legend-dot legend-dot--image" /> Images
        </span>
        <span className="galaxy-legend__hint">Hover to reveal relationships</span>
      </div>
    </div>
  )
}
