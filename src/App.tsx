import { useState, useEffect } from 'react'
import { useKV } from '@github/spark/hooks'
import { QuickLaunchTile, SidebarSettings, ActionType } from './types'
import { QuickLaunchSidebar } from './components/QuickLaunchSidebar'
import { AddTileDialog } from './components/AddTileDialog'
import { SettingsPanel } from './components/SettingsPanel'
import { EdgeTrigger } from './components/EdgeTrigger'
import { Button } from './components/ui/button'
import { toast } from 'sonner'
import * as PhosphorIcons from '@phosphor-icons/react'

const DEFAULT_SETTINGS: SidebarSettings = {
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

function App() {
  const [tiles, setTiles] = useKV<QuickLaunchTile[]>('quicklaunch-tiles', [])
  const [settings, setSettings] = useKV<SidebarSettings>('quicklaunch-settings', DEFAULT_SETTINGS)
  
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)
  const [addDialogOpen, setAddDialogOpen] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.altKey && e.key === 'l') {
        e.preventDefault()
        setIsSidebarOpen(prev => !prev)
      }
      if (e.ctrlKey && e.altKey && e.key === 'c') {
        e.preventDefault()
        setSettingsOpen(true)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  useEffect(() => {
    if (!isSidebarOpen || !settings?.autoHide) return

    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as HTMLElement
      if (!target.closest('[data-sidebar]') && !target.closest('[data-dialog]')) {
        setIsSidebarOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [isSidebarOpen, settings?.autoHide])

  const handleExecuteTile = async (tile: QuickLaunchTile) => {
    const actionMessages: Record<ActionType, string> = {
      'open-file': `Opening ${tile.filePath || 'file'}...`,
      'open-folder': `Opening ${tile.filePath || 'folder'}...`,
      'volume-down': 'Volume decreased by 20%',
      'volume-up': 'Volume increased by 20%',
      'mute-toggle': 'Toggled mute',
      'airplane-mode': 'Toggled airplane mode',
      'wifi-toggle': 'Toggled WiFi',
      'bluetooth-toggle': 'Toggled Bluetooth',
      'disable-animations': 'Toggled system animations',
      'brightness-up': 'Brightness increased by 10%',
      'brightness-down': 'Brightness decreased by 10%',
      'night-light': 'Toggled night light',
      'screenshot': 'Screenshot captured',
      'lock-screen': 'Screen locked',
      'custom-script': tile.customScript ? `Executing: ${tile.customScript.slice(0, 50)}...` : 'Executing custom script...',
      'folder': `Opening folder: ${tile.title}`
    }

    await new Promise(resolve => setTimeout(resolve, 400))
    
    toast.success(actionMessages[tile.actionType], {
      description: 'Action simulated in browser environment'
    })
  }

  const handleAddTile = (
    title: string,
    actionType: ActionType,
    icon: string,
    color: string,
    customScript?: string,
    filePath?: string
  ) => {
    const newTile: QuickLaunchTile = {
      id: `tile-${Date.now()}`,
      title,
      actionType,
      icon,
      color,
      order: (tiles || []).length,
      customScript,
      filePath,
      createdAt: Date.now()
    }

    setTiles(current => [...(current || []), newTile])
    toast.success('Tile added successfully')
  }

  const handleDeleteTile = (id: string) => {
    setTiles(current => (current || []).filter(t => t.id !== id))
    toast.info('Tile removed')
  }

  const handleReorderTiles = (reorderedTiles: QuickLaunchTile[]) => {
    const tilesWithUpdatedOrder = reorderedTiles.map((tile, index) => ({
      ...tile,
      order: index
    }))
    setTiles(tilesWithUpdatedOrder)
  }

  const handleSettingsChange = (newSettings: SidebarSettings) => {
    setSettings(newSettings)
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="container mx-auto px-6 py-12 max-w-4xl">
        <div className="text-center mb-12">
          <div className="flex items-center justify-center gap-3 mb-4">
            <PhosphorIcons.Lightning size={48} weight="duotone" className="text-accent" />
            <h1 className="text-5xl font-bold tracking-tight">QuickLaunch</h1>
          </div>
          <p className="text-xl text-muted-foreground mb-8">
            Windows-inspired sidebar with pinnable quick action tiles
          </p>
          
          <div className="flex flex-col items-center gap-4">
            <div className="flex gap-3 flex-wrap justify-center">
              <Button
                size="lg"
                onClick={() => setIsSidebarOpen(true)}
                className="gap-2"
              >
                <PhosphorIcons.Sidebar size={20} weight="duotone" />
                Open Sidebar
                <kbd className="ml-2 px-2 py-1 text-xs rounded bg-background/50 border">
                  Ctrl+Alt+L
                </kbd>
              </Button>
              
              <Button
                size="lg"
                variant="secondary"
                onClick={() => setSettingsOpen(true)}
                className="gap-2"
              >
                <PhosphorIcons.Gear size={20} weight="duotone" />
                Settings
                <kbd className="ml-2 px-2 py-1 text-xs rounded bg-background/50 border">
                  Ctrl+Alt+C
                </kbd>
              </Button>

              <Button
                size="lg"
                variant="outline"
                onClick={() => setAddDialogOpen(true)}
                className="gap-2"
              >
                <PhosphorIcons.Plus size={20} weight="bold" />
                Add Tile
              </Button>
            </div>

            <div className="text-sm text-muted-foreground">
              {(tiles || []).length} tile{(tiles || []).length !== 1 ? 's' : ''} configured
            </div>
          </div>
        </div>

        <div className="bg-card rounded-xl p-8 border-2 border-border shadow-lg">
          <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
            <PhosphorIcons.Info size={28} weight="duotone" className="text-accent" />
            About This Demo
          </h2>
          
          <div className="space-y-4 text-muted-foreground">
            <p>
              This is a <strong className="text-foreground">browser-based simulation</strong> of a Windows desktop utility. 
              In a real Electron/Tauri app, tiles would execute actual system commands:
            </p>
            
            <ul className="space-y-2 pl-6">
              <li className="flex items-start gap-2">
                <PhosphorIcons.CheckCircle size={20} weight="fill" className="text-accent mt-0.5 flex-shrink-0" />
                <span><strong>Volume Control</strong> - PowerShell commands or native audio APIs</span>
              </li>
              <li className="flex items-start gap-2">
                <PhosphorIcons.CheckCircle size={20} weight="fill" className="text-accent mt-0.5 flex-shrink-0" />
                <span><strong>Airplane Mode</strong> - Windows network interface management</span>
              </li>
              <li className="flex items-start gap-2">
                <PhosphorIcons.CheckCircle size={20} weight="fill" className="text-accent mt-0.5 flex-shrink-0" />
                <span><strong>File Operations</strong> - Node.js child_process with shell.openPath</span>
              </li>
              <li className="flex items-start gap-2">
                <PhosphorIcons.CheckCircle size={20} weight="fill" className="text-accent mt-0.5 flex-shrink-0" />
                <span><strong>Registry Edits</strong> - Windows Registry API for system settings</span>
              </li>
              <li className="flex items-start gap-2">
                <PhosphorIcons.CheckCircle size={20} weight="fill" className="text-accent mt-0.5 flex-shrink-0" />
                <span><strong>Custom Scripts</strong> - Execute .bat, .ps1, or shell commands</span>
              </li>
            </ul>

            <div className="bg-accent/10 border-l-4 border-accent rounded-r-lg p-4 mt-6">
              <p className="font-medium text-accent mb-2 flex items-center gap-2">
                <PhosphorIcons.Sparkle size={20} weight="fill" />
                What You Can Do Here:
              </p>
              <ul className="space-y-1 text-sm">
                <li>• Create and organize quick launch tiles</li>
                <li>• Customize sidebar appearance with live preview</li>
                <li>• Test edge-trigger behavior and animations</li>
                <li>• Experience the UI/UX of a native desktop utility</li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-8 text-center text-sm text-muted-foreground">
          <p>Hover near the {settings?.dockPosition || 'left'} edge of the screen to trigger the sidebar</p>
        </div>
      </div>

      <EdgeTrigger
        position={settings?.dockPosition || 'left'}
        onTrigger={() => setIsSidebarOpen(true)}
        isOpen={isSidebarOpen}
      />

      <div data-sidebar>
        <QuickLaunchSidebar
          tiles={tiles || []}
          settings={settings || DEFAULT_SETTINGS}
          isOpen={isSidebarOpen}
          onToggle={() => setIsSidebarOpen(prev => !prev)}
          onExecute={handleExecuteTile}
          onReorder={handleReorderTiles}
          onAddTile={() => setAddDialogOpen(true)}
          onDeleteTile={handleDeleteTile}
          onOpenSettings={() => setSettingsOpen(true)}
        />
      </div>

      <div data-dialog>
        <AddTileDialog
          open={addDialogOpen}
          onOpenChange={setAddDialogOpen}
          onAdd={handleAddTile}
        />

        <SettingsPanel
          open={settingsOpen}
          onOpenChange={setSettingsOpen}
          settings={settings || DEFAULT_SETTINGS}
          onSettingsChange={handleSettingsChange}
          tiles={tiles || []}
          onTilesChange={setTiles}
          onExecute={handleExecuteTile}
          onReorder={handleReorderTiles}
        />
      </div>
    </div>
  )
}

export default App
