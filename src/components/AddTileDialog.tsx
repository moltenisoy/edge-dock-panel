import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from './ui/dialog'
import { Button } from './ui/button'
import { Input } from './ui/input'
import { Label } from './ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select'
import { ActionType } from '@/types'
import { useState } from 'react'
import * as PhosphorIcons from '@phosphor-icons/react'
import { ScrollArea } from './ui/scroll-area'

interface AddTileDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onAdd: (title: string, actionType: ActionType, icon: string, color: string, customScript?: string, filePath?: string) => void
}

const ACTION_TYPES: { value: ActionType; label: string; defaultIcon: string; color: string }[] = [
  { value: 'open-file', label: 'Open File/Program', defaultIcon: 'File', color: 'oklch(0.50 0.20 250)' },
  { value: 'open-folder', label: 'Open Folder', defaultIcon: 'FolderOpen', color: 'oklch(0.52 0.22 290)' },
  { value: 'volume-down', label: 'Volume -20%', defaultIcon: 'SpeakerLow', color: 'oklch(0.55 0.18 210)' },
  { value: 'volume-up', label: 'Volume +20%', defaultIcon: 'SpeakerHigh', color: 'oklch(0.58 0.20 150)' },
  { value: 'mute-toggle', label: 'Mute/Unmute', defaultIcon: 'SpeakerSlash', color: 'oklch(0.55 0.18 210)' },
  { value: 'airplane-mode', label: 'Airplane Mode Toggle', defaultIcon: 'AirplaneTilt', color: 'oklch(0.62 0.22 50)' },
  { value: 'wifi-toggle', label: 'WiFi Toggle', defaultIcon: 'WifiHigh', color: 'oklch(0.55 0.25 25)' },
  { value: 'bluetooth-toggle', label: 'Bluetooth Toggle', defaultIcon: 'BluetoothConnected', color: 'oklch(0.50 0.20 250)' },
  { value: 'disable-animations', label: 'Disable Animations', defaultIcon: 'Prohibit', color: 'oklch(0.58 0.25 340)' },
  { value: 'brightness-up', label: 'Brightness +10%', defaultIcon: 'SunDim', color: 'oklch(0.68 0.20 90)' },
  { value: 'brightness-down', label: 'Brightness -10%', defaultIcon: 'SunHorizon', color: 'oklch(0.62 0.22 50)' },
  { value: 'night-light', label: 'Night Light Toggle', defaultIcon: 'Moon', color: 'oklch(0.52 0.22 290)' },
  { value: 'screenshot', label: 'Take Screenshot', defaultIcon: 'Camera', color: 'oklch(0.55 0.18 210)' },
  { value: 'lock-screen', label: 'Lock Screen', defaultIcon: 'Lock', color: 'oklch(0.55 0.25 25)' },
  { value: 'custom-script', label: 'Custom Script', defaultIcon: 'Terminal', color: 'oklch(0.58 0.20 150)' },
]

const AVAILABLE_ICONS = [
  'Lightning', 'File', 'FolderOpen', 'SpeakerHigh', 'SpeakerLow', 'SpeakerSlash',
  'AirplaneTilt', 'WifiHigh', 'BluetoothConnected', 'Prohibit', 'SunDim', 'SunHorizon',
  'Moon', 'Camera', 'Lock', 'Terminal', 'Desktop', 'GearSix', 'Image', 'MusicNote',
  'VideoCamera', 'ChartBar', 'Globe', 'House', 'Rocket', 'Star', 'Heart', 'Fire'
]

