export interface Photo {
  id: string
  dataUrl: string
  name: string
  size: number
  uploadedAt: number
}

export interface Bookmark {
  id: string
  title: string
  url: string
  faviconUrl?: string
  addedAt: number
}

export interface Note {
  id: string
  title: string
  content: string
  createdAt: number
  updatedAt: number
}

export interface Activity {
  id: string
  type: 'photo_added' | 'bookmark_added' | 'note_created' | 'note_updated' | 'tile_clicked' | 'file_accessed' | 'website_visited'
  description: string
  timestamp: number
}

export interface RecentFile {
  id: string
  name: string
  path: string
  extension: string
  size: number
  lastAccessed: number
  type: 'document' | 'image' | 'video' | 'audio' | 'code' | 'other'
}

export interface BrowserHistory {
  id: string
  title: string
  url: string
  favicon: string
  visitCount: number
  lastVisit: number
}

export interface GalleryImage {
  id: string
  name: string
  path: string
  thumbnail: string
  size: number
  dateModified: number
}

export interface DocumentContent {
  id: string
  name: string
  path: string
  content: string
  type: 'txt' | 'pdf' | 'docx'
  lastModified: number
}

export interface FolderItem {
  id: string
  name: string
  path: string
  type: 'file' | 'folder'
  thumbnail?: string
  size?: number
  dateModified: number
}

export type TileSize = 'small' | 'medium' | 'large' | 'wide' | 'tall'
export type AnimationType = 'none' | 'flip' | 'slideshow' | 'carousel' | 'pulse' | 'cube'

export type ActionType = 
  | 'open-file'
  | 'volume-down'
  | 'volume-up'
  | 'airplane-mode'
  | 'disable-animations'
  | 'custom-script'
  | 'open-folder'
  | 'mute-toggle'
  | 'wifi-toggle'
  | 'bluetooth-toggle'
  | 'brightness-up'
  | 'brightness-down'
  | 'night-light'
  | 'screenshot'
  | 'lock-screen'
  | 'folder'

export type DockPosition = 'left' | 'right' | 'top' | 'bottom'

export interface GridPosition {
  row: number
  col: number
  width: number
  height: number
}

export interface QuickLaunchTile {
  id: string
  title: string
  actionType: ActionType
  icon: string
  color: string
  order: number
  customScript?: string
  filePath?: string
  createdAt: number
  size?: TileSize
  gridPosition?: GridPosition
  isFolder?: boolean
  folderContents?: QuickLaunchTile[]
  animation?: AnimationType
}

export interface SidebarSettings {
  width: number
  backgroundColor: string
  acrylicOpacity: number
  backgroundImage?: string
  gridColumns: number
  gridRows: number
  tileSize: number
  animationSpeed: number
  dockPosition: DockPosition
  autoHide: boolean
  showLabels: boolean
}
