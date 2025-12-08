import { useEffect } from 'react'

interface UseEdgeDetectionOptions {
  dockSide: 'left' | 'right' | 'top'
  onEdgeHover: () => void
  threshold?: number
  enabled: boolean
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

    window.addEventListener('mousemove', handleMouseMove)

    return () => {
      window.removeEventListener('mousemove', handleMouseMove)
    }
  }, [dockSide, onEdgeHover, enabled, threshold])
}
