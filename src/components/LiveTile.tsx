import { useEffect, useRef, useState, ReactNode } from 'react'
import { cn } from '@/lib/utils'

export type TileSize = '1x1' | '1x2' | '2x1' | '2x2' | '4x2'
export type AnimationType = 'none' | 'pulse' | 'cube' | 'flip' | 'slideshow' | 'carousel'

export interface SubTile {
  content: ReactNode
  backgroundColor?: string
  backgroundImage?: string
}

export interface LiveTileProps {
  size: TileSize
  backgroundColor?: string
  backgroundImage?: string
  animationType?: AnimationType
  content?: ReactNode
  backContent?: ReactNode
  slideshowContent?: ReactNode[]
  subTiles?: SubTile[]
  onClick?: () => void
  className?: string
}

const sizeClasses: Record<TileSize, string> = {
  '1x1': 'w-[140px] h-[140px]',
  '1x2': 'w-[140px] h-[300px]',
  '2x1': 'w-[300px] h-[140px]',
  '2x2': 'w-[300px] h-[300px]',
  '4x2': 'w-[620px] h-[300px]'
}

export function LiveTile({
  size,
  backgroundColor = 'var(--tile-blue)',
  backgroundImage,
  animationType = 'none',
  content,
  backContent,
  slideshowContent = [],
  subTiles,
  onClick,
  className
}: LiveTileProps) {
  const [currentSlide, setCurrentSlide] = useState(0)
  const [isFlipped, setIsFlipped] = useState(false)
  const intervalRef = useRef<number | null>(null)

  const clearIntervalRef = () => {
    if (intervalRef.current !== null) {
      window.clearInterval(intervalRef.current)
      intervalRef.current = null
    }
  }

  useEffect(() => {
    clearIntervalRef()
    if (animationType === 'slideshow' && slideshowContent.length > 1) {
      intervalRef.current = window.setInterval(() => {
        setCurrentSlide((prev) => (prev + 1) % slideshowContent.length)
      }, 3000)
    }
    return clearIntervalRef
  }, [animationType, slideshowContent.length])

  useEffect(() => {
    clearIntervalRef()
    if (animationType === 'carousel' && slideshowContent.length > 1) {
      intervalRef.current = window.setInterval(() => {
        setCurrentSlide((prev) => (prev + 1) % slideshowContent.length)
      }, 2500)
    }
    return clearIntervalRef
  }, [animationType, slideshowContent.length])

  useEffect(() => {
    clearIntervalRef()
    if (animationType === 'flip' && backContent) {
      intervalRef.current = window.setInterval(() => {
        setIsFlipped((prev) => !prev)
      }, 4000)
    }
    return clearIntervalRef
  }, [animationType, backContent])

  const renderSubTiles = () => {
    if (!subTiles || subTiles.length === 0) return null

    return (
      <div className="grid grid-cols-2 grid-rows-2 gap-1 w-full h-full">
        {subTiles.slice(0, 4).map((subTile, index) => (
          <div
            key={index}
            className="relative overflow-hidden rounded-sm flex items-center justify-center text-white"
            style={{
              backgroundColor: subTile.backgroundColor || 'var(--tile-blue)',
              backgroundImage: subTile.backgroundImage
                ? `url(${subTile.backgroundImage})`
                : undefined,
              backgroundSize: 'cover',
              backgroundPosition: 'center'
            }}
          >
            {subTile.content}
          </div>
        ))}
      </div>
    )
  }

  const renderContent = () => {
    if (subTiles && subTiles.length > 0) {
      return renderSubTiles()
    }

    if (animationType === 'slideshow' && slideshowContent.length > 0) {
      return (
        <div className="relative w-full h-full">
          {slideshowContent.map((slideContent, index) => (
            <div
              key={index}
              className={cn(
                'absolute inset-0 flex items-center justify-center transition-opacity duration-500',
                index === currentSlide ? 'opacity-100' : 'opacity-0'
              )}
            >
              {slideContent}
            </div>
          ))}
        </div>
      )
    }

    if (animationType === 'carousel' && slideshowContent.length > 0) {
      return (
        <div className="relative w-full h-full overflow-hidden">
          <div
            className="flex transition-transform duration-500 ease-out h-full"
            style={{
              transform: `translateX(-${currentSlide * 100}%)`
            }}
          >
            {slideshowContent.map((slideContent, index) => (
              <div
                key={index}
                className="min-w-full h-full flex items-center justify-center"
              >
                {slideContent}
              </div>
            ))}
          </div>
        </div>
      )
    }

    if (animationType === 'flip' && backContent) {
      return (
        <div className="relative w-full h-full tile-container">
          <div
            className={cn(
              'absolute inset-0 flex items-center justify-center tile-face transition-all duration-500',
              isFlipped ? 'opacity-0 rotate-y-180' : 'opacity-100'
            )}
            style={{ backfaceVisibility: 'hidden' }}
          >
            {content}
          </div>
          <div
            className={cn(
              'absolute inset-0 flex items-center justify-center tile-face tile-face-back transition-all duration-500',
              isFlipped ? 'opacity-100' : 'opacity-0'
            )}
            style={{ backfaceVisibility: 'hidden' }}
          >
            {backContent}
          </div>
        </div>
      )
    }

    return content
  }

  const animationClass = () => {
    if (animationType === 'pulse') return 'tile-pulse'
    if (animationType === 'cube') return 'tile-cube'
    return ''
  }

  return (
    <div
      onClick={onClick}
      className={cn(
        'relative overflow-hidden rounded-lg flex items-center justify-center text-white cursor-pointer',
        'shadow-md transition-all',
        sizeClasses[size],
        onClick && 'tile-hover-lift',
        animationClass(),
        className
      )}
      style={{
        backgroundColor: backgroundImage ? undefined : backgroundColor,
        backgroundImage: backgroundImage ? `url(${backgroundImage})` : undefined,
        backgroundSize: 'cover',
        backgroundPosition: 'center'
      }}
    >
      {renderContent()}
    </div>
  )
}
