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
  type: 'photo_added' | 'bookmark_added' | 'note_created' | 'note_updated' | 'tile_clicked'
  description: string
  timestamp: number
}

export type TileSize = '1x1' | '2x1' | '1x2' | '2x2' | '4x2'
export type AnimationType = 'none' | 'flip' | 'slideshow' | 'carousel' | 'pulse' | 'cube'
