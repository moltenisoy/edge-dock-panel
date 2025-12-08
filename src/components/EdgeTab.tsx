import { ArrowLeft, ArrowRight, ArrowDown } from "@phosphor-icons/react"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"

interface EdgeTabProps {
  onClick: () => void
  isOpen: boolean
  dockSide: 'left' | 'right' | 'top'
}

export function EdgeTab({ onClick, isOpen, dockSide }: EdgeTabProps) {
  if (isOpen) return null
  
  const getPositionClasses = () => {
    if (dockSide === 'left') {
      return 'left-0 top-1/2 -translate-y-1/2 rounded-r-xl px-2 py-8'
    } else if (dockSide === 'right') {
      return 'right-0 top-1/2 -translate-y-1/2 rounded-l-xl px-2 py-8'
    } else {
      return 'top-0 left-1/2 -translate-x-1/2 rounded-b-xl py-2 px-8'
    }
  }

  const getIcon = () => {
    if (dockSide === 'left') {
      return <ArrowRight size={20} className="text-accent group-hover:scale-110 transition-transform" weight="bold" />
    } else if (dockSide === 'right') {
      return <ArrowLeft size={20} className="text-accent group-hover:scale-110 transition-transform" weight="bold" />
    } else {
      return <ArrowDown size={20} className="text-accent group-hover:scale-110 transition-transform" weight="bold" />
    }
  }

  const getTooltipSide = () => {
    if (dockSide === 'left') return 'right'
    if (dockSide === 'right') return 'left'
    return 'bottom'
  }
  
  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <button
            onClick={onClick}
            className={`edge-tab fixed ${getPositionClasses()} z-40 cursor-pointer group`}
            aria-label="Open edge panel"
          >
            {getIcon()}
          </button>
        </TooltipTrigger>
        <TooltipContent side={getTooltipSide()}>
          <p className="text-sm">Open Panel <kbd className="ml-2 px-1.5 py-0.5 bg-muted rounded text-xs font-mono">Ctrl+Space</kbd></p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  )
}
