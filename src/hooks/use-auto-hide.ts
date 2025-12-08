import { useEffect, useRef } from 'react'

interface UseAutoHideOptions {
  isOpen: boolean
  onClose: () => void
  delay?: number
  enabled?: boolean
}

export function useAutoHide({ 
  isOpen, 
  onClose, 
  delay = 5000,
  enabled = true 
}: UseAutoHideOptions) {
  const timeoutRef = useRef<NodeJS.Timeout | null>(null)

  const resetTimer = () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current)
    }
    if (isOpen && enabled) {
      timeoutRef.current = setTimeout(() => {
        onClose()
      }, delay)
    }
  }

  useEffect(() => {
    if (!isOpen || !enabled) {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current)
      }
      return
    }

    resetTimer()

    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current)
      }
    }
  }, [isOpen, enabled, delay])

  return { resetTimer }
}
