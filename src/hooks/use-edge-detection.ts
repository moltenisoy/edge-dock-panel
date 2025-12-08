import { useEffect } from 'react'

  onEdgeHover: () => void
  threshold?: number

  dockSide, 
  enabled,
}

export function useEdgeDetection({ 
  dockSide, 
  onEdgeHover, 
  enabled,
  threshold = 5 
}: UseEdgeDetectionOptions) {
  useEffect(() => {
    if (!enabled) return

    const handleMouseMove = (e: MouseEvent) => {
      const screenWidth = window.innerWidth
      const screenHeight = window.innerHeight

      let isAtEdge = false

      if (dockSide === 'right') {
        isAtEdge = e.clientX >= screenWidth - threshold
      } else if (dockSide === 'left') {
        isAtEdge = e.clientX <= threshold
      } else if (dockSide === 'top') {
        isAtEdge = e.clientY <= threshold
      }

      if (isAtEdge) {
        onEdgeHover()
      }
    }





