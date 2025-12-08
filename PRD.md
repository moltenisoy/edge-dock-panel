# Planning Guide

A responsive Windows-inspired live tile dashboard featuring dynamic animated tiles with masonry layout, supporting multiple sizes and animation types for a modern, engaging interface.

**Experience Qualities**: 
1. **Dynamic** - Tiles animate with smooth flips, slides, and transitions creating a lively, engaging dashboard
2. **Organized** - Clean masonry grid adapts fluidly to different tile sizes while maintaining visual harmony
3. **Playful** - Colorful tiles with varied animations create delight and personality without overwhelming

**Complexity Level**: Light Application (multiple features with basic state)
- This is a tile-based dashboard with configurable tile components, multiple animation types, size variations, and responsive grid layout. It focuses on visual presentation and smooth animations while maintaining straightforward state management.

## Essential Features

### Live Tile Component
- **Functionality**: Animated tile component with configurable size, colors, images, and animation types
- **Purpose**: Create visually engaging dashboard elements that can display dynamic content
- **Trigger**: Component mounts with specified props
- **Progression**: Tile renders → Animation begins (flip/slideshow/carousel/cube/pulse) → Loops continuously → User can click for interaction
- **Success criteria**: Smooth 60fps animations, clean transitions between animation states, no visual glitches

### Masonry Grid Layout
- **Functionality**: CSS Grid-based responsive layout that arranges tiles of varying sizes efficiently
- **Purpose**: Create an organized, Windows Start-like visual hierarchy with tiles of different proportions
- **Trigger**: Page load with tile data
- **Progression**: Load tile configuration → Calculate grid positions → Render tiles in masonry pattern → Adapt on window resize
- **Success criteria**: No overlapping tiles, efficient space usage, smooth responsive behavior, maintains alignment

### Multiple Tile Sizes
- **Functionality**: Support 1x1 (120x120), 2x1 (250x120), 1x2 (120x250), 2x2 (250x250), 4x2 (510x250) tile sizes
- **Purpose**: Create visual variety and hierarchy like Windows Start menu
- **Trigger**: Tile component receives size prop
- **Progression**: Render with size prop → Apply dimensions → Position in grid with correct span
- **Success criteria**: Exact pixel dimensions, proper grid spanning, maintains aspect ratio

### Sub-Tile Grid Support
- **Functionality**: Optional 2x2 grid inside a single tile showing 4 mini-tiles
- **Purpose**: Display multiple related pieces of information within one tile unit
- **Trigger**: Tile component receives subTiles array prop
- **Progression**: Parent tile renders → Split into 4 equal quadrants → Each sub-tile displays independently with mini content
- **Success criteria**: Clean 2x2 division, proportional mini-tiles, no spacing issues

### Animation Types
- **Functionality**: Five animation types (flip, slideshow, carousel, cube, pulse) for tile content
- **Purpose**: Create visual interest and dynamic content display
- **Trigger**: Animation type prop determines behavior
- **Progression**: 
  - **Flip**: Rotates on Y-axis showing back content → Returns to front → Repeats every 4s
  - **Slideshow**: Fades between multiple images/content → Cycles through array → Loops
  - **Carousel**: Slides horizontally through content → Infinite horizontal scroll
  - **Cube**: 3D cube rotation effect between 4 sides → Rotates 90° on X/Y axis
  - **Pulse**: Subtle scale and glow animation → Breathes in/out → Continuous
- **Success criteria**: Smooth transforms, proper timing, no content flash, hardware-accelerated

## Edge Case Handling
- **Small viewports** - Tiles scale down proportionally while maintaining grid structure
- **Missing content** - Tiles show placeholder color/pattern when no image provided
- **Long animation arrays** - Slideshow/carousel handle any number of content items efficiently
- **Grid overflow** - Auto-wrapping tiles create new rows as needed
- **Rapid resize** - Debounced grid recalculation prevents layout thrashing

## Design Direction
The design should evoke modern Windows aesthetic - clean, colorful, geometric precision with smooth animations. Tiles should feel tactile and interactive with depth created through shadows and 3D transforms. Vibrant but harmonious color palette creates energy without chaos.

