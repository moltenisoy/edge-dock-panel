import { useState, useCallback, useEffect } from 'react'
import { useKV } from '@github/spark/hooks'
import { EdgeTab } from './components/EdgeTab'
import { EdgePanel } from './components/EdgePanel'
import { SettingsDialog } from './components/SettingsDialog'
import { useKeyboardShortcut } from './hooks/use-keyboard-shortcut'
import { useEdgeDetection } from './hooks/use-edge-detection'
import { Sparkle, Code, Cpu } from '@phosphor-icons/react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './components/ui/card'
import { Badge } from './components/ui/badge'

interface Settings {
  animationSpeed: number
  soundEnabled: boolean
  autoSave: boolean
  dockSide: 'left' | 'right' | 'top'
}

function App() {
  const [isOpen, setIsOpen] = useState(false)
  const [isSettingsOpen, setIsSettingsOpen] = useState(false)
  const [notes = '', setNotes] = useKV('quick-notes', '')
  const [settings = {
    animationSpeed: 1,
    soundEnabled: false,
    autoSave: true,
    dockSide: 'right' as const
  }, setSettings] = useKV<Settings>('panel-settings', {
    animationSpeed: 1,
    soundEnabled: false,
    autoSave: true,
    dockSide: 'right'
  })

  const togglePanel = useCallback(() => {
    setIsOpen(prev => !prev)
  }, [])

  useKeyboardShortcut(
    { key: ' ', ctrlKey: true },
    togglePanel,
    true
  )

  useKeyboardShortcut(
    { key: 'Escape' },
    () => setIsOpen(false),
    isOpen
  )

  useEdgeDetection({
    dockSide: settings.dockSide,
    onEdgeHover: () => {
      if (!isOpen) {
        setIsOpen(true)
      }
    },
    enabled: !isOpen
  })

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = 'auto'
    }
    return () => {
      document.body.style.overflow = 'auto'
    }
  }, [isOpen])

  return (
    <div className="min-h-screen demo-content">
      <div className="container mx-auto px-4 py-12 max-w-6xl">
        <div className="text-center mb-12 space-y-4">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Sparkle size={40} className="text-accent" weight="duotone" />
            <h1 className="text-5xl font-bold tracking-tight">Edge Panel Demo</h1>
          </div>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            Auto-hide sidebar with edge detection, CSS transforms, and configurable dock positions
          </p>
          <div className="flex items-center justify-center gap-3">
            <Badge variant="outline" className="text-sm px-4 py-2 border-accent/30 text-accent font-mono">
              Press Ctrl+Space to toggle
            </Badge>
            <Badge variant="outline" className="text-sm px-4 py-2 border-accent/30 text-accent font-mono">
              Hover screen edge to open
            </Badge>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-6 mb-8">
          <Card className="bg-card/50 border-border/50 hover:border-accent/30 transition-colors">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-accent/10">
                  <Code size={24} className="text-accent" weight="duotone" />
                </div>
                <div>
                  <CardTitle>Glassmorphism Effects</CardTitle>
                  <CardDescription className="mt-1">Transparent blur with depth</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground leading-relaxed">
                The sidebar features modern glassmorphism with backdrop blur, semi-transparent backgrounds, 
                and subtle border glows for a futuristic appearance.
              </p>
            </CardContent>
          </Card>

          <Card className="bg-card/50 border-border/50 hover:border-accent/30 transition-colors">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-accent/10">
                  <Cpu size={24} className="text-accent" weight="duotone" />
                </div>
                <div>
                  <CardTitle>CSS Transform Animations</CardTitle>
                  <CardDescription className="mt-1">Ease-out-back cubic bezier</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Pure CSS transforms with cubic-bezier(0.34, 1.56, 0.64, 1) timing for smooth, 
                performant slide animations with a satisfying bounce effect.
              </p>
            </CardContent>
          </Card>
        </div>

        <Card className="bg-card/50 border-border/50">
          <CardHeader>
            <CardTitle>Features</CardTitle>
            <CardDescription>What makes this edge panel special</CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="space-y-3">
              <li className="flex items-start gap-3">
                <div className="h-6 w-6 rounded-full bg-accent/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <div className="h-2 w-2 rounded-full bg-accent"></div>
                </div>
                <div>
                  <strong className="text-foreground">Edge-docked interaction</strong>
                  <p className="text-sm text-muted-foreground mt-1">
                    Panel docks to the right edge with a subtle tab indicator when closed
                  </p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <div className="h-6 w-6 rounded-full bg-accent/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <div className="h-2 w-2 rounded-full bg-accent"></div>
                </div>
                <div>
                  <strong className="text-foreground">Configurable dock side</strong>
                  <p className="text-sm text-muted-foreground mt-1">
                    Choose left, right, or top edge positioning from settings
                  </p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <div className="h-6 w-6 rounded-full bg-accent/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <div className="h-2 w-2 rounded-full bg-accent"></div>
                </div>
                <div>
                  <strong className="text-foreground">Edge hover detection</strong>
                  <p className="text-sm text-muted-foreground mt-1">
                    Move mouse to screen edge (within 5px) to automatically open the panel
                  </p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <div className="h-6 w-6 rounded-full bg-accent/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <div className="h-2 w-2 rounded-full bg-accent"></div>
                </div>
                <div>
                  <strong className="text-foreground">Auto-hide after inactivity</strong>
                  <p className="text-sm text-muted-foreground mt-1">
                    Panel automatically hides after 5 seconds of no mouse activity or when you move away
                  </p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <div className="h-6 w-6 rounded-full bg-accent/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <div className="h-2 w-2 rounded-full bg-accent"></div>
                </div>
                <div>
                  <strong className="text-foreground">Keyboard shortcuts</strong>
                  <p className="text-sm text-muted-foreground mt-1">
                    <kbd className="px-2 py-1 bg-muted rounded text-xs font-mono">Ctrl+Space</kbd> to toggle, 
                    <kbd className="px-2 py-1 bg-muted rounded text-xs font-mono ml-1">Esc</kbd> to close
                  </p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <div className="h-6 w-6 rounded-full bg-accent/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <div className="h-2 w-2 rounded-full bg-accent"></div>
                </div>
                <div>
                  <strong className="text-foreground">Persistent notes</strong>
                  <p className="text-sm text-muted-foreground mt-1">
                    Quick notes that save automatically and persist between sessions
                  </p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <div className="h-6 w-6 rounded-full bg-accent/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <div className="h-2 w-2 rounded-full bg-accent"></div>
                </div>
                <div>
                  <strong className="text-foreground">Customizable settings</strong>
                  <p className="text-sm text-muted-foreground mt-1">
                    Adjust animation speed, dock side position, and other preferences
                  </p>
                </div>
              </li>
            </ul>
          </CardContent>
        </Card>

        <div className="mt-12 text-center space-y-2">
          <p className="text-sm text-muted-foreground">
            Hover at the screen edge, click the tab, or press <kbd className="px-2 py-1 bg-card rounded text-xs font-mono border border-border">Ctrl+Space</kbd> to get started
          </p>
          <p className="text-xs text-muted-foreground/70">
            Panel auto-hides after 5 seconds of inactivity
          </p>
        </div>
      </div>

      <EdgeTab onClick={togglePanel} isOpen={isOpen} dockSide={settings.dockSide} />
      
      <EdgePanel
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        onOpenSettings={() => setIsSettingsOpen(true)}
        notes={notes}
        onNotesChange={setNotes}
        dockSide={settings.dockSide}
      />
      
      <SettingsDialog
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        settings={settings}
        onSettingsChange={setSettings}
      />
    </div>
  )
}

export default App