import { useState } from 'react'
import { useKV } from '@github/spark/hooks'
import { LiveTile } from './components/LiveTile'
import { AddPhotoDialog } from './components/AddPhotoDialog'
import { AddBookmarkDialog } from './components/AddBookmarkDialog'
import { AddNoteDialog } from './components/AddNoteDialog'
import { Button } from './components/ui/button'
import { Badge } from './components/ui/badge'
import {
  Image as ImageIcon,
  BookmarkSimple,
  Note as NoteIcon,
  ClockClockwise,
  UploadSimple,
  Plus,
  PencilSimple,
  Trash
} from '@phosphor-icons/react'
import { Photo, Bookmark, Note, Activity } from './types'
import { useActivity } from './hooks/use-activity'
import { getRelativeTime, formatFileSize } from './lib/activity'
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
  
  const { logActivity } = useActivity()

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

  const getActivityIcon = (type: Activity['type']) => {
    switch (type) {
      case 'photo_added': return <ImageIcon size={16} weight="duotone" />
      case 'bookmark_added': return <BookmarkSimple size={16} weight="duotone" />
      case 'note_created': return <NoteIcon size={16} weight="duotone" />
      case 'note_updated': return <PencilSimple size={16} weight="duotone" />
      default: return <ClockClockwise size={16} weight="duotone" />
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
        <div className="mb-8 lg:mb-12">
          <h1 className="text-4xl lg:text-5xl font-bold tracking-tight mb-3">
            My Dashboard
          </h1>
          <p className="text-muted-foreground text-lg">
            Your personal data tiles with photos, bookmarks, notes, and activity tracking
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
            animationType={(photos?.length || 0) > 1 ? 'slideshow' : 'none'}
            interval={5000}
            slideshowContent={(photos?.length || 0) > 0 ? (photos || []).map(photo => (
              <div key={photo.id} className="relative w-full h-full group">
                <img
                  src={photo.dataUrl}
                  alt={photo.name}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={(e) => {
                      e.stopPropagation()
                      handleDeletePhoto(photo.id)
                    }}
                  >
                    <Trash size={16} />
                  </Button>
                </div>
              </div>
            )) : undefined}
            content={(photos?.length || 0) === 0 ? (
              <div className="flex flex-col items-center justify-center gap-3 text-center px-4">
                <ImageIcon size={64} weight="duotone" />
                <div>
                  <div className="text-lg font-semibold mb-1">Photo Gallery</div>
                  <div className="text-sm opacity-90">No photos yet</div>
                </div>
              </div>
            ) : undefined}
            onClick={() => setPhotoDialogOpen(true)}
          />

          <LiveTile
            size="2x1"
            backgroundColor="var(--tile-blue)"
            animationType={(bookmarks?.length || 0) > 1 ? 'carousel' : 'none'}
            interval={4500}
            slideshowContent={(bookmarks?.length || 0) > 0 ? (bookmarks || []).map(bookmark => (
              <div
                key={bookmark.id}
                className="flex items-center gap-4 px-6 w-full group relative cursor-pointer"
                onClick={() => handleOpenBookmark(bookmark)}
              >
                {bookmark.faviconUrl ? (
                  <img src={bookmark.faviconUrl} alt="" className="w-10 h-10" />
                ) : (
                  <BookmarkSimple size={40} weight="duotone" />
                )}
                <div className="flex-1 min-w-0">
                  <div className="text-lg font-semibold truncate">{bookmark.title}</div>
                  <div className="text-xs opacity-90 truncate">{new URL(bookmark.url).hostname}</div>
                </div>
                <Button
                  size="sm"
                  variant="ghost"
                  className="opacity-0 group-hover:opacity-100 absolute right-2"
                  onClick={(e) => {
                    e.stopPropagation()
                    handleDeleteBookmark(bookmark.id)
                  }}
                >
                  <Trash size={16} />
                </Button>
              </div>
            )) : undefined}
            content={(bookmarks?.length || 0) === 0 ? (
              <div className="flex items-center gap-4 px-6">
                <BookmarkSimple size={48} weight="duotone" />
                <div>
                  <div className="text-lg font-semibold">Bookmarks</div>
                  <div className="text-sm opacity-90">No bookmarks yet</div>
                </div>
              </div>
            ) : undefined}
            onClick={() => (bookmarks?.length || 0) === 0 && setBookmarkDialogOpen(true)}
          />

          <LiveTile
            size="1x2"
            backgroundColor="var(--tile-orange)"
            animationType={(notes?.length || 0) > 1 ? 'slideshow' : 'none'}
            interval={6000}
            slideshowContent={(notes?.length || 0) > 0 ? (notes || []).map(note => (
              <div key={note.id} className="flex flex-col items-center gap-3 p-4 w-full h-full relative group">
                <NoteIcon size={48} weight="duotone" />
                <div className="text-center flex-1 overflow-hidden">
                  <div className="text-sm font-bold mb-1 line-clamp-1">{note.title}</div>
                  <div className="text-xs opacity-90 line-clamp-3">{note.content || 'Empty note'}</div>
                </div>
                <div className="text-xs opacity-75">{getRelativeTime(note.updatedAt)}</div>
                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={(e) => {
                      e.stopPropagation()
                      handleEditNote(note)
                    }}
                  >
                    <PencilSimple size={16} />
                  </Button>
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={(e) => {
                      e.stopPropagation()
                      handleDeleteNote(note.id)
                    }}
                  >
                    <Trash size={16} />
                  </Button>
                </div>
              </div>
            )) : undefined}
            content={(notes?.length || 0) === 0 ? (
              <div className="flex flex-col items-center gap-3 text-center px-3">
                <NoteIcon size={56} weight="duotone" />
                <div>
                  <div className="text-sm font-semibold mb-1">Notes</div>
                  <div className="text-xs opacity-90">No notes yet</div>
                </div>
              </div>
            ) : undefined}
            onClick={() => (notes?.length || 0) === 0 && setNoteDialogOpen(true)}
          />

          <LiveTile
            size="2x2"
            backgroundColor="var(--tile-green)"
            animationType="none"
            content={(
              <div className="flex flex-col w-full h-full p-6">
                <div className="flex items-center gap-3 mb-4">
                  <ClockClockwise size={32} weight="duotone" />
                  <div>
                    <div className="text-xl font-bold">Recent Activity</div>
                    <div className="text-xs opacity-90">{activities?.length || 0} activities tracked</div>
                  </div>
                </div>
                
                <div className="flex-1 overflow-y-auto space-y-2">
                  {(activities?.length || 0) === 0 ? (
                    <div className="text-sm opacity-75 text-center mt-8">
                      No activity yet. Start by adding content!
                    </div>
                  ) : (
                    (activities || []).slice(0, 8).map(activity => (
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
            backgroundColor="var(--tile-pink)"
            animationType="pulse"
            content={(
              <div className="flex items-center justify-between w-full px-8">
                <div className="flex flex-col gap-1">
                  <div className="text-2xl font-bold">Storage</div>
                  <div className="text-sm opacity-90">Total uploads</div>
                </div>
                <div className="flex gap-6">
                  <div className="text-center">
                    <div className="text-3xl font-bold font-mono">{photos?.length || 0}</div>
                    <div className="text-xs opacity-80">Photos</div>
                  </div>
                  <div className="text-center">
                    <div className="text-3xl font-bold font-mono">{bookmarks?.length || 0}</div>
                    <div className="text-xs opacity-80">Links</div>
                  </div>
                  <div className="text-center">
                    <div className="text-3xl font-bold font-mono">{notes?.length || 0}</div>
                    <div className="text-xs opacity-80">Notes</div>
                  </div>
                </div>
              </div>
            )}
          />

          <LiveTile
            size="1x1"
            backgroundColor="var(--tile-cyan)"
            animationType="pulse"
            content={(
              <div className="flex flex-col items-center gap-2">
                <UploadSimple size={48} weight="duotone" />
                <div className="text-center">
                  <div className="text-xs font-semibold">Total Size</div>
                  <div className="text-lg font-mono">
                    {formatFileSize((photos || []).reduce((sum, p) => sum + p.size, 0))}
                  </div>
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
