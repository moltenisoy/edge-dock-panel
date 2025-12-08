import { useEffect, useState, ReactNode, useRef } from 'react'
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

  useEffect(() => {
    if (animationType === 'slideshow' && slideshowContent.length > 1) {
      intervalRef.current = window.setInterval(() => {
        setCurrentSlide((prev) => (prev + 1) % slideshowContent.length)
      }, 5000)
      return () => {
        if (intervalRef.current) clearInterval(intervalRef.current)
      }
    }
  }, [animationType, slideshowContent.length])

  useEffect(() => {
    if (animationType === 'carousel' && slideshowContent.length > 1) {
      intervalRef.current = window.setInterval(() => {
        setCurrentSlide((prev) => (prev + 1) % slideshowContent.length)
      }, 4000)
      return () => {
        if (intervalRef.current) clearInterval(intervalRef.current)
      }
    }
  }, [animationType, slideshowContent.length])

  useEffect(() => {
    if (animationType === 'flip' && backContent) {
      intervalRef.current = window.setInterval(() => {
        setIsFlipped((prev) => !prev)
      }, 6000)
      return () => {
        if (intervalRef.current) clearInterval(intervalRef.current)
      }
    }
  }, [animationType, backContent])

  const renderSubTiles = () => {
    if (!subTiles || subTiles.length === 0) return null

    return (
      <div className="grid grid-cols-2 grid-rows-2 gap-1 w-full h-full p-1">
        {subTiles.slice(0, 4).map((subTile, index) => (
          <div
            key={index}
            className="relative overflow-hidden rounded-sm flex items-center justify-center text-white tile-hover-peek"
            style={{
              backgroundColor: subTile.backgroundColor || 'var(--tile-blue)',
              backgroundImage: subTile.backgroundImage
                ? `url(${subTile.backgroundImage})`
                : undefined,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              willChange: 'transform'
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
              className="absolute inset-0 flex items-center justify-center tile-slideshow-item"
              style={{
                opacity: index === currentSlide ? 1 : 0,
                willChange: 'opacity',
                transition: 'opacity 600ms cubic-bezier(0.4, 0, 0.2, 1)'
              }}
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
              transform: `translate3d(-${currentSlide * 100}%, 0, 0)`,
              willChange: 'transform',
              transition: 'transform 700ms cubic-bezier(0.4, 0, 0.2, 1)'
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

    return <div className="w-full h-full flex items-center justify-center">{content}</div>
  }

  return (
    <div
      onClick={onClick}
      className={cn(
        'tile-base',
        sizeClasses[size],
        onClick && 'tile-hover-peek',
        animationType === 'pulse' && 'tile-pulse-animation',
        animationType === 'cube' && 'tile-cube-animation',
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

