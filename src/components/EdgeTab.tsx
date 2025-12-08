import { ArrowLeft } from "@phosphor-icons/react"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"

interface EdgeTabProps {
  onClick: () => void
  isOpen: boolean
}

export function EdgeTab({ onClick, isOpen }: EdgeTabProps) {
  if (isOpen) return null
  
  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <button
            onClick={onClick}
            className="edge-tab fixed right-0 top-1/2 -translate-y-1/2 rounded-l-xl px-2 py-8 z-40 cursor-pointer group"
            aria-label="Open edge panel"
          >
            <ArrowLeft 
              size={20} 
              className="text-accent group-hover:scale-110 transition-transform" 
              weight="bold"
            />
          </button>
        </TooltipTrigger>
        <TooltipContent side="left">
          <p className="text-sm">Open Panel <kbd className="ml-2 px-1.5 py-0.5 bg-muted rounded text-xs font-mono">Ctrl+Space</kbd></p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  )
}
