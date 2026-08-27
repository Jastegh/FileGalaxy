export type FileType =
  | 'Code'
  | 'Document'
  | 'Image'
  | 'Spreadsheet'
  | 'Archive'
  | 'Video'
  | 'Installer'

export type GroupMode = 'Meaning' | 'Project' | 'File Type' | 'Date'
export type ViewMode = 'Galaxy' | 'List'
export type Density = 'Spacious' | 'Normal' | 'Compact'

export type AttentionItem = {
  type: 'duplicate' | 'version' | 'empty' | 'old' | 'large' | 'unfinished' | 'unclassified'
  message: string
}

export type FileNode = {
  id: string
  name: string
  path: string
  extension: string
  fileType: FileType
  size: number
  createdAt: string
  modifiedAt: string
  summary: string
  semanticCategory: string
  project?: string
  tags: string[]
  importanceScore: number
  relatedFileIds: string[]
  duplicateGroupId?: string
  duplicateSimilarity?: number
  versionGroupId?: string
  mockHash?: string
  favorite?: boolean
  needsAttention?: AttentionItem[]
}

export type SemanticCluster = {
  id: string
  name: string
  description: string
  fileIds: string[]
  importance: number
  category: string
  color: string
}

export type FileRelationship = {
  sourceId: string
  targetId: string
  score: number
  reasons: string[]
}

export type SearchMatch = {
  file: FileNode
  score: number
  confidence: number
  reasons: string[]
}

export type AssistantAnswer = {
  eyebrow: string
  title: string
  summary: string
  bullets: string[]
  fileIds: string[]
  followUp?: string
}

export type GalaxyPoint = {
  x: number
  y: number
  size: number
  group: string
}

export type GalaxyGroup = {
  id: string
  label: string
  x: number
  y: number
  color: string
  fileIds: string[]
}
