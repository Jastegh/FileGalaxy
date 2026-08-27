import { AlertTriangle, ChevronDown, Star } from 'lucide-react'
import { useMemo, useState } from 'react'
import { formatRelativeDate, formatSize } from '../lib/intelligence'
import type { FileNode, SearchMatch } from '../types'
import { FileGlyph } from './FileGlyph'

type SortKey = 'name' | 'fileType' | 'project' | 'modifiedAt' | 'size'

type ListViewProps = {
  files: FileNode[]
  selectedId: string | null
  searchMatches: SearchMatch[]
  emphasizedIds: Set<string>
  onSelect: (id: string) => void
}

export function ListView({
  files,
  selectedId,
  searchMatches,
  emphasizedIds,
  onSelect,
}: ListViewProps) {
  const [sortKey, setSortKey] = useState<SortKey>('modifiedAt')
  const [descending, setDescending] = useState(true)
  const searchMap = useMemo(
    () => new Map(searchMatches.map((match) => [match.file.id, match])),
    [searchMatches],
  )
  const hasFocus = searchMatches.length > 0 || emphasizedIds.size > 0
  const sortedFiles = useMemo(() => {
    return [...files].sort((left, right) => {
      const a = left[sortKey] ?? ''
      const b = right[sortKey] ?? ''
      const comparison =
        typeof a === 'number' && typeof b === 'number'
          ? a - b
          : String(a).localeCompare(String(b))
      return descending ? -comparison : comparison
    })
  }, [descending, files, sortKey])

  function updateSort(nextKey: SortKey) {
    if (nextKey === sortKey) {
      setDescending((current) => !current)
      return
    }
    setSortKey(nextKey)
    setDescending(nextKey === 'modifiedAt')
  }

  return (
    <div className="list-view">
      <table>
        <thead>
          <tr>
            <SortableHeader label="Name" column="name" active={sortKey} onSort={updateSort} />
            <SortableHeader label="Type" column="fileType" active={sortKey} onSort={updateSort} />
            <SortableHeader
              label="Project / Space"
              column="project"
              active={sortKey}
              onSort={updateSort}
            />
            <SortableHeader
              label="Modified"
              column="modifiedAt"
              active={sortKey}
              onSort={updateSort}
            />
            <SortableHeader label="Size" column="size" active={sortKey} onSort={updateSort} />
            <th>Intelligence</th>
          </tr>
        </thead>
        <tbody>
          {sortedFiles.map((file) => {
            const match = searchMap.get(file.id)
            const isSelected = selectedId === file.id
            const isEmphasized = emphasizedIds.has(file.id) || Boolean(match)
            const isDimmed = hasFocus && !isEmphasized
            return (
              <tr
                key={file.id}
                className={`${isSelected ? 'is-selected' : ''}${isDimmed ? ' is-dimmed' : ''}`}
                onClick={() => onSelect(file.id)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ' ') onSelect(file.id)
                }}
                tabIndex={0}
                aria-selected={isSelected}
              >
                <td>
                  <div className="list-file">
                    <FileGlyph file={file} size="small" />
                    <div>
                      <strong>{file.name}</strong>
                      <small>{file.path}</small>
                    </div>
                    {file.favorite ? <Star className="list-favorite" size={12} fill="currentColor" /> : null}
                  </div>
                </td>
                <td>
                  <span className="table-muted">{file.fileType}</span>
                </td>
                <td>
                  <span className="project-pill">{file.project ?? file.semanticCategory}</span>
                </td>
                <td>
                  <span className="table-muted">{formatRelativeDate(file.modifiedAt)}</span>
                </td>
                <td>
                  <span className="table-muted">{formatSize(file.size)}</span>
                </td>
                <td>
                  {match ? (
                    <span className="reason-label">{match.reasons[0] ?? 'Semantic match'}</span>
                  ) : file.needsAttention ? (
                    <span className="attention-label">
                      <AlertTriangle size={12} />
                      {file.needsAttention[0].message}
                    </span>
                  ) : (
                    <span className="ai-label">{file.semanticCategory}</span>
                  )}
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

type SortableHeaderProps = {
  label: string
  column: SortKey
  active: SortKey
  onSort: (column: SortKey) => void
}

function SortableHeader({ label, column, active, onSort }: SortableHeaderProps) {
  return (
    <th>
      <button type="button" onClick={() => onSort(column)}>
        {label}
        <ChevronDown size={12} className={active === column ? 'is-active' : ''} />
      </button>
    </th>
  )
}
