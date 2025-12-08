import { useEffect } from 'react'

interface UseEdgeDetectionOptions {
  dockSide: 'left' | 'right' | 'top'
  onEdgeHover: () => void
  enabled: boolean
  threshold?: number
}

export function useEdgeDetection({
  dockSide,
  onEdgeHover,
  enabled,
  threshold = 5
}: UseEdgeDetectionOptions) {
  useEffect(() => {
    if (!enabled) return

    const handleMouseMove = (event: MouseEvent) => {
      const { clientX, clientY } = event

      const nearLeft = dockSide === 'left' && clientX <= threshold
      const nearRight = dockSide === 'right' && window.innerWidth - clientX <= threshold
      const nearTop = dockSide === 'top' && clientY <= threshold

      if (nearLeft || nearRight || nearTop) {
        onEdgeHover()
      }
    }

    window.addEventListener('mousemove', handleMouseMove)

    return () => {
      window.removeEventListener('mousemove', handleMouseMove)
    }
  }, [dockSide, onEdgeHover, enabled, threshold])
}























