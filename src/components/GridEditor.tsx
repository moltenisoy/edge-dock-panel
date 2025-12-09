import { useState, useRef, useEffect } from 'react'
import { QuickLaunchTile, TileSize, GridPosition } from '@/types'
import { Button } from './ui/button'
import { Card } from './ui/card'
import { Input } from './ui/input'
import { Label } from './ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select'
import { ScrollArea } from './ui/scroll-area'
import * as PhosphorIcons from '@phosphor-icons/react'
import { cn } from '@/lib/utils'
import { toast } from 'sonner'

interface GridEditorProps {
  tiles: QuickLaunchTile[]
  onTilesChange: (tiles: QuickLaunchTile[]) => void
  gridSize: { rows: number; cols: number }
}

const TILE_SIZES: Record<TileSize, { width: number; height: number; label: string }> = {
  small: { width: 1, height: 1, label: 'Small (1×1)' },
  medium: { width: 2, height: 2, label: 'Medium (2×2)' },
  wide: { width: 2, height: 1, label: 'Wide (2×1)' },
  tall: { width: 1, height: 2, label: 'Tall (1×2)' },
  large: { width: 3, height: 2, label: 'Large (3×2)' }
}

const COLORS = [
  { name: 'Blue', value: 'oklch(0.50 0.20 250)' },
  { name: 'Purple', value: 'oklch(0.52 0.22 290)' },
  { name: 'Cyan', value: 'oklch(0.55 0.18 210)' },
  { name: 'Green', value: 'oklch(0.58 0.20 150)' },
  { name: 'Orange', value: 'oklch(0.62 0.22 50)' },
  { name: 'Red', value: 'oklch(0.55 0.25 25)' },
  { name: 'Pink', value: 'oklch(0.58 0.25 340)' },
  { name: 'Yellow', value: 'oklch(0.68 0.20 90)' }
]

const COMMON_ICONS = [
  'Folder', 'File', 'Image', 'Music', 'Video', 'Code', 'Browser',
  'Gear', 'Lightning', 'Star', 'Heart', 'Bell', 'Calendar', 'Clock',
  'Mail', 'Phone', 'Camera', 'Download', 'Upload', 'Cloud',
  'Lock', 'Unlock', 'Eye', 'EyeSlash', 'Trash', 'Archive',
  'House', 'Buildings', 'Car', 'Airplane', 'Rocket', 'GameController'
]

