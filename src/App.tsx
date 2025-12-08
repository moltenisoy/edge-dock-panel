import { useState, useCallback, useEffect } from 'react'
import { useKV } from '@github/spark/hooks'
import { EdgeTab } from './components/EdgeTab'
import { EdgePanel } from './components/EdgePanel'
import { SettingsDialog } from './components/SettingsDialog'
import { useKeyboardShortcut } from './hooks/use-keyboard-shortcut'
import { Sparkle, Code, Cpu } from '@phosphor-icons/react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './components/ui/card'
import { Badge } from './components/ui/badge'

interface Settings {
  animationSpeed: number
  soundEnabled: boolean
  autoSave: boolean
}

function App() {
  const [isOpen, setIsOpen] = useState(false)
  const [isSettingsOpen, setIsSettingsOpen] = useState(false)
  const [notes = '', setNotes] = useKV('quick-notes', '')
  const [settings = {
    animationSpeed: 1,
    soundEnabled: false,
    autoSave: true
  }, setSettings] = useKV<Settings>('panel-settings', {
    animationSpeed: 1,
    soundEnabled: false,
    autoSave: true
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
            A modern, glassmorphic sidebar that slides in from the edge with smooth animations and keyboard shortcuts
          </p>
          <Badge variant="outline" className="text-sm px-4 py-2 border-accent/30 text-accent font-mono">
            Press Ctrl+Space to toggle
          </Badge>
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
                  <CardTitle>Smooth Animations</CardTitle>
                  <CardDescription className="mt-1">Spring physics & momentum</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Powered by Framer Motion with spring physics for natural, momentum-based slide animations 
                that feel responsive and polished.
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
                    Adjust animation speed, enable sound effects, and configure auto-save behavior
                  </p>
                </div>
              </li>
            </ul>
          </CardContent>
        </Card>

        <div className="mt-12 text-center">
          <p className="text-sm text-muted-foreground">
            Click the edge tab or press <kbd className="px-2 py-1 bg-card rounded text-xs font-mono border border-border">Ctrl+Space</kbd> to get started
          </p>
        </div>
      </div>

      <EdgeTab onClick={togglePanel} isOpen={isOpen} />
      
      <EdgePanel
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        onOpenSettings={() => setIsSettingsOpen(true)}
        notes={notes}
        onNotesChange={setNotes}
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