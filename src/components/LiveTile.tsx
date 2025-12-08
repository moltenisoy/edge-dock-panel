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
  interval?: number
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
  className,
  interval = 5000
}: LiveTileProps) {
  const [currentSlide, setCurrentSlide] = useState(0)
  const [isFlipped, setIsFlipped] = useState(false)
  const intervalRef = useRef<number | null>(null)
  const tileRef = useRef<HTMLDivElement>(null)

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
      }, interval)
    }
    return clearIntervalRef
  }, [animationType, slideshowContent.length, interval])

  useEffect(() => {
    clearIntervalRef()
    if (animationType === 'carousel' && slideshowContent.length > 1) {
      intervalRef.current = window.setInterval(() => {
        setCurrentSlide((prev) => (prev + 1) % slideshowContent.length)
      }, interval)
    }
    return clearIntervalRef
  }, [animationType, slideshowContent.length, interval])

  useEffect(() => {
    clearIntervalRef()
    if (animationType === 'flip' && backContent) {
      intervalRef.current = window.setInterval(() => {
        setIsFlipped((prev) => !prev)
      }, interval)
    }
    return clearIntervalRef
  }, [animationType, backContent, interval])

  useEffect(() => {
    clearIntervalRef()
    if (animationType === 'cube') {
      intervalRef.current = window.setInterval(() => {
        setIsFlipped((prev) => !prev)
      }, interval)
    }
    return clearIntervalRef
  }, [animationType, interval])

  const renderSubTiles = () => {
    if (!subTiles || subTiles.length === 0) return null

    return (
      <div className="grid grid-cols-2 grid-rows-2 gap-1 w-full h-full p-1">
        {subTiles.slice(0, 4).map((subTile, index) => (
          <div
            key={index}
            className="tile-base tile-hover-peek relative overflow-hidden rounded-sm flex items-center justify-center text-white"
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
                'tile-slideshow-item absolute inset-0 flex items-center justify-center transition-opacity duration-700 ease-in-out',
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
            className="flex h-full"
            style={{
              transform: `translateX(-${currentSlide * 100}%)`,
              transition: 'transform 600ms cubic-bezier(0.4, 0, 0.2, 1)',
              willChange: 'transform'
            }}
          >
            {slideshowContent.map((slideContent, index) => (
              <div
                key={index}
                className="tile-slideshow-item min-w-full h-full flex items-center justify-center flex-shrink-0"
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
        <div className="tile-flip-container">
          <div
            className="tile-flip-inner"
            style={{
              transform: isFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)'
            }}
          >
            <div className="tile-flip-front">
              {content}
            </div>
            <div className="tile-flip-back">
              {backContent}
            </div>
          </div>
        </div>
      )
    }

    if (animationType === 'cube' && backContent) {
      return (
        <div className="tile-flip-container">
          <div
            className="tile-flip-inner"
            style={{
              transform: isFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)'
            }}
          >
            <div className="tile-flip-front">
              {content}
            </div>
            <div className="tile-flip-back">
              {backContent}
            </div>
          </div>
        </div>
      )
    }

    return content
  }

  const animationClass = () => {
    if (animationType === 'pulse') return 'tile-pulse-animation'
    return ''
  }

  return (
    <div
      ref={tileRef}
      onClick={onClick}
      className={cn(
        'tile-base tile-hover-peek',
        sizeClasses[size],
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
