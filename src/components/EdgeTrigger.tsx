import { DockPosition } from '@/types'
import { motion } from 'framer-motion'
import { useState } from 'react'

interface EdgeTriggerProps {
  position: DockPosition
  onTrigger: () => void
  isOpen: boolean
}

export function EdgeTrigger({ position, onTrigger, isOpen }: EdgeTriggerProps) {
  const [isHovering, setIsHovering] = useState(false)

  if (isOpen) return null

  const getStyle = () => {
    switch (position) {
      case 'left':
        return {
          left: 0,
          top: '50%',
          transform: 'translateY(-50%)',
          width: '4px',
          height: '120px',
          borderTopRightRadius: '4px',
          borderBottomRightRadius: '4px'
        }
      case 'right':
        return {
          right: 0,
          top: '50%',
          transform: 'translateY(-50%)',
          width: '4px',
          height: '120px',
          borderTopLeftRadius: '4px',
          borderBottomLeftRadius: '4px'
        }
      case 'top':
        return {
          top: 0,
          left: '50%',
          transform: 'translateX(-50%)',
          width: '120px',
          height: '4px',
          borderBottomLeftRadius: '4px',
          borderBottomRightRadius: '4px'
        }
      case 'bottom':
        return {
          bottom: 0,
          left: '50%',
          transform: 'translateX(-50%)',
          width: '120px',
          height: '4px',
          borderTopLeftRadius: '4px',
          borderTopRightRadius: '4px'
        }
    }
  }

  const getHoverArea = () => {
    switch (position) {
      case 'left':
        return { left: 0, top: 0, bottom: 0, width: '20px' }
      case 'right':
        return { right: 0, top: 0, bottom: 0, width: '20px' }
      case 'top':
        return { top: 0, left: 0, right: 0, height: '20px' }
      case 'bottom':
        return { bottom: 0, left: 0, right: 0, height: '20px' }
    }
  }

  return (
    <>
      <div
        className="fixed z-40 cursor-pointer"
        style={getHoverArea()}
        onMouseEnter={() => setIsHovering(true)}
        onMouseLeave={() => setIsHovering(false)}
        onClick={onTrigger}
      />
      
      <motion.div
        className="fixed z-40 bg-accent pointer-events-none"
        style={getStyle()}
        initial={{ opacity: 0 }}
        animate={{ 
          opacity: isHovering ? 1 : 0.3,
          scale: isHovering ? 1.5 : 1
        }}
        transition={{ duration: 0.2 }}
      />
    </>
  )
}
