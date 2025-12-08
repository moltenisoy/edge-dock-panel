import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Separator } from "@/components/ui/separator"
import { Slider } from "@/components/ui/slider"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

interface SettingsDialogProps {
  isOpen: boolean
  onClose: () => void
  settings: {
    animationSpeed: number
    soundEnabled: boolean
    autoSave: boolean
    dockSide: 'left' | 'right' | 'top'
  }
  onSettingsChange: (settings: SettingsDialogProps['settings']) => void
}

export function SettingsDialog({ isOpen, onClose, settings, onSettingsChange }: SettingsDialogProps) {
  const updateSetting = <K extends keyof typeof settings>(key: K, value: typeof settings[K]) => {
    onSettingsChange({ ...settings, [key]: value })
  }
  
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="glass-panel border-accent/20 sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold">Settings</DialogTitle>
          <DialogDescription>
            Customize your edge panel experience
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-6 py-4">
          <div className="space-y-4">
            <div>
              <Label htmlFor="animation-speed" className="text-sm font-medium">
                Animation Speed
              </Label>
              <div className="flex items-center gap-4 mt-3">
                <Slider
                  id="animation-speed"
                  min={0.5}
                  max={2}
                  step={0.1}
                  value={[settings.animationSpeed]}
                  onValueChange={([value]) => updateSetting('animationSpeed', value)}
                  className="flex-1"
                />
                <span className="text-sm text-muted-foreground w-12 text-right font-mono">
                  {settings.animationSpeed.toFixed(1)}x
                </span>
              </div>
            </div>
            
            <Separator />
            
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label htmlFor="sound-enabled" className="text-sm font-medium">
                  Sound Effects
                </Label>
                <p className="text-xs text-muted-foreground">
                  Play sounds on interactions
                </p>
              </div>
              <Switch
                id="sound-enabled"
                checked={settings.soundEnabled}
                onCheckedChange={(checked) => updateSetting('soundEnabled', checked)}
              />
            </div>
            
            <Separator />
            
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label htmlFor="auto-save" className="text-sm font-medium">
                  Auto-save Notes
                </Label>
                <p className="text-xs text-muted-foreground">
                  Automatically save as you type
                </p>
              </div>
              <Switch
                id="auto-save"
                checked={settings.autoSave}
                onCheckedChange={(checked) => updateSetting('autoSave', checked)}
              />
            </div>
            
            <Separator />
            
            <div className="space-y-3">
              <div className="space-y-0.5">
                <Label htmlFor="dock-side" className="text-sm font-medium">
                  Dock Side
                </Label>
                <p className="text-xs text-muted-foreground">
                  Choose where the panel appears
                </p>
              </div>
              <Select 
                value={settings.dockSide} 
                onValueChange={(value: 'left' | 'right' | 'top') => updateSetting('dockSide', value)}
              >
                <SelectTrigger id="dock-side" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="left">Left Edge</SelectItem>
                  <SelectItem value="right">Right Edge</SelectItem>
                  <SelectItem value="top">Top Edge</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
