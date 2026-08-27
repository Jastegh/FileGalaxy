import type { Density, FileNode, GalaxyGroup, GalaxyPoint, GroupMode } from '../types'

const GROUP_COLORS: Record<string, string> = {
  Development: '#78a7ff',
  Planning: '#a99aef',
  Design: '#e497b5',
  Career: '#be94f5',
  Travel: '#efb66f',
  Downloads: '#e08272',
  Learning: '#67c3a1',
  Finance: '#7bb4c4',
  'Cursor Hackathon': '#78a7ff',
  'Job Search': '#be94f5',
  'Japan Trip': '#efb66f',
  'Cloud Learning': '#67c3a1',
  'Personal Finance': '#7bb4c4',
  Code: '#78a7ff',
  Document: '#a99aef',
  Image: '#e497b5',
  Spreadsheet: '#67c3a1',
  Archive: '#efb66f',
  Video: '#e08272',
  Installer: '#8993a6',
  Today: '#78a7ff',
  Yesterday: '#67c3a1',
  'This Week': '#a99aef',
  'This Month': '#efb66f',
  Older: '#8993a6',
}

const DEFAULT_COLOR = '#8da5b8'

const CENTER_PATTERNS: Record<number, Array<{ x: number; y: number }>> = {
  1: [{ x: 500, y: 320 }],
  2: [
    { x: 310, y: 310 },
    { x: 705, y: 310 },
  ],
  3: [
    { x: 500, y: 180 },
    { x: 290, y: 420 },
    { x: 720, y: 420 },
  ],
  4: [
    { x: 300, y: 190 },
    { x: 710, y: 180 },
    { x: 280, y: 455 },
    { x: 725, y: 450 },
  ],
  5: [
    { x: 500, y: 160 },
    { x: 245, y: 275 },
    { x: 755, y: 265 },
    { x: 330, y: 505 },
    { x: 670, y: 505 },
  ],
  6: [
    { x: 250, y: 165 },
    { x: 515, y: 145 },
    { x: 790, y: 180 },
    { x: 205, y: 445 },
    { x: 505, y: 485 },
    { x: 805, y: 440 },
  ],
  7: [
    { x: 500, y: 310 },
    { x: 165, y: 145 },
    { x: 500, y: 105 },
    { x: 835, y: 150 },
    { x: 175, y: 485 },
    { x: 500, y: 535 },
    { x: 830, y: 470 },
  ],
  8: [
    { x: 145, y: 150 },
    { x: 385, y: 125 },
    { x: 635, y: 130 },
    { x: 860, y: 170 },
    { x: 160, y: 450 },
    { x: 400, y: 485 },
    { x: 650, y: 450 },
    { x: 860, y: 470 },
  ],
}

export function getGroupLabel(item: FileNode, mode: GroupMode) {
  if (mode === 'Meaning') return item.semanticCategory
  if (mode === 'Project') return item.project ?? 'Unassigned'
  if (mode === 'File Type') return item.fileType

  const modified = new Date(item.modifiedAt)
  if (item.modifiedAt >= '2026-08-26T00:00:00.000Z') return 'Today'
  if (item.modifiedAt >= '2026-08-25T00:00:00.000Z') return 'Yesterday'
  if (item.modifiedAt >= '2026-08-20T00:00:00.000Z') return 'This Week'
  if (modified.getUTCFullYear() === 2026 && modified.getUTCMonth() === 7) return 'This Month'
  return 'Older'
}

export function getGroupColor(label: string) {
  return GROUP_COLORS[label] ?? DEFAULT_COLOR
}

export function computeGalaxyLayout(
  files: FileNode[],
  mode: GroupMode,
  density: Density,
): { points: Map<string, GalaxyPoint>; groups: GalaxyGroup[] } {
  const grouped = new Map<string, FileNode[]>()
  for (const item of files) {
    const label = getGroupLabel(item, mode)
    grouped.set(label, [...(grouped.get(label) ?? []), item])
  }

  const entries = [...grouped.entries()].sort((a, b) => {
    if (mode === 'File Type') return b[1].length - a[1].length
    return a[0].localeCompare(b[0])
  })
  const pattern = CENTER_PATTERNS[Math.min(8, Math.max(1, entries.length))] ?? CENTER_PATTERNS[8]
  const spread = density === 'Spacious' ? 1.12 : density === 'Compact' ? 0.82 : 1
  const sizeScale = density === 'Spacious' ? 1.08 : density === 'Compact' ? 0.84 : 1
  const points = new Map<string, GalaxyPoint>()
  const groups: GalaxyGroup[] = []

  entries.forEach(([label, items], groupIndex) => {
    const center = pattern[groupIndex % pattern.length]
    const color = getGroupColor(label)
    groups.push({
      id: slugify(label),
      label,
      x: center.x,
      y: center.y,
      color,
      fileIds: items.map((item) => item.id),
    })

    items.forEach((item, itemIndex) => {
      const angle = itemIndex * 2.39996 + stableOffset(label)
      const layer = Math.floor(itemIndex / 7)
      const radialNoise = ((hashCode(item.id) % 19) - 9) * 1.4
      const radius = items.length === 1 ? 48 : (62 + layer * 46 + radialNoise) * spread
      const x = clamp(center.x + Math.cos(angle) * radius, 42, 958)
      const y = clamp(center.y + Math.sin(angle) * radius * 0.7, 55, 575)
      const size = (34 + item.importanceScore * 13) * sizeScale

      points.set(item.id, {
        x,
        y,
        size,
        group: label,
      })
    })
  })

  return { points, groups }
}

export function clusterDescription(label: string, files: FileNode[]) {
  const descriptions: Record<string, string> = {
    Development: 'Source files and implementation details that make the product work.',
    Planning: 'Product thinking, architecture, and documentation that explain intent.',
    Design: 'Visual references and current interface artifacts.',
    Career: 'Applications, resume history, and interview preparation.',
    Travel: 'Bookings, plans, identity records, and trip logistics.',
    Downloads: 'A mixed staging area that needs organization.',
    Learning: 'Active cloud study material and hands-on exercises.',
    Finance: 'Budgets, receipts, and expense records.',
    'Cursor Hackathon': 'An AI-native file explorer being built for the Cursor hackathon.',
    'Job Search': 'Resume versions, applications, and interview preparation.',
    'Japan Trip': 'Bookings, documents, itinerary, and budget for Japan.',
    'Cloud Learning': 'Cloud notes, architecture references, and code labs.',
    'Personal Finance': 'Budgets, receipts, and tax notes.',
  }
  return descriptions[label] ?? `${files.length} files grouped by ${label.toLowerCase()}.`
}

function hashCode(value: string) {
  let hash = 0
  for (let index = 0; index < value.length; index += 1) {
    hash = (hash * 31 + value.charCodeAt(index)) | 0
  }
  return Math.abs(hash)
}

function stableOffset(value: string) {
  return (hashCode(value) % 360) * (Math.PI / 180)
}

function slugify(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, '-')
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value))
}
