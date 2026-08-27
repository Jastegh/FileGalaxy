import { MapPin, Search, Sparkles, X } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useMemo, useRef, useState } from 'react'
import './App.css'
import { FileGlyph } from './components/FileGlyph'
import { GalaxyView } from './components/GalaxyView'
import { Inspector } from './components/Inspector'
import { ListView } from './components/ListView'
import { Sidebar } from './components/Sidebar'
import {
  AnswerCard,
  ArchitectureView,
  AttentionView,
  CurrentWork,
  DownloadsHealth,
  DuplicateRadar,
  ProjectSummaryCard,
} from './components/SpecialViews'
import { TopBar } from './components/TopBar'
import { WelcomeScreen } from './components/WelcomeScreen'
import { AskBar, WorkspaceToolbar } from './components/WorkspaceControls'
import { demoFiles } from './data/demoWorkspace'
import { getGroupLabel } from './lib/galaxyLayout'
import {
  answerQuestion,
  buildRelationships,
  createFileNodesFromUpload,
  formatRelativeDate,
  groupFiles,
  rankFiles,
} from './lib/intelligence'
import type {
  AssistantAnswer,
  Density,
  FileNode,
  GroupMode,
  SearchMatch,
  ViewMode,
} from './types'

function App() {
  const [files, setFiles] = useState<FileNode[]>(demoFiles)
  const [workspaceName, setWorkspaceName] = useState('Demo Workspace')
  const [showWelcome, setShowWelcome] = useState(
    () => !new URLSearchParams(window.location.search).has('demo'),
  )
  const [analyzing, setAnalyzing] = useState(false)
  const [activeSpace, setActiveSpace] = useState('all')
  const [specialView, setSpecialView] = useState<
    'downloads' | 'duplicates' | 'versions' | 'current' | 'attention' | 'architecture' | null
  >(null)
  const [viewMode, setViewMode] = useState<ViewMode>('Galaxy')
  const [groupMode, setGroupMode] = useState<GroupMode>('Meaning')
  const [density, setDensity] = useState<Density>('Normal')
  const [showLabels, setShowLabels] = useState(true)
  const [showRelationships, setShowRelationships] = useState(true)
  const [zoom, setZoom] = useState(1)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [hoveredId, setHoveredId] = useState<string | null>(null)
  const [activeCluster, setActiveCluster] = useState<string | null>(null)
  const [query, setQuery] = useState('')
  const [answer, setAnswer] = useState<AssistantAnswer | null>(null)
  const [emphasizedIds, setEmphasizedIds] = useState<Set<string>>(new Set())
  const [hideScreenshots, setHideScreenshots] = useState(false)
  const analysisTimer = useRef<number | null>(null)

  const fileMap = useMemo(() => new Map(files.map((file) => [file.id, file])), [files])
  const relationships = useMemo(() => buildRelationships(files), [files])
  const searchMatches = useMemo(() => rankFiles(files, query), [files, query])
  const duplicateCount = useMemo(() => groupFiles(files, 'duplicateGroupId').length, [files])
  const attentionCount = files.filter((file) => file.needsAttention?.length).length
  const selectedFile = selectedId ? fileMap.get(selectedId) ?? null : null

  const spaceFiles = useMemo(() => {
    let next = files
    if (activeSpace === 'recent') {
      next = files.filter((file) => file.modifiedAt >= '2026-08-20T00:00:00.000Z')
    } else if (activeSpace === 'favorites') {
      next = files.filter((file) => file.favorite)
    } else if (activeSpace === 'screenshots') {
      next = files.filter(
        (file) => file.fileType === 'Image' && /screenshot|screen/i.test(`${file.name} ${file.summary}`),
      )
    } else if (activeSpace === 'documents') {
      next = files.filter((file) => file.fileType === 'Document')
    } else if (activeSpace.startsWith('project:')) {
      const project = activeSpace.slice('project:'.length)
      next = files.filter((file) => file.project === project)
    }
    return hideScreenshots
      ? next.filter((file) => !/screenshot|screen/i.test(`${file.name} ${file.summary}`))
      : next
  }, [activeSpace, files, hideScreenshots])

  const clusterFiles = useMemo(() => {
    if (!activeCluster) return []
    return spaceFiles.filter((file) => getGroupLabel(file, groupMode) === activeCluster)
  }, [activeCluster, groupMode, spaceFiles])

  const scopeFiles = activeCluster ? clusterFiles : spaceFiles
  const scopeLabel = activeCluster ?? getSpaceLabel(activeSpace, workspaceName)
  const downloads = files.filter((file) => file.path.includes('~/Downloads/'))

  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      setQuery('')
      setAnswer(null)
      setSelectedId(null)
      setHoveredId(null)
      setActiveCluster(null)
      setEmphasizedIds(new Set())
      if (specialView === 'architecture') setSpecialView(null)
    }
    window.addEventListener('keydown', handleEscape)
    return () => window.removeEventListener('keydown', handleEscape)
  }, [specialView])

  useEffect(() => {
    return () => {
      if (analysisTimer.current) window.clearTimeout(analysisTimer.current)
    }
  }, [])

  function runAnalysis(nextFiles: FileNode[], nextWorkspaceName: string) {
    setAnalyzing(true)
    if (analysisTimer.current) window.clearTimeout(analysisTimer.current)
    analysisTimer.current = window.setTimeout(() => {
      setFiles(nextFiles)
      setWorkspaceName(nextWorkspaceName)
      setAnalyzing(false)
      setShowWelcome(false)
      setActiveSpace('all')
      setSpecialView(null)
      setSelectedId(null)
      setQuery('')
    }, 1050)
  }

  function handleSpaceSelect(space: string) {
    setActiveSpace(space)
    setSelectedId(null)
    setHoveredId(null)
    setQuery('')
    setAnswer(null)
    setEmphasizedIds(new Set())
    setActiveCluster(null)

    if (space === 'downloads') setSpecialView('downloads')
    else if (space === 'duplicates') setSpecialView('duplicates')
    else if (space === 'versions') setSpecialView('versions')
    else if (space === 'current') setSpecialView('current')
    else if (space === 'attention') setSpecialView('attention')
    else {
      setSpecialView(null)
      if (space.startsWith('project:')) {
        const project = space.slice('project:'.length)
        setGroupMode('Project')
        setActiveCluster(project)
      }
    }
  }

  function handleQueryChange(nextQuery: string) {
    setQuery(nextQuery)
    setAnswer(null)
    setEmphasizedIds(new Set())
    if (nextQuery.trim() && specialView) {
      setSpecialView(null)
      setActiveSpace('all')
      setActiveCluster(null)
      setViewMode('Galaxy')
    }
  }

  function handleCommand(rawQuery: string) {
    const nextQuery = rawQuery.trim()
    if (!nextQuery) return
    const lower = nextQuery.toLowerCase()

    if (/find duplicate|show duplicate|duplicate files/.test(lower)) {
      handleSpaceSelect('duplicates')
      return
    }
    if (/what (have|was) i.*working|current work|recent work/.test(lower)) {
      handleSpaceSelect('current')
      return
    }
    if (/downloads health|clean.*downloads|organize.*downloads/.test(lower)) {
      handleSpaceSelect('downloads')
      return
    }
    if (/needs attention/.test(lower)) {
      handleSpaceSelect('attention')
      return
    }
    if (/group by (file )?type/.test(lower)) {
      applyGroupCommand('File Type', nextQuery)
      return
    }
    if (/group by project/.test(lower)) {
      applyGroupCommand('Project', nextQuery)
      return
    }
    if (/group by date/.test(lower)) {
      applyGroupCommand('Date', nextQuery)
      return
    }
    if (/group by meaning/.test(lower)) {
      applyGroupCommand('Meaning', nextQuery)
      return
    }
    if (/hide screenshots/.test(lower)) {
      setHideScreenshots(true)
      setQuery('')
      setAnswer({
        eyebrow: 'View command',
        title: 'Screenshots hidden',
        summary: 'The galaxy now excludes screenshots. No physical files were changed.',
        bullets: ['Use the Screenshots smart space to bring them back into view.'],
        fileIds: [],
      })
      return
    }

    setSpecialView(null)
    setActiveSpace('all')
    setActiveCluster(null)
    setViewMode('Galaxy')
    setQuery(nextQuery)
    const nextAnswer = answerQuestion(files, nextQuery, workspaceName)
    setAnswer(nextAnswer)
    setEmphasizedIds(new Set(nextAnswer.fileIds))
  }

  function applyGroupCommand(mode: GroupMode, command: string) {
    setSpecialView(null)
    setActiveSpace('all')
    setActiveCluster(null)
    setGroupMode(mode)
    setViewMode('Galaxy')
    setQuery('')
    setAnswer({
      eyebrow: 'View command',
      title: `Grouped by ${mode.toLowerCase()}`,
      summary: 'The same files have moved into a new structure. Their physical locations are unchanged.',
      bullets: [command],
      fileIds: [],
    })
  }

  function handleAsk(question: string) {
    const nextAnswer = answerQuestion(scopeFiles, question, scopeLabel)
    setAnswer(nextAnswer)
    setEmphasizedIds(new Set(nextAnswer.fileIds))
  }

  function handleHighlight(ids: string[]) {
    setSpecialView(null)
    setActiveSpace('all')
    setActiveCluster(null)
    setViewMode('Galaxy')
    setQuery('')
    setAnswer(null)
    setEmphasizedIds(new Set(ids))
  }

  function handleSearchResult(id: string) {
    setSpecialView(null)
    setActiveSpace('all')
    setActiveCluster(null)
    setViewMode('Galaxy')
    setSelectedId(id)
    setEmphasizedIds(new Set([id, ...(fileMap.get(id)?.relatedFileIds ?? [])]))
  }

  function clearCanvasSelection() {
    setSelectedId(null)
    setHoveredId(null)
    if (!query) {
      setAnswer(null)
      setEmphasizedIds(new Set())
    }
  }

  return (
    <div className="app-shell">
      <TopBar
        query={query}
        matches={searchMatches}
        viewMode={viewMode}
        onQueryChange={handleQueryChange}
        onSubmit={handleCommand}
        onResultSelect={handleSearchResult}
        onViewChange={(mode) => {
          setViewMode(mode)
          setSpecialView(null)
        }}
      />
      <div className="app-body">
        <Sidebar
          files={files}
          activeSpace={activeSpace}
          attentionCount={attentionCount}
          duplicateCount={duplicateCount}
          onSelect={handleSpaceSelect}
        />

        <main className={`workspace-main${specialView ? ' workspace-main--special' : ''}`}>
          {specialView === 'downloads' ? (
            <DownloadsHealth
              files={downloads}
              onSelect={setSelectedId}
              onHighlight={handleHighlight}
              onOpenDuplicates={() => handleSpaceSelect('duplicates')}
            />
          ) : specialView === 'duplicates' || specialView === 'versions' ? (
            <DuplicateRadar
              files={files}
              initialTab={specialView}
              onSelect={setSelectedId}
              onHighlight={handleHighlight}
            />
          ) : specialView === 'current' ? (
            <CurrentWork files={files} onHighlight={handleHighlight} />
          ) : specialView === 'attention' ? (
            <AttentionView files={files} onSelect={setSelectedId} onHighlight={handleHighlight} />
          ) : specialView === 'architecture' ? (
            <ArchitectureView
              onBack={() => setSpecialView(null)}
              onHighlight={handleHighlight}
            />
          ) : (
            <>
              <WorkspaceToolbar
                fileCount={activeCluster ? clusterFiles.length : spaceFiles.length}
                scopeLabel={getSpaceLabel(activeSpace, workspaceName)}
                activeCluster={activeCluster}
                viewMode={viewMode}
                groupMode={groupMode}
                density={density}
                showLabels={showLabels}
                showRelationships={showRelationships}
                zoom={zoom}
                onBack={() => {
                  setActiveCluster(null)
                  setAnswer(null)
                  setEmphasizedIds(new Set())
                  if (activeSpace.startsWith('project:')) setActiveSpace('all')
                }}
                onViewMode={setViewMode}
                onGroupMode={(mode) => {
                  setGroupMode(mode)
                  setActiveCluster(null)
                  setAnswer(null)
                  setEmphasizedIds(new Set())
                }}
                onDensity={setDensity}
                onLabels={() => setShowLabels((current) => !current)}
                onRelationships={() => setShowRelationships((current) => !current)}
                onZoom={(nextZoom) =>
                  setZoom(Math.min(1.25, Math.max(0.8, Number(nextZoom.toFixed(2)))))
                }
              />
              <div className="workspace-canvas">
                {viewMode === 'Galaxy' ? (
                  <GalaxyView
                    files={spaceFiles}
                    relationships={relationships}
                    selectedId={selectedId}
                    hoveredId={hoveredId}
                    activeCluster={activeCluster}
                    groupMode={groupMode}
                    density={density}
                    showLabels={showLabels}
                    showRelationships={showRelationships}
                    zoom={zoom}
                    searchMatches={searchMatches}
                    emphasizedIds={emphasizedIds}
                    onSelect={setSelectedId}
                    onHover={setHoveredId}
                    onClusterSelect={(label) => {
                      setActiveCluster((current) => (current === label ? null : label))
                      setAnswer(null)
                      setEmphasizedIds(new Set())
                    }}
                    onClear={clearCanvasSelection}
                  />
                ) : (
                  <ListView
                    files={spaceFiles}
                    selectedId={selectedId}
                    searchMatches={searchMatches}
                    emphasizedIds={emphasizedIds}
                    onSelect={setSelectedId}
                  />
                )}

                <AnimatePresence mode="wait">
                  {answer && query && isMemoryQuery(query) && searchMatches.length > 0 ? (
                    <MemorySearchCard
                      key="memory-search"
                      query={query}
                      matches={searchMatches}
                      onClose={() => {
                        setAnswer(null)
                        setQuery('')
                        setEmphasizedIds(new Set())
                      }}
                      onSelect={handleSearchResult}
                    />
                  ) : answer ? (
                    <AnswerCard
                      key="answer"
                      answer={answer}
                      files={files}
                      onClose={() => {
                        setAnswer(null)
                        setEmphasizedIds(new Set())
                      }}
                      onSelect={setSelectedId}
                    />
                  ) : activeCluster ? (
                    <ProjectSummaryCard
                      key={activeCluster}
                      label={activeCluster}
                      files={clusterFiles}
                      onClose={() => setActiveCluster(null)}
                      onAsk={handleAsk}
                      onArchitecture={() => setSpecialView('architecture')}
                      onSelect={setSelectedId}
                    />
                  ) : query && searchMatches.length > 0 ? (
                    <div className="search-status-card">
                      <Search size={13} />
                      <span><strong>{searchMatches.length} files</strong> match your memory</span>
                      <small>Unrelated files are faded</small>
                    </div>
                  ) : null}
                </AnimatePresence>
              </div>
              <AskBar scopeLabel={scopeLabel} onAsk={handleAsk} />
            </>
          )}
        </main>

        <Inspector
          file={selectedFile}
          files={files}
          relationships={relationships}
          onSelect={setSelectedId}
          onHighlight={handleHighlight}
        />
      </div>

      <AnimatePresence>
        {showWelcome ? (
          <WelcomeScreen
            analyzing={analyzing}
            onDemo={() => runAnalysis(demoFiles, 'Demo Workspace')}
            onFiles={(fileList) => {
              const localFiles = createFileNodesFromUpload(fileList)
              const rootName = fileList[0]?.webkitRelativePath?.split('/')[0] || 'Selected Folder'
              runAnalysis(localFiles, rootName)
            }}
          />
        ) : null}
      </AnimatePresence>
    </div>
  )
}

