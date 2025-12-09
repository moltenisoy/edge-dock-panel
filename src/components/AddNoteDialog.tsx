import { useState, useEffect } from 'react'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Note } from '@/types'
import { useActivity } from '@/hooks/use-activity'
import { toast } from 'sonner'

interface AddNoteDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onNoteSaved: (note: Note) => void
  editNote?: Note
}

export function AddNoteDialog({ open, onOpenChange, onNoteSaved, editNote }: AddNoteDialogProps) {
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const { logActivity } = useActivity()

  useEffect(() => {
    if (editNote) {
      setTitle(editNote.title)
      setContent(editNote.content)
    } else {
      setTitle('')
      setContent('')
    }
  }, [editNote, open])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!title.trim()) {
      toast.error('Please enter a title')
      return
    }

    setSubmitting(true)

    try {
      const now = Date.now()
      const note: Note = editNote ? {
        ...editNote,
        title: title.trim(),
        content: content.trim(),
        updatedAt: now
      } : {
        id: `note-${now}-${Math.random().toString(36).substr(2, 9)}`,
        title: title.trim(),
        content: content.trim(),
        createdAt: now,
        updatedAt: now
      }

      onNoteSaved(note)
      
      await logActivity(
        editNote ? 'note_updated' : 'note_created',
        editNote ? `Updated note: ${title}` : `Created note: ${title}`
      )
      
      toast.success(editNote ? 'Note updated successfully' : 'Note created successfully')
      setTitle('')
      setContent('')
      onOpenChange(false)
    } catch (error) {
      toast.error('Failed to save note')
      console.error(error)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>{editNote ? 'Edit Note' : 'Create Note'}</DialogTitle>
          <DialogDescription>
            {editNote ? 'Update your note' : 'Create a new note for your dashboard'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="title">Title</Label>
            <Input
              id="title"
              placeholder="Note title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              disabled={submitting}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="content">Content</Label>
            <Textarea
              id="content"
              placeholder="Write your note here..."
              value={content}
              onChange={(e) => setContent(e.target.value)}
              disabled={submitting}
              rows={8}
              className="resize-none"
            />
          </div>

          <div className="flex gap-2 justify-end">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setTitle('')
                setContent('')
                onOpenChange(false)
              }}
              disabled={submitting}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={submitting}>
              {submitting ? 'Saving...' : editNote ? 'Update Note' : 'Create Note'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