## Color Selection
Vibrant, saturated colors with strong personality reminiscent of Windows 11/10 Metro design.

- **Primary Color**: Deep purple (`oklch(0.45 0.18 300)`) - Modern, sophisticated base for main tiles
- **Secondary Colors**: Bright colors for tile variety:
  - Electric blue (`oklch(0.55 0.25 250)`)
  - Vibrant orange (`oklch(0.65 0.20 40)`)
  - Fresh green (`oklch(0.60 0.20 140)`)
  - Hot pink (`oklch(0.60 0.25 340)`)
- **Accent Color**: Sunny yellow (`oklch(0.75 0.18 90)`) - Attention-grabbing for interactive states
- **Foreground/Background Pairings**: 
  - Purple tiles (`oklch(0.45 0.18 300)`): White text (`oklch(0.98 0 0)`) - Ratio 6.8:1 ✓
  - Blue tiles (`oklch(0.55 0.25 250)`): White text (`oklch(0.98 0 0)`) - Ratio 5.2:1 ✓
  - Background (`oklch(0.96 0 0)`): Dark text (`oklch(0.25 0 0)`) - Ratio 12.5:1 ✓

## Font Selection
Clean, modern sans-serif with geometric precision that complements the tile aesthetic.

- **Typographic Hierarchy**: 
  - H1 (Dashboard Title): Bricolage Grotesque Bold / 48px / tight tracking (-0.01em)
  - H2 (Tile Titles): Bricolage Grotesque SemiBold / 20px / normal tracking
  - Body Text (Tile Content): Space Grotesk Regular / 16px / 1.4 line-height
  - Small Text (Tile Details): Space Grotesk Regular / 13px / 1.3 line-height
  - Numeric (Counters): JetBrains Mono Medium / 32px / tabular numbers

## Animations

**Flip Animation**: 600ms cubic-bezier(0.4, 0.0, 0.2, 1) rotateY transform with backface-visibility for card-flip effect
**Slideshow**: 400ms ease-in-out opacity crossfade between content with 3s display time
**Carousel**: 500ms ease-out translateX with smooth infinite scroll
**Cube**: 800ms cubic-bezier(0.65, 0.0, 0.35, 1) rotate3d transforms for 3D cube rotation
**Pulse**: 2s ease-in-out scale(1.02) + subtle box-shadow glow, infinite alternate
**Tile Hover**: 200ms ease scale(1.02) + elevated shadow for tactile feedback

## Component Selection
- **Components**: 
  - Card (shadcn) as base for tile structure with custom sizing
  - Badge (shadcn) for tile labels and notification counts
  - Avatar (shadcn) for profile tiles and contact tiles
  - No dialog/modal components - focus on tile grid experience
  
- **Customizations**: 
  - Custom `<LiveTile />` component with animation engine and size variants
  - Custom `.tile-flip`, `.tile-slideshow`, `.tile-carousel`, `.tile-cube`, `.tile-pulse` animation classes
  - Custom grid layout utility that calculates optimal masonry positioning
  - Custom `useTileAnimation` hook managing animation state and timing
  
- **States**: 
  - Tile: idle / animating / hovered / pressed
  - Animation cycle: content-a / transitioning / content-b / transitioning (varies by type)
  - Grid: loading / rendered / resizing
  
- **Icon Selection**: 
  - Phosphor duotone icons for tile content (Calendar, Envelope, Image, ChartBar, Cloud, etc.)
  - Large 48px icons for 1x1 tiles
  - Smaller 32px icons for sub-tiles
  
- **Spacing**: 
  - Tile gap: `gap-4` (16px) between tiles in grid
  - Tile padding: `p-4` (16px) for 1x1, `p-6` (24px) for larger tiles
  - Sub-tile gap: `gap-1` (4px) between mini tiles
  - Grid container: `p-8` (32px) overall padding
  
- **Mobile**: 
  - Tiles scale to single column below 640px with full width
  - Animation complexity reduces (disable cube, simplify to fade)
  - Touch interactions for tile clicks
  - Smaller base tile size (100x100 instead of 120x120)
  - Grid gap reduces to `gap-2` (8px) on mobile
