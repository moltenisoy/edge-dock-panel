import { motion, AnimatePresence } from "framer-motion"
import { X, Gear, NotePencil, Keyboard } from "@phosphor-icons/react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Separator } from "@/components/ui/separator"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"

interface EdgePanelProps {
  isOpen: boolean
  onClose: () => void
  onOpenSettings: () => void
  notes: string
  onNotesChange: (notes: string) => void
}

export function EdgePanel({ isOpen, onClose, onOpenSettings, notes, onNotesChange }: EdgePanelProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 bg-black/30 z-40 backdrop-blur-sm"
            onClick={onClose}
          />
          
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ 
              type: "spring", 
              damping: 30, 
              stiffness: 300,
              mass: 0.8
            }}
            className="fixed right-0 top-0 h-full w-[400px] max-w-[90vw] z-50"
          >
            <div className="glass-panel h-full flex flex-col p-6 shadow-2xl">
              <div className="flex items-start justify-between mb-6">
                <div>
                  <h1 className="text-2xl font-bold tracking-tight">Edge Panel</h1>
                  <p className="text-sm text-muted-foreground mt-1">Quick access sidebar</p>
                </div>
                
                <div className="flex items-center gap-2">
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button 
                          variant="ghost" 
                          size="icon"
                          onClick={onOpenSettings}
                          className="hover:bg-accent/20 hover:text-accent"
                        >
                          <Gear size={18} weight="bold" />
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>Settings</p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                  
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button 
                          variant="ghost" 
                          size="icon"
                          onClick={onClose}
                          className="hover:bg-destructive/20 hover:text-destructive"
                        >
                          <X size={18} weight="bold" />
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>Close <kbd className="ml-1 px-1.5 py-0.5 bg-muted rounded text-xs font-mono">Ctrl+Space</kbd></p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </div>
              </div>
              
              <Separator className="mb-6" />
              
              <div className="flex-1 overflow-y-auto space-y-6">
                <Card className="bg-card/50 border-border/50">
                  <CardHeader>
                    <div className="flex items-center gap-2">
                      <NotePencil size={20} className="text-accent" weight="duotone" />
                      <CardTitle className="text-lg">Quick Notes</CardTitle>
                    </div>
                    <CardDescription>
                      Jot down thoughts and ideas
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Textarea
                      id="quick-notes"
                      value={notes}
                      onChange={(e) => onNotesChange(e.target.value)}
                      placeholder="Start typing..."
                      className="min-h-[200px] resize-none bg-background/50 border-border/50 focus:border-accent focus:ring-accent/50"
                    />
                  </CardContent>
                </Card>
                
                <Card className="bg-card/50 border-border/50">
                  <CardHeader>
                    <div className="flex items-center gap-2">
                      <Keyboard size={20} className="text-accent" weight="duotone" />
                      <CardTitle className="text-lg">Keyboard Shortcuts</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Toggle Panel</span>
                      <Badge variant="outline" className="font-mono text-xs border-accent/30 text-accent">
                        Ctrl+Space
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Open Settings</span>
                      <Badge variant="outline" className="font-mono text-xs border-accent/30 text-accent">
                        Click Gear
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Close Panel</span>
                      <Badge variant="outline" className="font-mono text-xs border-accent/30 text-accent">
                        Esc
                      </Badge>
                    </div>
                  </CardContent>
                </Card>
              </div>
              
              <Separator className="my-6" />
              
              <div className="text-center">
                <p className="text-xs text-muted-foreground">
                  Edge-docked sidebar demo
                </p>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
