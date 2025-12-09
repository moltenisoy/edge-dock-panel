import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from './ui/dialog'
import { Button } from './ui/button'
import { Label } from './ui/label'
import { Slider } from './ui/slider'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select'
import { Switch } from './ui/switch'
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs'
import { QuickLaunchSidebar } from './QuickLaunchSidebar'
import { GridEditor } from './GridEditor'
import { SidebarSettings, QuickLaunchTile as TileType, DockPosition } from '@/types'
import { ScrollArea } from './ui/scroll-area'
import * as PhosphorIcons from '@phosphor-icons/react'
import { useState } from 'react'

interface SettingsPanelProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  settings: SidebarSettings
  onSettingsChange: (settings: SidebarSettings) => void
  tiles: TileType[]
  onTilesChange: (tiles: TileType[]) => void
  onExecute: (tile: TileType) => void
  onReorder: (tiles: TileType[]) => void
}

export function SettingsPanel({
  open,
  onOpenChange,
  settings,
  onSettingsChange,
  tiles,
  onTilesChange,
  onExecute,
  onReorder
}: SettingsPanelProps) {
  const [localSettings, setLocalSettings] = useState(settings)

  const updateSetting = <K extends keyof SidebarSettings>(key: K, value: SidebarSettings[K]) => {
    const newSettings = { ...localSettings, [key]: value }
    setLocalSettings(newSettings)
    onSettingsChange(newSettings)
  }

  const handleColorChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const hex = e.target.value
    const r = parseInt(hex.slice(1, 3), 16) / 255
    const g = parseInt(hex.slice(3, 5), 16) / 255
    const b = parseInt(hex.slice(5, 7), 16) / 255
    const l = 0.2 + r * 0.3
    const c = 0.01 + g * 0.03
    const h = Math.round(b * 360)
    updateSetting('backgroundColor', `oklch(${l.toFixed(2)} ${c.toFixed(2)} ${h})`)
  }

  const resetToDefaults = () => {
    const defaults: SidebarSettings = {
      width: 300,
      backgroundColor: 'oklch(0.25 0.02 250)',
      acrylicOpacity: 0.95,
      backgroundImage: undefined,
      gridColumns: 3,
      gridRows: 4,
      tileSize: 80,
      animationSpeed: 300,
      dockPosition: 'left',
      autoHide: false,
      showLabels: true
    }
    setLocalSettings(defaults)
    onSettingsChange(defaults)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[95vw] h-[90vh] p-0 gap-0">
        <DialogHeader className="px-6 pt-6 pb-4 border-b">
          <DialogTitle className="text-2xl">Sidebar Settings</DialogTitle>
          <DialogDescription>
            Customize your QuickLaunch sidebar appearance and behavior. Changes apply in real-time.
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-1 overflow-hidden">
          <div className="flex-1 border-r">
            <ScrollArea className="h-full">
              <div className="p-6">
                <Tabs defaultValue="grid" className="space-y-6 h-full">
                  <TabsList className="grid w-full grid-cols-4">
                    <TabsTrigger value="appearance">
                      <PhosphorIcons.Palette size={18} weight="duotone" className="mr-2" />
                      Appearance
                    </TabsTrigger>
                    <TabsTrigger value="layout">
                      <PhosphorIcons.Layout size={18} weight="duotone" className="mr-2" />
                      Layout
                    </TabsTrigger>
                    <TabsTrigger value="grid">
                      <PhosphorIcons.GridFour size={18} weight="duotone" className="mr-2" />
                      Grid Editor
                    </TabsTrigger>
                    <TabsTrigger value="behavior">
                      <PhosphorIcons.Gear size={18} weight="duotone" className="mr-2" />
                      Behavior
                    </TabsTrigger>
                  </TabsList>

                  <TabsContent value="appearance" className="space-y-6">
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Label>Background Color</Label>
                        <div className="flex gap-3 items-center">
                          <input
                            type="color"
                            value={`#${Math.round(parseFloat(localSettings.backgroundColor.match(/oklch\(([\d.]+)/)?.[1] || '0.25') * 255).toString(16).padStart(2, '0')}${Math.round(parseFloat(localSettings.backgroundColor.match(/0\.([\d.]+)/)?.[1] || '02') * 12.75).toString(16).padStart(2, '0')}${Math.round(parseFloat(localSettings.backgroundColor.match(/\s([\d.]+)\)/)?.[1] || '250') / 360 * 255).toString(16).padStart(2, '0')}`}
                            onChange={handleColorChange}
                            className="w-20 h-20 rounded-lg cursor-pointer border-2 border-border"
                          />
                          <div className="flex-1 space-y-2">
                            <div 
                              className="h-20 rounded-lg border-2 border-border"
                              style={{ backgroundColor: localSettings.backgroundColor }}
                            />
                          </div>
                        </div>
                      </div>

                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <Label>Acrylic Opacity</Label>
                          <span className="text-sm text-muted-foreground font-mono">
                            {Math.round(localSettings.acrylicOpacity * 100)}%
                          </span>
                        </div>
                        <Slider
                          value={[localSettings.acrylicOpacity]}
                          onValueChange={([value]) => updateSetting('acrylicOpacity', value)}
                          min={0.3}
                          max={1}
                          step={0.05}
                        />
                      </div>

                      <div className="space-y-2">
                        <Label>Background Image (optional)</Label>
                        <div className="flex gap-2">
                          <input
                            type="text"
                            placeholder="Image URL"
                            value={localSettings.backgroundImage || ''}
                            onChange={(e) => updateSetting('backgroundImage', e.target.value || undefined)}
                            className="flex-1 px-3 py-2 text-sm rounded-md border border-input bg-background"
                          />
                          {localSettings.backgroundImage && (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => updateSetting('backgroundImage', undefined)}
                            >
                              <PhosphorIcons.X size={16} />
                            </Button>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground">
                          Paste an image URL to set as sidebar background
                        </p>
                      </div>
                    </div>
                  </TabsContent>

                  <TabsContent value="layout" className="space-y-6">
                    <div className="space-y-4">
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <Label>Sidebar Width</Label>
                          <span className="text-sm text-muted-foreground font-mono">
                            {localSettings.width}px
                          </span>
                        </div>
                        <Slider
                          value={[localSettings.width]}
                          onValueChange={([value]) => updateSetting('width', value)}
                          min={200}
                          max={600}
                          step={20}
                        />
                      </div>

                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <Label>Grid Columns</Label>
                          <span className="text-sm text-muted-foreground font-mono">
                            {localSettings.gridColumns}
                          </span>
                        </div>
                        <Slider
                          value={[localSettings.gridColumns]}
                          onValueChange={([value]) => updateSetting('gridColumns', value)}
                          min={1}
                          max={6}
                          step={1}
                        />
                      </div>

                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <Label>Tile Size</Label>
                          <span className="text-sm text-muted-foreground font-mono">
                            {localSettings.tileSize}px
                          </span>
                        </div>
                        <Slider
                          value={[localSettings.tileSize]}
                          onValueChange={([value]) => updateSetting('tileSize', value)}
                          min={60}
                          max={140}
                          step={10}
                        />
                      </div>

                      <div className="space-y-2">
                        <Label>Dock Position</Label>
                        <Select
                          value={localSettings.dockPosition}
                          onValueChange={(value: DockPosition) => updateSetting('dockPosition', value)}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="left">Left Edge</SelectItem>
                            <SelectItem value="right">Right Edge</SelectItem>
                            <SelectItem value="top">Top Edge</SelectItem>
                            <SelectItem value="bottom">Bottom Edge</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  </TabsContent>

                  <TabsContent value="grid" className="h-[calc(90vh-200px)]">
                    <GridEditor
                      tiles={tiles}
                      onTilesChange={onTilesChange}
                      gridSize={{ rows: localSettings.gridRows, cols: localSettings.gridColumns }}
                    />
                  </TabsContent>

                  <TabsContent value="behavior" className="space-y-6">
                    <div className="space-y-4">
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <Label>Animation Speed</Label>
                          <span className="text-sm text-muted-foreground font-mono">
                            {localSettings.animationSpeed}ms
                          </span>
                        </div>
                        <Slider
                          value={[localSettings.animationSpeed]}
                          onValueChange={([value]) => updateSetting('animationSpeed', value)}
                          min={100}
                          max={800}
                          step={50}
                        />
                      </div>

                      <div className="flex items-center justify-between py-3 border-y">
                        <div className="space-y-0.5">
                          <Label>Auto-hide Sidebar</Label>
                          <p className="text-xs text-muted-foreground">
                            Automatically hide when clicking outside
                          </p>
                        </div>
                        <Switch
                          checked={localSettings.autoHide}
                          onCheckedChange={(checked) => updateSetting('autoHide', checked)}
                        />
                      </div>

                      <div className="flex items-center justify-between py-3 border-b">
                        <div className="space-y-0.5">
                          <Label>Show Tile Labels</Label>
                          <p className="text-xs text-muted-foreground">
                            Display text labels on tiles
                          </p>
                        </div>
                        <Switch
                          checked={localSettings.showLabels}
                          onCheckedChange={(checked) => updateSetting('showLabels', checked)}
                        />
                      </div>
                    </div>
                  </TabsContent>
                </Tabs>
              </div>
            </ScrollArea>
          </div>

          <div className="w-[400px] bg-muted/30 p-6 flex flex-col">
            <div className="mb-4">
              <h3 className="font-semibold mb-1 flex items-center gap-2">
                <PhosphorIcons.Eye size={20} weight="duotone" />
                Live Preview
              </h3>
              <p className="text-xs text-muted-foreground">
                Changes apply instantly
              </p>
            </div>
            
            <div className="flex-1 flex items-center justify-center">
              <div className="relative w-full h-[500px] bg-background/50 rounded-lg border-2 border-border overflow-hidden">
                <QuickLaunchSidebar
                  tiles={tiles}
                  settings={localSettings}
                  isOpen={true}
                  onToggle={() => {}}
                  onExecute={onExecute}
                  onReorder={onReorder}
                  onAddTile={() => {}}
                  onDeleteTile={() => {}}
                  onOpenSettings={() => {}}
                  isPreview={true}
                  scale={0.8}
                />
              </div>
            </div>
          </div>
        </div>

        <div className="flex justify-between items-center px-6 py-4 border-t">
          <Button variant="outline" onClick={resetToDefaults}>
            <PhosphorIcons.ArrowCounterClockwise size={18} weight="bold" className="mr-2" />
            Reset to Defaults
          </Button>
          <Button onClick={() => onOpenChange(false)}>
            <PhosphorIcons.Check size={18} weight="bold" className="mr-2" />
            Done
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