export function GridEditor({ tiles, onTilesChange, gridSize }: GridEditorProps) {
  const [dragStart, setDragStart] = useState<{ row: number; col: number } | null>(null)
  const [dragEnd, setDragEnd] = useState<{ row: number; col: number } | null>(null)
  const [selectedTile, setSelectedTile] = useState<QuickLaunchTile | null>(null)
  const [isCreatingTile, setIsCreatingTile] = useState(false)
  const [editingTile, setEditingTile] = useState<QuickLaunchTile | null>(null)
  const [draggingTile, setDraggingTile] = useState<QuickLaunchTile | null>(null)
  const [resizingTile, setResizingTile] = useState<{ tile: QuickLaunchTile; edge: string } | null>(null)
  const gridRef = useRef<HTMLDivElement>(null)

  const getTileAt = (row: number, col: number): QuickLaunchTile | null => {
    return tiles.find(tile => {
      if (!tile.gridPosition) return false
      const { row: tRow, col: tCol, width, height } = tile.gridPosition
      return row >= tRow && row < tRow + height && col >= tCol && col < tCol + width
    }) || null
  }

  const isCellOccupied = (row: number, col: number, excludeTileId?: string): boolean => {
    const tile = getTileAt(row, col)
    return tile !== null && tile.id !== excludeTileId
  }

  const canPlaceTile = (row: number, col: number, width: number, height: number, excludeTileId?: string): boolean => {
    if (row < 0 || col < 0 || row + height > gridSize.rows || col + width > gridSize.cols) {
      return false
    }
    for (let r = row; r < row + height; r++) {
      for (let c = col; c < col + width; c++) {
        if (isCellOccupied(r, c, excludeTileId)) {
          return false
        }
      }
    }
    return true
  }

  const handleMouseDown = (row: number, col: number, e: React.MouseEvent) => {
    const tile = getTileAt(row, col)
    
    if (tile) {
      const rect = (e.target as HTMLElement).getBoundingClientRect()
      const x = e.clientX - rect.left
      const y = e.clientY - rect.top
      const edgeThreshold = 8
      
      let edge = ''
      if (x < edgeThreshold) edge += 'w'
      else if (x > rect.width - edgeThreshold) edge += 'e'
      if (y < edgeThreshold) edge += 'n'
      else if (y > rect.height - edgeThreshold) edge += 's'
      
      if (edge) {
        setResizingTile({ tile, edge })
        e.preventDefault()
        return
      }
      
      setDraggingTile(tile)
      setSelectedTile(tile)
    } else {
      setDragStart({ row, col })
      setDragEnd({ row, col })
      setIsCreatingTile(true)
    }
  }

  const handleMouseMove = (row: number, col: number) => {
    if (isCreatingTile && dragStart) {
      setDragEnd({ row, col })
    } else if (draggingTile) {
      const oldPos = draggingTile.gridPosition!
      const rowOffset = row - oldPos.row
      const colOffset = col - oldPos.col
      
      if (canPlaceTile(row, col, oldPos.width, oldPos.height, draggingTile.id)) {
        const updatedTiles = tiles.map(t =>
          t.id === draggingTile.id
            ? { ...t, gridPosition: { ...oldPos, row, col } }
            : t
        )
        onTilesChange(updatedTiles)
        setDraggingTile({ ...draggingTile, gridPosition: { ...oldPos, row, col } })
      }
    } else if (resizingTile) {
      const { tile, edge } = resizingTile
      const oldPos = tile.gridPosition!
      let newPos = { ...oldPos }
      
      if (edge.includes('e')) {
        const newWidth = col - oldPos.col + 1
        if (newWidth > 0 && canPlaceTile(oldPos.row, oldPos.col, newWidth, oldPos.height, tile.id)) {
          newPos.width = newWidth
        }
      }
      if (edge.includes('s')) {
        const newHeight = row - oldPos.row + 1
        if (newHeight > 0 && canPlaceTile(oldPos.row, oldPos.col, oldPos.width, newHeight, tile.id)) {
          newPos.height = newHeight
        }
      }
      if (edge.includes('w')) {
        const newWidth = oldPos.width + (oldPos.col - col)
        const newCol = col
        if (newWidth > 0 && canPlaceTile(newCol, newCol, newWidth, oldPos.height, tile.id)) {
          newPos.width = newWidth
          newPos.col = newCol
        }
      }
      if (edge.includes('n')) {
        const newHeight = oldPos.height + (oldPos.row - row)
        const newRow = row
        if (newHeight > 0 && canPlaceTile(newRow, oldPos.col, oldPos.width, newHeight, tile.id)) {
          newPos.height = newHeight
          newPos.row = newRow
        }
      }
      
      const updatedTiles = tiles.map(t =>
        t.id === tile.id ? { ...t, gridPosition: newPos } : t
      )
      onTilesChange(updatedTiles)
    }
  }

  const handleMouseUp = () => {
    if (isCreatingTile && dragStart && dragEnd) {
      const minRow = Math.min(dragStart.row, dragEnd.row)
      const maxRow = Math.max(dragStart.row, dragEnd.row)
      const minCol = Math.min(dragStart.col, dragEnd.col)
      const maxCol = Math.max(dragStart.col, dragEnd.col)
      
      const width = maxCol - minCol + 1
      const height = maxRow - minRow + 1
      
      if (canPlaceTile(minRow, minCol, width, height)) {
        const newTile: QuickLaunchTile = {
          id: `tile-${Date.now()}`,
          title: 'New Tile',
          actionType: 'custom-script',
          icon: 'Lightning',
          color: COLORS[0].value,
          order: tiles.length,
          createdAt: Date.now(),
          size: 'small',
          gridPosition: { row: minRow, col: minCol, width, height }
        }
        onTilesChange([...tiles, newTile])
        setEditingTile(newTile)
        toast.success('Tile created')
      }
    }
    
    setDragStart(null)
    setDragEnd(null)
    setIsCreatingTile(false)
    setDraggingTile(null)
    setResizingTile(null)
  }

  const handleDeleteTile = (tileId: string) => {
    onTilesChange(tiles.filter(t => t.id !== tileId))
    setSelectedTile(null)
    setEditingTile(null)
    toast.success('Tile deleted')
  }

  const handleConvertToFolder = (tile: QuickLaunchTile) => {
    const updatedTiles = tiles.map(t =>
      t.id === tile.id
        ? { ...t, actionType: 'folder' as const, isFolder: true, folderContents: [], icon: 'Folder' }
        : t
    )
    onTilesChange(updatedTiles)
    setEditingTile(updatedTiles.find(t => t.id === tile.id) || null)
    toast.success('Converted to folder')
  }

  const handleAddToFolder = (folderId: string, tileId: string) => {
    const folder = tiles.find(t => t.id === folderId)
    const tileToAdd = tiles.find(t => t.id === tileId)
    
    if (!folder || !tileToAdd || !folder.isFolder) return
    
    const updatedTiles = tiles.map(t => {
      if (t.id === folderId) {
        return {
          ...t,
          folderContents: [...(t.folderContents || []), tileToAdd]
        }
      }
      return t
    }).filter(t => t.id !== tileId)
    
    onTilesChange(updatedTiles)
    toast.success(`Added to ${folder.title}`)
  }

  const handleRemoveFromFolder = (folderId: string, tileId: string) => {
    const folder = tiles.find(t => t.id === folderId)
    if (!folder || !folder.isFolder) return
    
    const tileToRemove = folder.folderContents?.find(t => t.id === tileId)
    if (!tileToRemove) return
    
    const updatedTiles = tiles.map(t => {
      if (t.id === folderId) {
        return {
          ...t,
          folderContents: (t.folderContents || []).filter(ft => ft.id !== tileId)
        }
      }
      return t
    })
    
    const restoredTile = {
      ...tileToRemove,
      gridPosition: { row: 0, col: 0, width: 1, height: 1 }
    }
    
    onTilesChange([...updatedTiles, restoredTile])
    toast.success('Removed from folder')
  }

  const handleUpdateTile = (updates: Partial<QuickLaunchTile>) => {
    if (!editingTile) return
    const updatedTiles = tiles.map(t =>
      t.id === editingTile.id ? { ...t, ...updates } : t
    )
    onTilesChange(updatedTiles)
    setEditingTile({ ...editingTile, ...updates })
  }

  const getPreviewRect = () => {
    if (!dragStart || !dragEnd) return null
    const minRow = Math.min(dragStart.row, dragEnd.row)
    const maxRow = Math.max(dragStart.row, dragEnd.row)
    const minCol = Math.min(dragStart.col, dragEnd.col)
    const maxCol = Math.max(dragStart.col, dragEnd.col)
    return { row: minRow, col: minCol, width: maxCol - minCol + 1, height: maxRow - minRow + 1 }
  }

  const previewRect = getPreviewRect()

  const IconComponent = editingTile && (PhosphorIcons as any)[editingTile.icon]
    ? (PhosphorIcons as any)[editingTile.icon]
    : PhosphorIcons.Lightning

  return (
    <div className="flex gap-4 h-full">
      <div className="flex-1 flex flex-col">
        <div className="mb-4">
          <h3 className="text-lg font-semibold mb-1">Visual Grid Editor</h3>
          <p className="text-sm text-muted-foreground">
            Drag to create new tiles, click to select, drag edges to resize
          </p>
        </div>
        
        <div className="flex-1 overflow-auto">
          <div
            ref={gridRef}
            className="inline-grid gap-1 p-4 bg-muted/20 rounded-lg border-2 border-dashed border-border select-none"
            style={{
              gridTemplateColumns: `repeat(${gridSize.cols}, 80px)`,
              gridTemplateRows: `repeat(${gridSize.rows}, 80px)`
            }}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
          >
            {Array.from({ length: gridSize.rows * gridSize.cols }).map((_, idx) => {
              const row = Math.floor(idx / gridSize.cols)
              const col = idx % gridSize.cols
              const tile = getTileAt(row, col)
              const isPreview = previewRect && row >= previewRect.row && row < previewRect.row + previewRect.height &&
                               col >= previewRect.col && col < previewRect.col + previewRect.width

              if (tile && tile.gridPosition && tile.gridPosition.row === row && tile.gridPosition.col === col) {
                return (
                  <button
                    key={idx}
                    className={cn(
                      "relative rounded-lg transition-all cursor-move hover:scale-105 hover:z-10",
                      "border-2 flex flex-col items-center justify-center gap-1",
                      selectedTile?.id === tile.id ? "border-accent ring-2 ring-accent/50" : "border-transparent"
                    )}
                    style={{
                      gridRow: `${tile.gridPosition.row + 1} / span ${tile.gridPosition.height}`,
                      gridColumn: `${tile.gridPosition.col + 1} / span ${tile.gridPosition.width}`,
                      backgroundColor: tile.color
                    }}
                    onMouseDown={(e) => handleMouseDown(row, col, e)}
                    onClick={() => setSelectedTile(tile)}
                  >
                    {(() => {
                      const TileIcon = (PhosphorIcons as any)[tile.icon] || PhosphorIcons.Lightning
                      return <TileIcon size={32} weight="duotone" className="text-white" />
                    })()}
                    <span className="text-xs font-medium text-white truncate px-2 max-w-full">
                      {tile.title}
                    </span>
                    {tile.isFolder && tile.folderContents && tile.folderContents.length > 0 && (
                      <div className="absolute bottom-1 right-1 text-xs bg-black/40 backdrop-blur-sm px-1.5 py-0.5 rounded-full text-white font-medium">
                        {tile.folderContents.length}
                      </div>
                    )}
                    <div className="absolute inset-0 pointer-events-none">
                      <div className="absolute top-0 left-0 right-0 h-2 cursor-n-resize pointer-events-auto" />
                      <div className="absolute bottom-0 left-0 right-0 h-2 cursor-s-resize pointer-events-auto" />
                      <div className="absolute top-0 bottom-0 left-0 w-2 cursor-w-resize pointer-events-auto" />
                      <div className="absolute top-0 bottom-0 right-0 w-2 cursor-e-resize pointer-events-auto" />
                    </div>
                    {selectedTile && selectedTile.id !== tile.id && !selectedTile.isFolder && tile.isFolder && (
                      <div
                        className="absolute inset-0 bg-accent/20 border-2 border-accent opacity-0 hover:opacity-100 transition-opacity cursor-pointer flex items-center justify-center"
                        onClick={(e) => {
                          e.stopPropagation()
                          handleAddToFolder(tile.id, selectedTile.id)
                        }}
                      >
                        <div className="bg-accent text-accent-foreground px-2 py-1 rounded text-xs font-medium">
                          Add to folder
                        </div>
                      </div>
                    )}
                  </button>
                )
              }

              if (isPreview && (!tile || tile.gridPosition?.row !== row || tile.gridPosition?.col !== col)) {
                return (
                  <div
                    key={idx}
                    className="bg-accent/30 border-2 border-accent rounded-lg pointer-events-none"
                    style={{
                      gridRow: previewRect.row === row ? `${row + 1} / span ${previewRect.height}` : undefined,
                      gridColumn: previewRect.col === col ? `${col + 1} / span ${previewRect.width}` : undefined,
                      display: previewRect.row === row && previewRect.col === col ? 'block' : 'none'
                    }}
                  />
                )
              }

              if (tile) return null

              return (
                <div
                  key={idx}
                  className="bg-background/50 border border-border/50 rounded-lg hover:bg-accent/10 transition-colors"
                  onMouseDown={(e) => handleMouseDown(row, col, e)}
                  onMouseMove={() => handleMouseMove(row, col)}
                />
              )
            })}
          </div>
        </div>
      </div>

      <Card className="w-80 p-4">
        <ScrollArea className="h-full">
          {selectedTile ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold">Tile Properties</h3>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setEditingTile(selectedTile)}
                >
                  <PhosphorIcons.PencilSimple size={16} />
                </Button>
              </div>

              {editingTile?.id === selectedTile.id ? (
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label>Title</Label>
                    <Input
                      value={editingTile.title}
                      onChange={(e) => handleUpdateTile({ title: e.target.value })}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Icon</Label>
                    <Select
                      value={editingTile.icon}
                      onValueChange={(value) => handleUpdateTile({ icon: value })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {COMMON_ICONS.map(icon => (
                          <SelectItem key={icon} value={icon}>
                            <div className="flex items-center gap-2">
                              {(() => {
                                const Icon = (PhosphorIcons as any)[icon]
                                return Icon ? <Icon size={18} /> : null
                              })()}
                              {icon}
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label>Color</Label>
                    <div className="grid grid-cols-4 gap-2">
                      {COLORS.map((color) => (
                        <button
                          key={color.name}
                          className={cn(
                            "w-full h-10 rounded-md border-2 transition-all",
                            editingTile.color === color.value
                              ? "border-accent ring-2 ring-accent/50"
                              : "border-transparent"
                          )}
                          style={{ backgroundColor: color.value }}
                          onClick={() => handleUpdateTile({ color: color.value })}
                          title={color.name}
                        />
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>Position</Label>
                    <div className="text-sm text-muted-foreground">
                      Row {(selectedTile.gridPosition?.row || 0) + 1}, 
                      Col {(selectedTile.gridPosition?.col || 0) + 1}
                      <br />
                      Size: {selectedTile.gridPosition?.width}×{selectedTile.gridPosition?.height}
                    </div>
                  </div>
                  
                  {selectedTile.isFolder && selectedTile.folderContents && selectedTile.folderContents.length > 0 && (
                    <div className="space-y-2">
                      <Label>Folder Contents ({selectedTile.folderContents.length})</Label>
                      <div className="space-y-1 max-h-32 overflow-auto">
                        {selectedTile.folderContents.map((item) => {
                          const ItemIcon = (PhosphorIcons as any)[item.icon] || PhosphorIcons.Lightning
                          return (
                            <div key={item.id} className="flex items-center gap-2 p-2 rounded-md bg-muted/50 text-xs">
                              <div className="w-6 h-6 rounded flex items-center justify-center" style={{ backgroundColor: item.color }}>
                                <ItemIcon size={14} className="text-white" />
                              </div>
                              <span className="flex-1 truncate">{item.title}</span>
                              <button
                                className="text-destructive hover:text-destructive/80"
                                onClick={() => handleRemoveFromFolder(selectedTile.id, item.id)}
                              >
                                <PhosphorIcons.X size={14} />
                              </button>
                            </div>
                          )
                        })}
                      </div>
                    </div>
                  )}

                  <div className="flex gap-2">
                    {!selectedTile.isFolder && (
                      <Button
                        variant="outline"
                        size="sm"
                        className="flex-1"
                        onClick={() => handleConvertToFolder(selectedTile)}
                      >
                        <PhosphorIcons.Folder size={16} className="mr-1" />
                        Make Folder
                      </Button>
                    )}
                    <Button
                      variant="destructive"
                      size="sm"
                      className="flex-1"
                      onClick={() => handleDeleteTile(selectedTile.id)}
                    >
                      <PhosphorIcons.Trash size={16} className="mr-1" />
                      Delete
                    </Button>
                  </div>

                  <Button
                    className="w-full"
                    onClick={() => setEditingTile(null)}
                  >
                    <PhosphorIcons.Check size={18} className="mr-2" />
                    Done Editing
                  </Button>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="flex items-center gap-3 p-3 rounded-lg border" style={{ backgroundColor: selectedTile.color }}>
                    {(() => {
                      const Icon = (PhosphorIcons as any)[selectedTile.icon] || PhosphorIcons.Lightning
                      return <Icon size={32} weight="duotone" className="text-white" />
                    })()}
                    <div className="flex-1">
                      <p className="font-medium text-white">{selectedTile.title}</p>
                      <p className="text-xs text-white/80">
                        {selectedTile.gridPosition?.width}×{selectedTile.gridPosition?.height}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Type:</span>
                      <span className="font-medium">
                        {selectedTile.isFolder ? 'Folder' : selectedTile.actionType}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Position:</span>
                      <span className="font-medium">
                        ({(selectedTile.gridPosition?.row || 0) + 1}, {(selectedTile.gridPosition?.col || 0) + 1})
                      </span>
                    </div>
                  </div>

                  <Button
                    variant="outline"
                    className="w-full"
                    onClick={() => setEditingTile(selectedTile)}
                  >
                    <PhosphorIcons.PencilSimple size={18} className="mr-2" />
                    Edit Tile
                  </Button>
                </div>
              )}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-full text-center text-muted-foreground py-8">
              <PhosphorIcons.CursorClick size={48} weight="duotone" className="mb-4 opacity-50" />
              <p className="text-sm">
                Drag on the grid to create a new tile, or click an existing tile to edit it
              </p>
            </div>
          )}
        </ScrollArea>
      </Card>
    </div>
  )
}
