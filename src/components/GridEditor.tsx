import { useState, useRef, useEffect } from 'react'
import { QuickLaunchTile, TileSize, GridPosition } from '@/types'
import { Card } from './ui/card'
import { Label } from './ui/labe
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
 

  large: { width: 3, height: 2, label: 'Large (3×2)' }

  { name: 'Blue', value: 'oklch(0.50 0.20 250)' },
  { name: 'Cyan', value: 'oklch(0.55 0.18 210)' },
  { name: 'Orange', value: 'oklch(0.62 0.22 50)' },
  { name: 'Pink', value: 'oklch(0.58 0.25 340)' },
]

  'Gear', 'Light
  'Lock', 'Unlock', 'Eye', 'EyeSlash', 'Trash', 'A
]
export function GridEditor({ tiles, onTilesChange,
  const [dragEnd, setDragEnd] = useState<{ row: num
  const [isCreatingTile, setIsCreatingTile] = useSt
  const [draggingTile, setDraggingTile] = useSta
  const gridRef = useRef<HTMLDivElement>(null)
  const getTileAt = (row: number, col: number): Qu
 

  }
  const isCellOccupied = (row: number, col: number, excludeTileId
    return tile !== null && tile.id !== excludeTileId

    if (row < 0 || col < 0 || row + height > gridSize.rows
    }
 

      }
    return true

    const tile = getTileAt(row, col)
    if (tile) {
      const x = e.clientX - rect.left
      const edgeThreshold = 8
      let edge = ''
      else if (x > rect.width - edgeThreshold)

      if (edge) {
        e.preventDefault()
      }
      setDraggingTile(tile)
    } else {
      setDragE
   

    if (isCreatingTile && dragStart) {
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
        const newTile: QuickLa
          title: 'New Tile',
          icon: 'Lightning',
          order: tiles.length,
      
        }
        setEditingTile(newTile)
      }
    
    setDr
    set
  }
  const handleDeleteTile = (tileId: string) =>
    setSelectedTile(null)
    toast.success('Tile deleted')

    con
        ? { ...t, actionType: '
    )
    setEditingTile(updated
  }
  const handleAddToFolder = (fold
    const tileToAdd = tiles.f
    if (!
    con
        return {
          folderContents: [...(t.folderContents || []), tile
      }
    }).filter(t => t.id !== tileId)
    onTilesChange(updatedTiles)
  }
  const h
    if 
    co
    
      if (t.id === folderId) {
       
        }
     
   

    }
    onTilesChange([...updatedTiles, restoredTile]
  }
  const handleUpdateTile = (updates: Partial<QuickLaunchT
    const updatedTiles = tiles.map(t =>
    )
    se

    if (!dragStart || !dragEnd) return n
    co
    const maxCol = Math.max(dragStart.col, dragEnd.col)
  }
  const previewRect = getPreviewRec
  const IconComponent = edit
    : PhosphorIcons.Lightning
  return (
      <div className="flex-1 flex
          <h3 className="text-
            Drag to create new t
        </div>
        <div className="flex-1 overflow-auto">
         
            style={{
              gridTemplateRows:
            onMouseUp={handleMouseUp}
       
     
    
                      
              if (ti
                  <button
                    class
                      "bo
   

                      backgroundColor: tile.colo
                    onMouseDown={(e) => handleMouseDo
                  >
                      co
                    })()}
   

                        {tile.folderContents.length}
                    )}
                      
                      <div className="absolute top-0 bottom-0 left-0 w-2 cursor-w-resize pointer-even
           
     
                        onClick
                          handleAddToFol
   

                      </div>
                  </button>
              }
              if (isPreview && (!tile || tile.gridPositi
     
                    className="
                      gridRow: previewRect.row ===
   

              }
              if (tile) return null
              return (
                  key={idx}
                  onMouseDown={(e) => handleMouseDown(r
                />
            })}
   

        <ScrollArea className="h-full"

                <h3 className="font-semibold">Tile Properties</h3>
                  size="sm"
                  onClick={()

          
              {editingTile?.id === sele
                  <div className="space-y-2"
                    <Input
                      onChange={(e) => handleUpdateTile({ title: e.target.va
                  </div>
                  <div className="space-y-2">
              
              
        
                      </SelectTrigger>
              
                         
                                const Icon = (PhosphorIcons as any)[icon]
                    
                            </div>
                        ))}
              

                    <Label>Color</Label>
           
                          key={color.name}
                            "w-full h-10 rounded-md borde
                              ? "border-accen
                          )}
                          onClick={() => handleUpdateTile({ color: color.value })}
                        />


                    <Lab
                      Row
                      <br />
                    </div>
                  
                    <div className="space-y-2">
                      <div className="space-y-1 max-h-32 overflow-auto">
                      
                            
                                <ItemIcon size={14} className="text-white" />
                              <span className="flex-1 truncate">{item.title}</span>
                                className="text-d
                      
                              </button>
                          )
                   
                  )}
                  <div className="flex gap-2">
                      <Button
                        s
                        onClick={() => handleConvertToFolder(selectedTile)}
                        <PhosphorI
                      </But
                    <Button
                      size="sm"
                      onClick={() => handleDeleteTile(selectedTile.id)}
                      <PhosphorIcons.Trash size={16} className="mr-1" />
                    </Button>

                    classNa
                 
               

                <div className="space-y-3">
                    {(()
                      
                    <div clas
                      <p className="text-xs text-white/80">
                      </p>
                  </div>
                  <div className="space-y-2 text-sm">
                      <span className="text-muted-foreground">Type:</span>
                      
                    
                 
               



                    on
                    
                  </Button>
              )}
          ) : (
              <PhosphorIcons.CursorClick size={48} weight="duot
                Dr
            </d
        </Scrol
    </div>
}







































































































































































