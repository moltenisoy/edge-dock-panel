import { QuickLaunchTile } from '@/types'
import { Button } from './ui/button'
import { Card } from './ui/card'
import { ScrollArea } from './ui/scroll-area'
import * as PhosphorIcons from '@phosphor-icons/react'
import { cn } from '@/lib/utils'
import { motion, AnimatePresence } from 'framer-motion'

interface FolderPanelProps {
  folder: QuickLaunchTile
  isOpen: boolean
  onClose: () => void
  onExecute: (tile: QuickLaunchTile) => void
  position?: 'left' | 'right' | 'top' | 'bottom'
}

export function FolderPanel({ folder, isOpen, onClose, onExecute, position = 'left' }: FolderPanelProps) {
  const contents = folder.folderContents || []

  const getAnimationProps = () => {
    switch (position) {
      case 'left':
        return {
          initial: { x: -100, opacity: 0 },
          animate: { x: 0, opacity: 1 },
          exit: { x: -100, opacity: 0 }
        }
      case 'right':
        return {
          initial: { x: 100, opacity: 0 },
          animate: { x: 0, opacity: 1 },
          exit: { x: 100, opacity: 0 }
        }
      case 'top':
        return {
          initial: { y: -100, opacity: 0 },
          animate: { y: 0, opacity: 1 },
          exit: { y: -100, opacity: 0 }
        }
      case 'bottom':
        return {
          initial: { y: 100, opacity: 0 },
          animate: { y: 0, opacity: 1 },
          exit: { y: 100, opacity: 0 }
        }
    }
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-background/80 backdrop-blur-sm z-40"
            onClick={onClose}
          />
          <motion.div
            {...getAnimationProps()}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className={cn(
              'fixed z-50 bg-card border-2 border-border rounded-lg shadow-2xl',
              position === 'left' && 'left-4 top-1/2 -translate-y-1/2',
              position === 'right' && 'right-4 top-1/2 -translate-y-1/2',
              position === 'top' && 'top-4 left-1/2 -translate-x-1/2',
              position === 'bottom' && 'bottom-4 left-1/2 -translate-x-1/2'
            )}
            style={{ maxWidth: '400px', maxHeight: '600px', width: '90vw' }}
          >
            <div className="p-4 border-b flex items-center justify-between">
              <div className="flex items-center gap-3">
                {(() => {
                  const Icon = (PhosphorIcons as any)[folder.icon] || PhosphorIcons.Folder
                  return (
                    <div
                      className="w-10 h-10 rounded-lg flex items-center justify-center"
                      style={{ backgroundColor: folder.color }}
                    >
                      <Icon size={24} weight="duotone" className="text-white" />
                    </div>
                  )
                })()}
                <div>
                  <h3 className="font-semibold text-lg">{folder.title}</h3>
                  <p className="text-xs text-muted-foreground">
                    {contents.length} item{contents.length !== 1 ? 's' : ''}
                  </p>
                </div>
              </div>
              <Button variant="ghost" size="sm" onClick={onClose}>
                <PhosphorIcons.X size={18} />
              </Button>
            </div>

            <ScrollArea className="h-[calc(100%-80px)]">
              <div className="p-4">
                {contents.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-12 text-center text-muted-foreground">
                    <PhosphorIcons.FolderOpen size={64} weight="duotone" className="mb-4 opacity-50" />
                    <p className="text-sm">This folder is empty</p>
                    <p className="text-xs mt-1">Drag tiles here in the grid editor</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-3 gap-3">
                    {contents.map((tile) => {
                      const TileIcon = (PhosphorIcons as any)[tile.icon] || PhosphorIcons.Lightning
                      return (
                        <motion.button
                          key={tile.id}
                          whileHover={{ scale: 1.05, y: -2 }}
                          whileTap={{ scale: 0.95 }}
                          className="aspect-square rounded-lg flex flex-col items-center justify-center gap-2 p-3 transition-shadow hover:shadow-lg"
                          style={{ backgroundColor: tile.color }}
                          onClick={() => {
                            onExecute(tile)
                            onClose()
                          }}
                        >
                          <TileIcon size={32} weight="duotone" className="text-white" />
                          <span className="text-xs font-medium text-white text-center line-clamp-2">
                            {tile.title}
                          </span>
                        </motion.button>
                      )
                    })}
                  </div>
                )}
              </div>
            </ScrollArea>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
