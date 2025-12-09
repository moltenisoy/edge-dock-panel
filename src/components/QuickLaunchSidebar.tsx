import { QuickLaunchTile as TileType, SidebarSettings } from '@/types'
import { QuickLaunchTile } from './QuickLaunchTile'
import { FolderPanel } from './FolderPanel'
import { Button } from './ui/button'
import { ScrollArea } from './ui/scroll-area'
import { motion, AnimatePresence } from 'framer-motion'
import * as PhosphorIcons from '@phosphor-icons/react'
import { cn } from '@/lib/utils'
import { Reorder } from 'framer-motion'
import { useState } from 'react'

interface QuickLaunchSidebarProps {
  tiles: TileType[]
  settings: SidebarSettings
  isOpen: boolean
  onToggle: () => void
  onExecute: (tile: TileType) => void
  onReorder: (tiles: TileType[]) => void
  onAddTile: () => void
  onDeleteTile: (id: string) => void
  onOpenSettings: () => void
  isPreview?: boolean
  scale?: number
}

export function QuickLaunchSidebar({
  tiles,
  settings,
  isOpen,
  onToggle,
  onExecute,
  onReorder,
  onAddTile,
  onDeleteTile,
  onOpenSettings,
  isPreview = false,
  scale = 1
}: QuickLaunchSidebarProps) {
  const [openFolder, setOpenFolder] = useState<TileType | null>(null)
  const position = settings.dockPosition
  const isVertical = position === 'left' || position === 'right'
  
  const getTransform = () => {
    if (isPreview) return 'translate(0, 0)'
    if (!isOpen) {
      switch (position) {
        case 'left': return `translateX(-${settings.width}px)`
        case 'right': return `translateX(${settings.width}px)`
        case 'top': return `translateY(-100%)`
        case 'bottom': return `translateY(100%)`
      }
    }
    return 'translate(0, 0)'
  }

  const getPosition = () => {
    if (isPreview) return {}
    switch (position) {
      case 'left': return { left: 0, top: 0, bottom: 0 }
      case 'right': return { right: 0, top: 0, bottom: 0 }
      case 'top': return { top: 0, left: 0, right: 0 }
      case 'bottom': return { bottom: 0, left: 0, right: 0 }
    }
  }

  const tileGap = Math.max(8 * scale, 4)
  const padding = Math.max(16 * scale, 8)
  const headerHeight = isPreview ? 0 : 60

  return (
    <motion.div
      className={cn(
        "sidebar-transition acrylic-blur shadow-2xl",
        !isPreview && "fixed z-50",
        isPreview && "relative overflow-hidden rounded-lg border-2 border-border"
      )}
      style={{
        width: isVertical ? settings.width * scale : '100%',
        height: !isVertical && !isPreview ? 'auto' : '100%',
        maxHeight: !isVertical && !isPreview ? '300px' : undefined,
        backgroundColor: `${settings.backgroundColor}${Math.round(settings.acrylicOpacity * 255).toString(16).padStart(2, '0')}`,
        backgroundImage: settings.backgroundImage ? `url(${settings.backgroundImage})` : undefined,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        transform: getTransform(),
        ...getPosition()
      }}
    >
      {!isPreview && (
        <div 
          className="flex items-center justify-between px-4 border-b border-white/10"
          style={{ height: headerHeight }}
        >
          <h2 className="text-lg font-bold text-white drop-shadow">QuickLaunch</h2>
          <div className="flex gap-2">
            <Button
              size="sm"
              variant="ghost"
              onClick={onOpenSettings}
              className="text-white hover:bg-white/20"
            >
              <PhosphorIcons.Gear size={20} weight="duotone" />
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={onToggle}
              className="text-white hover:bg-white/20"
            >
              <PhosphorIcons.X size={20} weight="bold" />
            </Button>
          </div>
        </div>
      )}

      <ScrollArea className="h-full" style={{ height: isPreview ? '100%' : `calc(100% - ${headerHeight}px)` }}>
        <div style={{ padding }}>
          <Reorder.Group
            axis={isVertical ? 'y' : 'x'}
            values={tiles}
            onReorder={onReorder}
            className="grid gap-3"
            style={{
              gridTemplateColumns: `repeat(${settings.gridColumns}, 1fr)`,
              gap: tileGap
            }}
          >
            <AnimatePresence>
              {tiles.map((tile) => (
                <Reorder.Item
                  key={tile.id}
                  value={tile}
                  drag={!isPreview}
                  dragConstraints={{ top: 0, bottom: 0, left: 0, right: 0 }}
                  className="cursor-grab active:cursor-grabbing"
                >
                  <QuickLaunchTile
                    tile={tile}
                    onExecute={onExecute}
                    onDelete={!isPreview ? onDeleteTile : undefined}
                    onOpenFolder={(folder) => setOpenFolder(folder)}
                    showLabels={settings.showLabels}
                    size={settings.tileSize * scale}
                  />
                </Reorder.Item>
              ))}
            </AnimatePresence>
          </Reorder.Group>

          {tiles.length === 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-col items-center justify-center text-center py-12 text-white/60"
            >
              <PhosphorIcons.Lightning size={48} weight="duotone" className="mb-4 opacity-50" />
              <p className="text-sm font-medium mb-2">No tiles yet</p>
              <p className="text-xs">Add your first quick launch tile</p>
            </motion.div>
          )}

          {!isPreview && tiles.length < 20 && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="mt-4"
            >
              <Button
                onClick={onAddTile}
                variant="secondary"
                className="w-full bg-white/10 hover:bg-white/20 text-white border-white/20"
                size="lg"
              >
                <PhosphorIcons.Plus size={20} weight="bold" className="mr-2" />
                Add Tile
              </Button>
            </motion.div>
          )}
        </div>
      </ScrollArea>
      
      {openFolder && (
        <FolderPanel
          folder={openFolder}
          isOpen={true}
          onClose={() => setOpenFolder(null)}
          onExecute={onExecute}
          position={position}
        />
      )}
    </motion.div>
  )
}
