import {
  ArrowRight,
  Check,
  FolderOpen,
  Network,
  ScanSearch,
  Search,
  ShieldCheck,
  Sparkles,
} from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useRef } from 'react'

type WelcomeScreenProps = {
  analyzing: boolean
  onDemo: () => void
  onFiles: (files: FileList) => void
}

export function WelcomeScreen({ analyzing, onDemo, onFiles }: WelcomeScreenProps) {
  const fileInputRef = useRef<HTMLInputElement>(null)

  return (
    <motion.div
      className="welcome-screen"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.01 }}
      transition={{ duration: 0.35 }}
    >
      <div className="welcome-background" aria-hidden="true">
        <span className="preview-cluster preview-cluster--one">
          <i /><i /><i /><i /><i />
          <b>Current project</b>
        </span>
        <span className="preview-cluster preview-cluster--two">
          <i /><i /><i />
          <b>Travel</b>
        </span>
        <span className="preview-cluster preview-cluster--three">
          <i /><i /><i /><i />
          <b>Downloads</b>
        </span>
      </div>

      <div className="welcome-top">
        <div className="brand brand--welcome">
          <span className="brand-mark" aria-hidden="true"><i /><b /></span>
          <span><strong>File Galaxy</strong><small>Private by design</small></span>
        </div>
        <span className="local-chip"><ShieldCheck size={12} /> Local-first demo</span>
      </div>

      <AnimatePresence mode="wait">
        {analyzing ? (
          <motion.div
            key="analyzing"
            className="analyzing-card"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
          >
            <span className="analysis-orb"><i /><b /></span>
            <span className="welcome-eyebrow"><Sparkles size={13} /> Building your semantic map</span>
            <h1>Understanding the workspace…</h1>
            <p>Reading metadata, inferring projects, and scoring relationships.</p>
            <div className="analysis-progress"><i /></div>
            <div className="analysis-steps">
              <span><Check size={12} /> 38 files indexed</span>
              <span><Check size={12} /> 6 spaces discovered</span>
              <span className="is-active"><Sparkles size={12} /> Mapping relationships</span>
            </div>
          </motion.div>
        ) : (
          <motion.main
            key="welcome"
            className="welcome-content"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
          >
            <span className="welcome-eyebrow"><Sparkles size={13} /> A file explorer organized by meaning</span>
            <h1>Your files have relationships.<br /><em>Your folders don’t.</em></h1>
            <p>
              Explore files by meaning, ask questions about any folder, and find what you remember
              without knowing the filename.
            </p>
            <div className="welcome-actions">
              <button
                type="button"
                className="welcome-primary"
                onClick={() => fileInputRef.current?.click()}
              >
                <FolderOpen size={16} />
                Choose folder
                <ArrowRight size={14} />
              </button>
              <button type="button" className="welcome-secondary" onClick={onDemo}>
                <Sparkles size={15} />
                Explore demo workspace
              </button>
              <input
                ref={fileInputRef}
                type="file"
                multiple
                hidden
                {...({ webkitdirectory: '', directory: '' } as Record<string, string>)}
                onChange={(event) => {
                  if (event.target.files?.length) onFiles(event.target.files)
                }}
              />
            </div>
            <div className="welcome-capabilities">
              <span><Search size={14} /><b>Memory search</b><small>Find what you remember</small></span>
              <span><Network size={14} /><b>Semantic galaxy</b><small>See what belongs together</small></span>
              <span><ScanSearch size={14} /><b>File intelligence</b><small>Review versions and copies</small></span>
            </div>
          </motion.main>
        )}
      </AnimatePresence>

      <div className="welcome-footer">
        <span>Built for chaotic folders and unfinished ideas.</span>
        <span>Demo data · no upload required</span>
      </div>
    </motion.div>
  )
}
