import { useState, useEffect } from 'react'
import { useKV } from '@github/spark/hooks'
import { LiveTile } from './components/LiveTile'
import { AddPhotoDialog } from './components/AddPhotoDialog'
import { AddBookmarkDialog } from './components/AddBookmarkDialog'
import { AddNoteDialog } from './components/AddNoteDialog'
import { Button } from './components/ui/button'
import {
  Image as ImageIcon,
  BookmarkSimple,
  Note as NoteIcon,
  ClockClockwise,
  UploadSimple,
  Plus,
  PencilSimple,
  Trash,
  File,
  Globe,
  FolderOpen,
  FileText,
  Folder
} from '@phosphor-icons/react'
import { Photo, Bookmark, Note, Activity, RecentFile, BrowserHistory, GalleryImage, DocumentContent, FolderItem } from './types'
import { useActivity } from './hooks/use-activity'
import { getRelativeTime, formatFileSize } from './lib/activity'
import { 
  generateRecentFiles, 
  generateBrowserHistory, 
  generateGalleryImages, 
  generateDocumentContent,
  generateFolderContents,
  getFileIcon
} from './lib/mock-data'
import { toast } from 'sonner'

function App() {
  const [photos, setPhotos] = useKV<Photo[]>('photos', [])
  const [bookmarks, setBookmarks] = useKV<Bookmark[]>('bookmarks', [])
  const [notes, setNotes] = useKV<Note[]>('notes', [])
  const [activities, setActivities] = useKV<Activity[]>('activities', [])
  
  const [photoDialogOpen, setPhotoDialogOpen] = useState(false)
  const [bookmarkDialogOpen, setBookmarkDialogOpen] = useState(false)
  const [noteDialogOpen, setNoteDialogOpen] = useState(false)
  const [editingNote, setEditingNote] = useState<Note | undefined>()
  
  const [recentFiles, setRecentFiles] = useState<RecentFile[]>([])
  const [browserHistory, setBrowserHistory] = useState<BrowserHistory[]>([])
  const [galleryImages, setGalleryImages] = useState<GalleryImage[]>([])
  const [documents, setDocuments] = useState<DocumentContent[]>([])
  const [folderContents, setFolderContents] = useState<FolderItem[]>([])
  const [currentDocIndex, setCurrentDocIndex] = useState(0)
  
  const { logActivity } = useActivity()

  useEffect(() => {
    setRecentFiles(generateRecentFiles())
    setBrowserHistory(generateBrowserHistory())
    setGalleryImages(generateGalleryImages())
    setDocuments(generateDocumentContent())
    setFolderContents(generateFolderContents())
    
    const interval = setInterval(() => {
      const files = generateRecentFiles()
      setRecentFiles(files.sort(() => Math.random() - 0.5))
    }, 15000)
    
    return () => clearInterval(interval)
  }, [])

  const handlePhotosAdded = (newPhotos: Photo[]) => {
    setPhotos(current => [...(current || []), ...newPhotos])
  }

  const handleBookmarkAdded = (bookmark: Bookmark) => {
    setBookmarks(current => [...(current || []), bookmark])
  }

  const handleNoteSaved = (note: Note) => {
    setNotes(current => {
      const arr = current || []
      const existing = arr.find(n => n.id === note.id)
      if (existing) {
        return arr.map(n => n.id === note.id ? note : n)
      }
      return [...arr, note]
    })
  }

  const handleDeletePhoto = async (photoId: string) => {
    setPhotos(current => (current || []).filter(p => p.id !== photoId))
    await logActivity('tile_clicked', 'Deleted a photo')
    toast.success('Photo deleted')
  }

  const handleDeleteBookmark = async (bookmarkId: string) => {
    setBookmarks(current => (current || []).filter(b => b.id !== bookmarkId))
    await logActivity('tile_clicked', 'Deleted a bookmark')
    toast.success('Bookmark deleted')
  }

  const handleDeleteNote = async (noteId: string) => {
    setNotes(current => (current || []).filter(n => n.id !== noteId))
    await logActivity('tile_clicked', 'Deleted a note')
    toast.success('Note deleted')
  }

  const handleEditNote = (note: Note) => {
    setEditingNote(note)
    setNoteDialogOpen(true)
  }

  const handleOpenBookmark = async (bookmark: Bookmark) => {
    window.open(bookmark.url, '_blank')
    await logActivity('tile_clicked', `Opened bookmark: ${bookmark.title}`)
  }

  const handleFileClick = async (file: RecentFile) => {
    await logActivity('file_accessed', `Opened: ${file.name}`)
    toast.info(`Opening ${file.name}`)
  }

  const handleWebsiteClick = async (site: BrowserHistory) => {
    window.open(site.url, '_blank')
    await logActivity('website_visited', `Visited: ${site.title}`)
  }

  const getActivityIcon = (type: Activity['type']) => {
    switch (type) {
      case 'photo_added': return <ImageIcon size={16} weight="duotone" />
      case 'bookmark_added': return <BookmarkSimple size={16} weight="duotone" />
      case 'note_created': return <NoteIcon size={16} weight="duotone" />
      case 'note_updated': return <PencilSimple size={16} weight="duotone" />
      case 'file_accessed': return <File size={16} weight="duotone" />
      case 'website_visited': return <Globe size={16} weight="duotone" />
      default: return <ClockClockwise size={16} weight="duotone" />
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
        <div className="mb-8 lg:mb-12">
          <h1 className="text-4xl lg:text-5xl font-bold tracking-tight mb-3">
            System Dashboard
          </h1>
          <p className="text-muted-foreground text-lg">
            Live tiles with file system monitoring, browser history, and real-time updates
          </p>
        </div>

        <div className="mb-6 flex flex-wrap gap-3">
          <Button onClick={() => setPhotoDialogOpen(true)}>
            <Plus className="mr-2" size={18} weight="bold" />
            Add Photos
          </Button>
          <Button onClick={() => setBookmarkDialogOpen(true)} variant="secondary">
            <Plus className="mr-2" size={18} weight="bold" />
            Add Bookmark
          </Button>
          <Button onClick={() => {
            setEditingNote(undefined)
            setNoteDialogOpen(true)
          }} variant="secondary">
            <Plus className="mr-2" size={18} weight="bold" />
            Create Note
          </Button>
        </div>

        <div className="flex flex-wrap gap-4 items-start justify-start">
          <LiveTile
            size="2x2"
            backgroundColor="var(--tile-purple)"
            animationType="slideshow"
            interval={4000}
            slideshowContent={recentFiles.slice(0, 6).map(file => (
              <div 
                key={file.id} 
                className="flex flex-col items-center justify-center gap-3 p-6 w-full h-full cursor-pointer"
                onClick={() => handleFileClick(file)}
              >
                <div className="text-6xl">{getFileIcon(file.extension)}</div>
                <div className="text-center">
                  <div className="text-lg font-semibold truncate w-full px-4">{file.name}</div>
                  <div className="text-xs opacity-90 mt-1">{formatFileSize(file.size)}</div>
                  <div className="text-xs opacity-75 mt-1">{getRelativeTime(file.lastAccessed)}</div>
                </div>
              </div>
            ))}
          />

          <LiveTile
            size="2x1"
            backgroundColor="var(--tile-blue)"
            animationType="carousel"
            interval={5000}
            slideshowContent={browserHistory.map(site => (
              <div
                key={site.id}
                className="flex items-center gap-4 px-6 w-full group cursor-pointer"
                onClick={() => handleWebsiteClick(site)}
              >
                <img 
                  src={site.favicon} 
                  alt="" 
                  className="w-10 h-10"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none'
                  }}
                />
                <div className="flex-1 min-w-0">
                  <div className="text-lg font-semibold truncate">{site.title}</div>
                  <div className="text-xs opacity-90 truncate flex items-center gap-2">
                    <span>{new URL(site.url).hostname}</span>
                    <span>•</span>
                    <span>{site.visitCount} visits</span>
                  </div>
                </div>
              </div>
            ))}
          />

          <LiveTile
            size="2x2"
            backgroundColor="var(--tile-green)"
            animationType="slideshow"
            interval={3000}
            slideshowContent={galleryImages.map(img => (
              <div key={img.id} className="relative w-full h-full">
                <img
                  src={img.thumbnail}
                  alt={img.name}
                  className="w-full h-full object-cover"
                />
                <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-4">
                  <div className="text-sm font-semibold">{img.name}</div>
                  <div className="text-xs opacity-90">{formatFileSize(img.size)}</div>
                </div>
              </div>
            ))}
          />

          <LiveTile
            size="1x2"
            backgroundColor="var(--tile-orange)"
            animationType="slideshow"
            interval={8000}
            slideshowContent={documents.map((doc, index) => (
              <div key={doc.id} className="flex flex-col p-4 w-full h-full overflow-hidden">
                <div className="flex items-center gap-2 mb-3">
                  <FileText size={24} weight="duotone" />
                  <div className="text-xs font-bold truncate">{doc.name}</div>
                </div>
                <div className="flex-1 overflow-auto text-xs leading-relaxed opacity-90 whitespace-pre-wrap">
                  {doc.content.slice(0, 300)}...
                </div>
                <div className="text-xs opacity-75 mt-2">{getRelativeTime(doc.lastModified)}</div>
              </div>
            ))}
          />

          <LiveTile
            size="2x2"
            backgroundColor="var(--tile-pink)"
            animationType="none"
            content={(
              <div className="flex flex-col w-full h-full p-6">
                <div className="flex items-center gap-3 mb-4">
                  <FolderOpen size={32} weight="duotone" />
                  <div>
                    <div className="text-xl font-bold">Documents Folder</div>
                    <div className="text-xs opacity-90">{folderContents.length} items</div>
                  </div>
                </div>
                
                <div className="flex-1 overflow-y-auto space-y-2">
                  {folderContents.map(item => (
                    <div key={item.id} className="flex items-center gap-3 text-sm bg-white/10 rounded p-2 cursor-pointer hover:bg-white/20 transition-colors">
                      {item.type === 'folder' ? (
                        <Folder size={24} weight="duotone" />
                      ) : typeof item.thumbnail === 'string' && item.thumbnail.startsWith('http') ? (
                        <img src={item.thumbnail} alt="" className="w-6 h-6 object-cover rounded" />
                      ) : (
                        <div className="text-xl">{item.thumbnail || '📄'}</div>
                      )}
                      <div className="flex-1 min-w-0">
                        <div className="truncate font-medium">{item.name}</div>
                        <div className="text-xs opacity-75">
                          {item.size ? formatFileSize(item.size) : 'Folder'} • {getRelativeTime(item.dateModified)}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          />

          <LiveTile
            size="2x2"
            backgroundColor="var(--tile-cyan)"
            animationType="none"
            content={(
              <div className="flex flex-col w-full h-full p-6">
                <div className="flex items-center gap-3 mb-4">
                  <ClockClockwise size={32} weight="duotone" />
                  <div>
                    <div className="text-xl font-bold">Recent Activity</div>
                    <div className="text-xs opacity-90">{activities?.length || 0} activities</div>
                  </div>
                </div>
                
                <div className="flex-1 overflow-y-auto space-y-2">
                  {(activities?.length || 0) === 0 ? (
                    <div className="text-sm opacity-75 text-center mt-8">
                      No activity yet. Start interacting with tiles!
                    </div>
                  ) : (
                    (activities || []).slice(0, 10).map(activity => (
                      <div key={activity.id} className="flex items-start gap-2 text-sm bg-white/10 rounded p-2">
                        <div className="mt-0.5">{getActivityIcon(activity.type)}</div>
                        <div className="flex-1 min-w-0">
                          <div className="truncate">{activity.description}</div>
                          <div className="text-xs opacity-75">{getRelativeTime(activity.timestamp)}</div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          />

          <LiveTile
            size="2x1"
            backgroundColor="var(--tile-yellow)"
            animationType="pulse"
            content={(
              <div className="flex items-center justify-between w-full px-8">
                <div className="flex flex-col gap-1">
                  <div className="text-2xl font-bold">System Stats</div>
                  <div className="text-sm opacity-90">Real-time monitoring</div>
                </div>
                <div className="flex gap-6">
                  <div className="text-center">
                    <div className="text-3xl font-bold font-mono">{recentFiles.length}</div>
                    <div className="text-xs opacity-80">Files</div>
                  </div>
                  <div className="text-center">
                    <div className="text-3xl font-bold font-mono">{browserHistory.length}</div>
                    <div className="text-xs opacity-80">Sites</div>
                  </div>
                  <div className="text-center">
                    <div className="text-3xl font-bold font-mono">{galleryImages.length}</div>
                    <div className="text-xs opacity-80">Photos</div>
                  </div>
                </div>
              </div>
            )}
          />

          <LiveTile
            size="1x1"
            backgroundColor="var(--tile-red)"
            animationType="pulse"
            content={(
              <div className="flex flex-col items-center gap-2">
                <File size={48} weight="duotone" />
                <div className="text-center">
                  <div className="text-xs font-semibold">Documents</div>
                  <div className="text-2xl font-mono font-bold">{documents.length}</div>
                </div>
              </div>
            )}
          />
        </div>

        <AddPhotoDialog
          open={photoDialogOpen}
          onOpenChange={setPhotoDialogOpen}
          onPhotosAdded={handlePhotosAdded}
        />

        <AddBookmarkDialog
          open={bookmarkDialogOpen}
          onOpenChange={setBookmarkDialogOpen}
          onBookmarkAdded={handleBookmarkAdded}
        />

        <AddNoteDialog
          open={noteDialogOpen}
          onOpenChange={(open) => {
            setNoteDialogOpen(open)
            if (!open) setEditingNote(undefined)
          }}
          onNoteSaved={handleNoteSaved}
          editNote={editingNote}
        />
      </div>
    </div>
  )
}

export default App
