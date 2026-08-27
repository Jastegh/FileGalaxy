import {
  ArrowLeft,
  ChevronDown,
  CircleDotDashed,
  Grid2X2,
  LayoutList,
  Link2,
  Maximize2,
  Minus,
  Plus,
  Send,
  Sparkles,
  Tag,
} from 'lucide-react'
import { useState } from 'react'
import type { Density, GroupMode, ViewMode } from '../types'

type WorkspaceToolbarProps = {
  fileCount: number
  scopeLabel: string
  activeCluster: string | null
  viewMode: ViewMode
  groupMode: GroupMode
  density: Density
  showLabels: boolean
  showRelationships: boolean
  zoom: number
  onBack: () => void
  onViewMode: (mode: ViewMode) => void
  onGroupMode: (mode: GroupMode) => void
  onDensity: (density: Density) => void
  onLabels: () => void
  onRelationships: () => void
  onZoom: (zoom: number) => void
}

export function WorkspaceToolbar({
  fileCount,
  scopeLabel,
  activeCluster,
  viewMode,
  groupMode,
  density,
  showLabels,
  showRelationships,
  zoom,
  onBack,
  onViewMode,
  onGroupMode,
  onDensity,
  onLabels,
  onRelationships,
  onZoom,
}: WorkspaceToolbarProps) {
  return (
    <div className="workspace-toolbar">
      <div className="workspace-breadcrumb">
        {activeCluster ? (
          <button type="button" onClick={onBack} title="Back to workspace">
            <ArrowLeft size={13} />
          </button>
        ) : (
          <span className="workspace-breadcrumb__mark"><CircleDotDashed size={14} /></span>
        )}
        <span>
          <small>{activeCluster ? 'Demo Workspace' : 'Exploring'}</small>
          <strong>{activeCluster ?? scopeLabel}</strong>
        </span>
        <i />
        <b>{fileCount} files</b>
      </div>

      <div className="workspace-controls">
        <div className="toolbar-segment" aria-label="View">
          <button
            type="button"
            className={viewMode === 'Galaxy' ? 'is-active' : ''}
            onClick={() => onViewMode('Galaxy')}
          >
            <Grid2X2 size={13} />
            Galaxy
          </button>
          <button
            type="button"
            className={viewMode === 'List' ? 'is-active' : ''}
            onClick={() => onViewMode('List')}
          >
            <LayoutList size={13} />
            List
          </button>
        </div>

        <label className="toolbar-select">
          <span>Group by</span>
          <select value={groupMode} onChange={(event) => onGroupMode(event.target.value as GroupMode)}>
            <option>Meaning</option>
            <option>Project</option>
            <option>File Type</option>
            <option>Date</option>
          </select>
          <ChevronDown size={11} />
        </label>

        <label className="toolbar-select toolbar-select--density">
          <select value={density} onChange={(event) => onDensity(event.target.value as Density)} aria-label="Density">
            <option>Spacious</option>
            <option>Normal</option>
            <option>Compact</option>
          </select>
          <ChevronDown size={11} />
        </label>

        <button
          type="button"
          className={`toolbar-icon${showRelationships ? ' is-active' : ''}`}
          onClick={onRelationships}
          title="Toggle relationship lines"
        >
          <Link2 size={14} />
        </button>
        <button
          type="button"
          className={`toolbar-icon${showLabels ? ' is-active' : ''}`}
          onClick={onLabels}
          title="Toggle file labels"
        >
          <Tag size={14} />
        </button>
        <span className="toolbar-divider" />
        <button
          type="button"
          className="toolbar-icon"
          title="Zoom out"
          disabled={zoom <= 0.8}
          onClick={() => onZoom(zoom - 0.1)}
        >
          <Minus size={13} />
        </button>
        <button
          type="button"
          className="toolbar-icon"
          title="Zoom in"
          disabled={zoom >= 1.25}
          onClick={() => onZoom(zoom + 0.1)}
        >
          <Plus size={13} />
        </button>
        <button
          type="button"
          className="toolbar-icon"
          title="Fit to view"
          onClick={() => onZoom(1)}
        >
          <Maximize2 size={13} />
        </button>
      </div>
    </div>
  )
}

type AskBarProps = {
  scopeLabel: string
  onAsk: (query: string) => void
}

export function AskBar({ scopeLabel, onAsk }: AskBarProps) {
  const [question, setQuestion] = useState('')
  return (
    <div className="ask-bar-wrap">
      <form
        className="ask-bar"
        onSubmit={(event) => {
          event.preventDefault()
          if (!question.trim()) return
          onAsk(question)
          setQuestion('')
        }}
      >
        <span className="ask-icon"><Sparkles size={14} /></span>
        <span className="ask-scope">{scopeLabel}</span>
        <input
          value={question}
          onChange={(event) => setQuestion(event.target.value)}
          placeholder="Ask this space…"
          aria-label={`Ask ${scopeLabel}`}
        />
        <div className="ask-suggestions">
          <button type="button" onClick={() => onAsk('What is this project?')}>Summarize</button>
          <button type="button" onClick={() => onAsk('What are the important files?')}>Important files</button>
        </div>
        <button type="submit" className="ask-submit" aria-label="Ask question">
          <Send size={13} />
        </button>
      </form>
    </div>
  )
}
