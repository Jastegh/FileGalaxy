import {
  Archive,
  Box,
  Braces,
  FileText,
  Film,
  Image as ImageIcon,
  Sheet,
} from 'lucide-react'
import type { FileNode, FileType } from '../types'

const TYPE_COLORS: Record<FileType, string> = {
  Code: '#78a7ff',
  Document: '#a99aef',
  Image: '#e497b5',
  Spreadsheet: '#67c3a1',
  Archive: '#efb66f',
  Video: '#e08272',
  Installer: '#8993a6',
}

const ICONS = {
  Code: Braces,
  Document: FileText,
  Image: ImageIcon,
  Spreadsheet: Sheet,
  Archive,
  Video: Film,
  Installer: Box,
}

type FileGlyphProps = {
  file: FileNode
  size?: 'small' | 'medium' | 'large'
  muted?: boolean
}

export function FileGlyph({ file, size = 'medium', muted = false }: FileGlyphProps) {
  const Icon = ICONS[file.fileType]
  const color = TYPE_COLORS[file.fileType]

  return (
    <span
      className={`file-glyph file-glyph--${size}${muted ? ' is-muted' : ''}`}
      style={{ '--glyph-color': color } as React.CSSProperties}
      aria-hidden="true"
    >
      <Icon strokeWidth={1.7} />
      <span className="file-glyph__ext">{file.extension.slice(0, 4)}</span>
    </span>
  )
}

export function getFileColor(file: FileNode) {
  return TYPE_COLORS[file.fileType]
}