export function AddTileDialog({ open, onOpenChange, onAdd }: AddTileDialogProps) {
  const [title, setTitle] = useState('')
  const [actionType, setActionType] = useState<ActionType>('open-file')
  const [icon, setIcon] = useState('Lightning')
  const [color, setColor] = useState('oklch(0.50 0.20 250)')
  const [customScript, setCustomScript] = useState('')
  const [filePath, setFilePath] = useState('')

  const handleActionTypeChange = (value: ActionType) => {
    setActionType(value)
    const actionConfig = ACTION_TYPES.find(a => a.value === value)
    if (actionConfig) {
      setIcon(actionConfig.defaultIcon)
      setColor(actionConfig.color)
      if (!title) setTitle(actionConfig.label)
    }
  }

  const handleAdd = () => {
    if (!title.trim()) return
    
    onAdd(
      title,
      actionType,
      icon,
      color,
      customScript || undefined,
      filePath || undefined
    )
    
    setTitle('')
    setActionType('open-file')
    setIcon('Lightning')
    setColor('oklch(0.50 0.20 250)')
    setCustomScript('')
    setFilePath('')
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh]">
        <DialogHeader>
          <DialogTitle>Add Quick Launch Tile</DialogTitle>
          <DialogDescription>
            Create a new tile to execute system actions with a single click
          </DialogDescription>
        </DialogHeader>

        <ScrollArea className="max-h-[calc(90vh-200px)] pr-4">
          <div className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="title">Tile Title</Label>
              <Input
                id="title"
                placeholder="My Action"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="action-type">Action Type</Label>
              <Select value={actionType} onValueChange={handleActionTypeChange}>
                <SelectTrigger id="action-type">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {ACTION_TYPES.map((action) => (
                    <SelectItem key={action.value} value={action.value}>
                      {action.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {(actionType === 'open-file' || actionType === 'open-folder') && (
              <div className="space-y-2">
                <Label htmlFor="file-path">File/Folder Path (simulated)</Label>
                <Input
                  id="file-path"
                  placeholder="C:\Program Files\MyApp\app.exe"
                  value={filePath}
                  onChange={(e) => setFilePath(e.target.value)}
                />
                <p className="text-xs text-muted-foreground">
                  In a real desktop app, this would browse your file system
                </p>
              </div>
            )}

            {actionType === 'custom-script' && (
              <div className="space-y-2">
                <Label htmlFor="custom-script">Custom Script (simulated)</Label>
                <textarea
                  id="custom-script"
                  className="w-full min-h-24 px-3 py-2 text-sm rounded-md border border-input bg-background resize-y font-mono"
                  placeholder="echo 'Hello World'"
                  value={customScript}
                  onChange={(e) => setCustomScript(e.target.value)}
                />
                <p className="text-xs text-muted-foreground">
                  In a real desktop app, this would execute PowerShell or batch commands
                </p>
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="icon">Icon</Label>
              <div className="grid grid-cols-8 gap-2">
                {AVAILABLE_ICONS.map((iconName) => {
                  const IconComponent = (PhosphorIcons as any)[iconName]
                  return (
                    <button
                      key={iconName}
                      type="button"
                      onClick={() => setIcon(iconName)}
                      className={`p-3 rounded-md border-2 transition-all hover:scale-110 ${
                        icon === iconName 
                          ? 'border-accent bg-accent/20' 
                          : 'border-border hover:border-accent/50'
                      }`}
                    >
                      {IconComponent && <IconComponent size={24} weight="duotone" />}
                    </button>
                  )
                })}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="color">Tile Color</Label>
              <div className="flex gap-2 items-center">
                <input
                  id="color"
                  type="color"
                  value={`#${Math.round(parseFloat(color.match(/oklch\(([\d.]+)/)?.[1] || '0.5') * 255).toString(16).padStart(2, '0')}${Math.round(parseFloat(color.match(/0\.([\d.]+)/)?.[1] || '20') * 12.75).toString(16).padStart(2, '0')}${Math.round(parseFloat(color.match(/\s([\d.]+)\)/)?.[1] || '250') / 360 * 255).toString(16).padStart(2, '0')}`}
                  onChange={(e) => {
                    const hex = e.target.value
                    const r = parseInt(hex.slice(1, 3), 16) / 255
                    const g = parseInt(hex.slice(3, 5), 16) / 255
                    const b = parseInt(hex.slice(5, 7), 16) / 255
                    const l = 0.4 + r * 0.3
                    const c = 0.15 + g * 0.1
                    const h = Math.round(b * 360)
                    setColor(`oklch(${l.toFixed(2)} ${c.toFixed(2)} ${h})`)
                  }}
                  className="w-16 h-16 rounded-md cursor-pointer border-2 border-border"
                />
                <div className="flex-1">
                  <div 
                    className="h-16 rounded-md border-2 border-border"
                    style={{ backgroundColor: color }}
                  />
                </div>
              </div>
            </div>
          </div>
        </ScrollArea>

        <div className="flex justify-end gap-3 pt-4 border-t">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleAdd} disabled={!title.trim()}>
            <PhosphorIcons.Plus size={18} weight="bold" className="mr-2" />
            Add Tile
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
