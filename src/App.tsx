import { useState } from 'react'
import { useKV } from '@github/spark/hooks'
import { LiveTile, TileSize, AnimationType } from './components/LiveTile'
import {
  Calendar,
  Envelope,
  Image as ImageIcon,
  ChartBar,
  Cloud,
  Heart,
  MusicNotes,
  Camera,
  Phone,
  MapPin,
  ChatCircle,
  Bell,
  Sun,
  Moon,
  Star
} from '@phosphor-icons/react'
import { Badge } from './components/ui/badge'
import { toast } from 'sonner'

interface TileConfig {
  id: string
  size: TileSize
  backgroundColor?: string
  backgroundImage?: string
  animationType?: AnimationType
  content?: React.ReactNode
  backContent?: React.ReactNode
  slideshowContent?: React.ReactNode[]
  subTiles?: Array<{
    content: React.ReactNode
    backgroundColor?: string
  }>
  interval?: number
}

function App() {
  const [tiles] = useKV<TileConfig[]>('dashboard-tiles', [
    {
      id: '1',
      size: '2x2',
      backgroundColor: 'var(--tile-purple)',
      animationType: 'pulse',
      content: (
        <div className="flex flex-col items-center justify-center gap-3 p-6">
          <Calendar size={64} weight="duotone" />
          <div className="text-center">
            <div className="text-4xl font-bold font-mono">24</div>
            <div className="text-sm opacity-90">December</div>
          </div>
        </div>
      )
    },
    {
      id: '2',
      size: '1x1',
      backgroundColor: 'var(--tile-blue)',
      animationType: 'flip',
      interval: 4000,
      content: (
        <div className="flex flex-col items-center gap-2">
          <Envelope size={48} weight="duotone" />
          <Badge className="bg-white/20 text-white border-0">12 new</Badge>
        </div>
      ),
      backContent: (
        <div className="flex flex-col items-center gap-2 text-center px-2">
          <div className="text-2xl font-bold">12</div>
          <div className="text-xs">Unread Messages</div>
        </div>
      )
    },
    {
      id: '3',
      size: '2x1',
      backgroundColor: 'var(--tile-green)',
      animationType: 'carousel',
      interval: 4500,
      slideshowContent: [
        (
          <div key="steps" className="flex items-center gap-4 px-6">
            <Heart size={40} weight="duotone" />
            <div>
              <div className="text-2xl font-bold font-mono">10,234</div>
              <div className="text-sm opacity-90">Steps Today</div>
            </div>
          </div>
        ),
        (
          <div key="heart" className="flex items-center gap-4 px-6">
            <Heart size={40} weight="fill" className="text-red-300" />
            <div>
              <div className="text-2xl font-bold font-mono">72</div>
              <div className="text-sm opacity-90">BPM</div>
            </div>
          </div>
        ),
        (
          <div key="calories" className="flex items-center gap-4 px-6">
            <Sun size={40} weight="duotone" />
            <div>
              <div className="text-2xl font-bold font-mono">350</div>
              <div className="text-sm opacity-90">Calories</div>
            </div>
          </div>
        )
      ]
    },
    {
      id: '4',
      size: '1x2',
      backgroundColor: 'var(--tile-orange)',
      animationType: 'slideshow',
      interval: 5000,
      slideshowContent: [
        (
          <div key="photos" className="flex flex-col items-center gap-3">
            <ImageIcon size={56} weight="duotone" />
            <div className="text-sm">Photos</div>
          </div>
        ),
        (
          <div key="camera" className="flex flex-col items-center gap-3">
            <Camera size={56} weight="duotone" />
            <div className="text-sm">Take Photo</div>
          </div>
        ),
        (
          <div key="count" className="flex flex-col items-center gap-3">
            <div className="text-3xl font-bold font-mono">1,234</div>
            <div className="text-xs">Total Photos</div>
          </div>
        )
      ]
    },
    {
      id: '5',
      size: '1x1',
      backgroundColor: 'var(--tile-pink)',
      animationType: 'pulse',
      content: (
        <div className="flex flex-col items-center gap-2">
          <MusicNotes size={48} weight="duotone" />
          <div className="text-xs">Playing</div>
        </div>
      )
    },
    {
      id: '6',
      size: '2x1',
      animationType: 'none',
      subTiles: [
        {
          content: (
            <div className="flex flex-col items-center gap-1">
              <Phone size={24} weight="duotone" />
              <div className="text-[10px]">Calls</div>
            </div>
          ),
          backgroundColor: 'var(--tile-cyan)'
        },
        {
          content: (
            <div className="flex flex-col items-center gap-1">
              <ChatCircle size={24} weight="duotone" />
              <div className="text-[10px]">Messages</div>
            </div>
          ),
          backgroundColor: 'var(--tile-blue)'
        },
        {
          content: (
            <div className="flex flex-col items-center gap-1">
              <MapPin size={24} weight="duotone" />
              <div className="text-[10px]">Maps</div>
            </div>
          ),
          backgroundColor: 'var(--tile-green)'
        },
        {
          content: (
            <div className="flex flex-col items-center gap-1">
              <Bell size={24} weight="duotone" />
              <div className="text-[10px]">Alerts</div>
            </div>
          ),
          backgroundColor: 'var(--tile-orange)'
        }
      ]
    },
    {
      id: '7',
      size: '1x1',
      backgroundColor: 'var(--tile-yellow)',
      animationType: 'flip',
      interval: 6000,
      content: (
        <div className="flex flex-col items-center gap-2">
          <Sun size={48} weight="duotone" />
          <div className="text-xs font-bold">72°F</div>
        </div>
      ),
      backContent: (
        <div className="flex flex-col items-center gap-1 text-center px-2">
          <Moon size={32} weight="duotone" />
          <div className="text-xs">Clear Night</div>
          <div className="text-xs font-bold">58°F</div>
        </div>
      )
    },
    {
      id: '8',
      size: '4x2',
      backgroundColor: 'var(--tile-purple)',
      animationType: 'none',
      content: (
        <div className="flex items-center justify-between w-full px-8">
          <div className="flex flex-col gap-2">
            <div className="text-3xl font-bold">Dashboard Stats</div>
            <div className="text-sm opacity-90">All systems operational</div>
          </div>
          <div className="flex gap-6">
            <div className="text-center">
              <div className="text-4xl font-bold font-mono">98%</div>
              <div className="text-xs opacity-80">Uptime</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold font-mono">24</div>
              <div className="text-xs opacity-80">Tiles</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold font-mono">5</div>
              <div className="text-xs opacity-80">Animations</div>
            </div>
          </div>
        </div>
      )
    },
    {
      id: '9',
      size: '1x1',
      backgroundColor: 'var(--tile-red)',
      animationType: 'pulse',
      content: (
        <div className="flex flex-col items-center gap-2">
          <ChartBar size={48} weight="duotone" />
          <div className="text-xs">Analytics</div>
        </div>
      )
    },
    {
      id: '10',
      size: '2x1',
      backgroundColor: 'var(--tile-cyan)',
      animationType: 'flip',
      interval: 5500,
      content: (
        <div className="flex items-center gap-4 px-6">
          <Cloud size={48} weight="duotone" />
          <div>
            <div className="text-2xl font-bold">Cloud</div>
            <div className="text-xs opacity-90">Storage: 45GB / 100GB</div>
          </div>
        </div>
      ),
      backContent: (
        <div className="flex flex-col items-center justify-center gap-2 px-4">
          <div className="text-3xl font-bold font-mono">45%</div>
          <div className="text-xs text-center">Used Storage</div>
        </div>
      )
    },
    {
      id: '11',
      size: '1x2',
      backgroundColor: 'var(--tile-pink)',
      animationType: 'cube',
      interval: 7000,
      content: (
        <div className="flex flex-col items-center gap-3">
          <Star size={56} weight="duotone" />
          <div className="text-sm">Favorites</div>
          <div className="text-2xl font-bold font-mono">42</div>
        </div>
      ),
      backContent: (
        <div className="flex flex-col items-center gap-3">
          <Star size={56} weight="fill" />
          <div className="text-sm">Most Recent</div>
          <div className="text-xs">Updated 2h ago</div>
        </div>
      )
    },
    {
      id: '12',
      size: '1x1',
      backgroundColor: 'var(--tile-green)',
      animationType: 'none',
      content: (
        <div className="flex flex-col items-center gap-2">
          <ImageIcon size={48} weight="duotone" />
          <div className="text-xs">Gallery</div>
        </div>
      )
    }
  ])

  const handleTileClick = (id: string) => {
    toast.success(`Tile ${id} clicked!`)
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
        <div className="mb-8 lg:mb-12">
          <h1 className="text-4xl lg:text-5xl font-bold tracking-tight mb-3">
            Live Tiles Dashboard
          </h1>
          <p className="text-muted-foreground text-lg">
            Hardware-accelerated 3D animations with CSS transforms, 60fps performance
          </p>
        </div>

        <div className="flex flex-wrap gap-4 items-start justify-start">
          {tiles?.map((tile) => (
            <LiveTile
              key={tile.id}
              size={tile.size}
              backgroundColor={tile.backgroundColor}
              backgroundImage={tile.backgroundImage}
              animationType={tile.animationType}
              content={tile.content}
              backContent={tile.backContent}
              slideshowContent={tile.slideshowContent}
              subTiles={tile.subTiles}
              interval={tile.interval}
              onClick={() => handleTileClick(tile.id)}
            />
          ))}
        </div>

        <div className="mt-12 grid md:grid-cols-2 lg:grid-cols-3 gap-4 max-w-5xl">
          <div className="p-6 rounded-lg bg-card border border-border">
            <div className="text-sm font-semibold mb-2 text-primary">3D Flip (CSS Transform)</div>
            <p className="text-xs text-muted-foreground">
              Hardware-accelerated rotateY(180deg) with backface-visibility. Flips between front/back faces every 4-6s
            </p>
          </div>
          <div className="p-6 rounded-lg bg-card border border-border">
            <div className="text-sm font-semibold mb-2 text-primary">Slideshow (Fade)</div>
            <p className="text-xs text-muted-foreground">
              Smooth opacity transitions between content items. 700ms crossfade every 5s with GPU acceleration
            </p>
          </div>
          <div className="p-6 rounded-lg bg-card border border-border">
            <div className="text-sm font-semibold mb-2 text-primary">Carousel (Slide)</div>
            <p className="text-xs text-muted-foreground">
              translate3d horizontal slides with transform. 600ms easing every 4.5s using will-change optimization
            </p>
          </div>
          <div className="p-6 rounded-lg bg-card border border-border">
            <div className="text-sm font-semibold mb-2 text-primary">Cube (3D Rotation)</div>
            <p className="text-xs text-muted-foreground">
              3D perspective transform with preserve-3d. Smooth 180deg Y-axis rotation every 7s
            </p>
          </div>
          <div className="p-6 rounded-lg bg-card border border-border">
            <div className="text-sm font-semibold mb-2 text-primary">Pulse Animation</div>
            <p className="text-xs text-muted-foreground">
              Continuous scale(1.03) breathing effect with 3s cycle. Zero layout thrashing via transform-only
            </p>
          </div>
          <div className="p-6 rounded-lg bg-card border border-border">
            <div className="text-sm font-semibold mb-2 text-primary">Hover Peek (scale 1.1)</div>
            <p className="text-xs text-muted-foreground">
              translate3d + scale(1.1) + enhanced shadow on hover. 200ms cubic-bezier for buttery smooth interaction
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default App
