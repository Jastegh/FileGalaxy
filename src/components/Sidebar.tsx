import {
  AlertCircle,
  Clock3,
  Copy,
  Download,
  FileImage,
  FileStack,
  Files,
  FolderKanban,
  GitCompareArrows,
  Heart,
  Image,
  Sparkles,
} from 'lucide-react'
import type { FileNode } from '../types'

type SidebarProps = {
  files: FileNode[]
  activeSpace: string
  attentionCount: number
  duplicateCount: number
  onSelect: (space: string) => void
}

const workspaceItems = [
  { id: 'all', label: 'All Files', icon: Files },
  { id: 'recent', label: 'Recent', icon: Clock3 },
  { id: 'downloads', label: 'Downloads', icon: Download },
  { id: 'favorites', label: 'Favorites', icon: Heart },
]

const smartItems = [
  { id: 'current', label: 'Current Work', icon: Sparkles },
  { id: 'attention', label: 'Needs Attention', icon: AlertCircle },
  { id: 'duplicates', label: 'Duplicates', icon: Copy },
  { id: 'versions', label: 'Version Clusters', icon: GitCompareArrows },
  { id: 'screenshots', label: 'Screenshots', icon: Image },
  { id: 'documents', label: 'Documents', icon: FileStack },
]

export function Sidebar({
  files,
  activeSpace,
  attentionCount,
  duplicateCount,
  onSelect,
}: SidebarProps) {
  const projectCounts = new Map<string, number>()
  files.forEach((file) => {
    if (!file.project || file.project === 'Downloads') return
    projectCounts.set(file.project, (projectCounts.get(file.project) ?? 0) + 1)
  })
  const projects = [...projectCounts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 3)

  return (
    <aside className="sidebar" aria-label="File Galaxy navigation">
      <nav>
        <SidebarSection
          label="Workspace"
          items={workspaceItems}
          activeSpace={activeSpace}
          onSelect={onSelect}
        />
        <SidebarSection
          label="Smart spaces"
          items={smartItems}
          activeSpace={activeSpace}
          onSelect={onSelect}
          badges={{ attention: attentionCount, duplicates: duplicateCount, versions: 1 }}
        />
      </nav>

      <div className="sidebar-projects">
        <div className="sidebar-section-label">Semantic spaces</div>
        {projects.map(([project, count], index) => (
          <button type="button" key={project} onClick={() => onSelect(`project:${project}`)}>
            <span
              className={`project-color${
                index === 1 ? ' project-color--violet' : index === 2 ? ' project-color--orange' : ''
              }`}
            />
            {project}
            <small>{count}</small>
          </button>
        ))}
      </div>

      <div className="sidebar-status">
        <span className="sidebar-status__icon">
          <FolderKanban size={15} />
          <FileImage size={10} />
        </span>
        <div>
          <strong>Workspace understood</strong>
          <small>{files.length} files · analyzed locally</small>
        </div>
        <span className="status-live" title="Analysis ready" />
      </div>
    </aside>
  )
}

type SidebarSectionProps = {
  label: string
  items: Array<{ id: string; label: string; icon: typeof Files }>
  activeSpace: string
  onSelect: (space: string) => void
  badges?: Record<string, number>
}

function SidebarSection({
  label,
  items,
  activeSpace,
  onSelect,
  badges = {},
}: SidebarSectionProps) {
  return (
    <div className="sidebar-section">
      <div className="sidebar-section-label">{label}</div>
      {items.map((item) => {
        const Icon = item.icon
        return (
          <button
            type="button"
            key={item.id}
            className={activeSpace === item.id ? 'is-active' : ''}
            onClick={() => onSelect(item.id)}
          >
            <Icon size={15} />
            <span>{item.label}</span>
            {badges[item.id] ? <small className="nav-badge">{badges[item.id]}</small> : null}
          </button>
        )
      })}
    </div>
  )
}
