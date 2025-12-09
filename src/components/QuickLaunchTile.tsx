import { QuickLaunchTile as TileType } from '@/types'
import { motion } from 'framer-motion'
import * as PhosphorIcons from '@phosphor-icons/react'
import { cn } from '@/lib/utils'
import { useState } from 'react'

interface QuickLaunchTileProps {
  tile: TileType
  onExecute: (tile: TileType) => void
  onDelete?: (id: string) => void
  onOpenFolder?: (tile: TileType) => void
  isDragging?: boolean
  showLabels?: boolean
  size?: number
}

export function QuickLaunchTile({ 
  tile, 
  onExecute, 
  onDelete,
  onOpenFolder,
  isDragging = false,
  showLabels = true,
  size = 100
}: QuickLaunchTileProps) {
  const [isExecuting, setIsExecuting] = useState(false)
  
  const IconComponent = (PhosphorIcons as any)[tile.icon] || PhosphorIcons.Lightning

  const handleClick = async () => {
    if (isDragging) return
    
    if (tile.isFolder && onOpenFolder) {
      onOpenFolder(tile)
      return
    }
    
    setIsExecuting(true)
    await onExecute(tile)
    
    setTimeout(() => {
      setIsExecuting(false)
    }, 400)
  }

  return (
    <motion.div
      layout
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      exit={{ scale: 0, opacity: 0 }}
      whileHover={{ scale: 1.05, y: -4 }}
      whileTap={{ scale: 0.95 }}
      className={cn(
        "relative rounded-lg overflow-hidden cursor-pointer tile-interactive group",
        isExecuting && "tile-success-anim",
        isDragging && "opacity-50"
      )}
      style={{
        width: size,
        height: size,
        backgroundColor: tile.color,
      }}
      onClick={handleClick}
    >
      <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent" />
      
      <div className="relative h-full flex flex-col items-center justify-center gap-2 p-2 text-white">
        <IconComponent 
          size={size * 0.35} 
          weight="duotone"
          className="drop-shadow-lg"
        />
        
        {showLabels && (
          <div className="text-xs font-medium text-center leading-tight drop-shadow">
            {tile.title}
          </div>
        )}
        
        {tile.isFolder && tile.folderContents && (
          <div className="absolute bottom-1 right-1 text-xs bg-black/30 backdrop-blur-sm px-1.5 py-0.5 rounded-full">
            {tile.folderContents.length}
          </div>
        )}
      </div>

      {onDelete && (
        <motion.button
          initial={{ opacity: 0, scale: 0.8 }}
          whileHover={{ opacity: 1, scale: 1 }}
          className="absolute top-1 right-1 w-6 h-6 rounded-full bg-destructive/90 backdrop-blur-sm flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
          onClick={(e) => {
            e.stopPropagation()
            onDelete(tile.id)
          }}
        >
          <PhosphorIcons.X size={14} weight="bold" className="text-white" />
        </motion.button>
      )}

      {isExecuting && (
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="absolute inset-0 bg-white/20 flex items-center justify-center"
        >
          <PhosphorIcons.CheckCircle size={size * 0.4} weight="fill" className="text-white drop-shadow-lg" />
        </motion.div>
      )}
    </motion.div>
  )
}
