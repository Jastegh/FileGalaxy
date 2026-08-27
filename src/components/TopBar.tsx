import {
  CircleHelp,
  Command,
  Grid2X2,
  List,
  Search,
  SlidersHorizontal,
  Sparkles,
  X,
} from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import type { SearchMatch, ViewMode } from '../types'
import { FileGlyph } from './FileGlyph'

type TopBarProps = {
  query: string
  matches: SearchMatch[]
  viewMode: ViewMode
  onQueryChange: (query: string) => void
  onSubmit: (query: string) => void
  onResultSelect: (id: string) => void
  onViewChange: (view: ViewMode) => void
}

const suggestions = [
  'What was I working on yesterday?',
  'Find everything related to the hackathon',
  'Find duplicate files',
  'Where is authentication implemented?',
]

export function TopBar({
  query,
  matches,
  viewMode,
  onQueryChange,
  onSubmit,
  onResultSelect,
  onViewChange,
}: TopBarProps) {
  const [focused, setFocused] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        inputRef.current?.focus()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  return (
    <header className="topbar">
      <div className="brand" aria-label="File Galaxy">
        <span className="brand-mark" aria-hidden="true">
          <i />
          <b />
        </span>
        <span>
          <strong>File Galaxy</strong>
          <small>Meaning, not location</small>
        </span>
      </div>

      <div className={`command-search${focused ? ' is-focused' : ''}`}>
        <form
          onSubmit={(event) => {
            event.preventDefault()
            onSubmit(query)
            inputRef.current?.blur()
          }}
        >
          <Search size={16} />
          <input
            ref={inputRef}
            value={query}
            onChange={(event) => onQueryChange(event.target.value)}
            onFocus={() => setFocused(true)}
            onBlur={() => window.setTimeout(() => setFocused(false), 140)}
            placeholder="Search files or ask anything…"
            aria-label="Search files or ask anything"
          />
          {query ? (
            <button
              type="button"
              className="command-clear"
              onClick={() => {
                onQueryChange('')
                inputRef.current?.focus()
              }}
              aria-label="Clear search"
            >
              <X size={14} />
            </button>
          ) : (
            <span className="keyboard-hint">
              <Command size={11} /> K
            </span>
          )}
        </form>

        {focused ? (
          <div className="command-popover">
            <div className="command-popover__header">
              <span>{query ? `${matches.length} semantic matches` : 'Try asking from memory'}</span>
              <small>Enter to run</small>
            </div>
            {query ? (
              <div className="command-results">
                {matches.slice(0, 5).map((match, index) => (
                  <button
                    type="button"
                    key={match.file.id}
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={() => onResultSelect(match.file.id)}
                  >
                    <FileGlyph file={match.file} size="small" />
                    <span>
                      <strong>{match.file.name}</strong>
                      <small>{match.file.path}</small>
                    </span>
                    <span className="match-reason">
                      {match.reasons[0] ?? 'semantic match'}
                      <b>{Math.round(match.confidence * 100)}%</b>
                    </span>
                    {index === 0 ? <span className="enter-key">↵</span> : null}
                  </button>
                ))}
                {matches.length === 0 ? (
                  <div className="command-empty">
                    <Sparkles size={17} />
                    Describe what it was about, its type, or when you used it.
                  </div>
                ) : null}
              </div>
            ) : (
              <div className="command-suggestions">
                {suggestions.map((suggestion) => (
                  <button
                    type="button"
                    key={suggestion}
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={() => onSubmit(suggestion)}
                  >
                    <Sparkles size={14} />
                    {suggestion}
                  </button>
                ))}
              </div>
            )}
          </div>
        ) : null}
      </div>

      <div className="topbar-actions">
        <div className="top-view-toggle" aria-label="View mode">
          <button
            type="button"
            className={viewMode === 'Galaxy' ? 'is-active' : ''}
            onClick={() => onViewChange('Galaxy')}
            title="Galaxy view"
          >
            <Grid2X2 size={14} />
          </button>
          <button
            type="button"
            className={viewMode === 'List' ? 'is-active' : ''}
            onClick={() => onViewChange('List')}
            title="List view"
          >
            <List size={14} />
          </button>
        </div>
        <button type="button" className="icon-button" title="View settings">
          <SlidersHorizontal size={15} />
        </button>
        <button type="button" className="icon-button" title="About File Galaxy">
          <CircleHelp size={15} />
        </button>
        <span className="avatar" title="Demo workspace">
          FG
        </span>
      </div>
    </header>
  )
}