type MemorySearchCardProps = {
  query: string
  matches: SearchMatch[]
  onClose: () => void
  onSelect: (id: string) => void
}

function MemorySearchCard({ query, matches, onClose, onSelect }: MemorySearchCardProps) {
  return (
    <motion.aside
      className="memory-search-card"
      initial={{ opacity: 0, y: 10, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 8 }}
    >
      <div className="memory-search-card__header">
        <div>
          <span><Sparkles size={12} /> Where did I save that?</span>
          <h2>{matches.length} ranked matches</h2>
          <p>“{query}”</p>
        </div>
        <button type="button" onClick={onClose} aria-label="Close results"><X size={14} /></button>
      </div>
      <div className="memory-results">
        {matches.slice(0, 4).map((match, index) => (
          <button type="button" key={match.file.id} onClick={() => onSelect(match.file.id)}>
            <span className="memory-result-rank">0{index + 1}</span>
            <FileGlyph file={match.file} size="medium" />
            <span className="memory-result-copy">
              <strong>{match.file.name}</strong>
              <small><MapPin size={10} /> {match.file.path}</small>
              <em>{match.reasons[0] ?? 'Semantic match'} · {formatRelativeDate(match.file.modifiedAt)}</em>
            </span>
            <span className="memory-confidence">
              <i style={{ '--confidence': `${match.confidence * 100}%` } as React.CSSProperties} />
              <strong>{Math.round(match.confidence * 100)}%</strong>
              <small>confidence</small>
            </span>
          </button>
        ))}
      </div>
    </motion.aside>
  )
}

function isMemoryQuery(query: string) {
  return /\b(find|where|latest|document|screenshot|pdf|remember|saved)\b/i.test(query)
}

function getSpaceLabel(space: string, workspaceName: string) {
  if (space === 'all') return workspaceName
  if (space === 'recent') return 'Recently Active'
  if (space === 'favorites') return 'Favorites'
  if (space === 'screenshots') return 'Screenshots'
  if (space === 'documents') return 'Documents'
  if (space.startsWith('project:')) return space.slice('project:'.length)
  return workspaceName
}

export default App
