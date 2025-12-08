# Planning Guide

A browser-based auto-hiding edge panel that slides in from configurable screen edges with CSS transform animations, edge hover detection, and automatic hiding after inactivity.

**Experience Qualities**: 
1. **Responsive** - Panel appears instantly on edge hover or hotkey, with smooth 300ms slide animations
2. **Unobtrusive** - Auto-hides after 5 seconds of inactivity to stay out of the way
3. **Flexible** - Configurable dock positions (left, right, top) adapt to user preferences

**Complexity Level**: Light Application (multiple features with basic state)
- This is a focused utility app with interactive panel behavior, edge detection, auto-hide timers, persistent notes, and settings management. It demonstrates advanced UI patterns while maintaining a single-view structure.

## Essential Features

### Edge-Docked Sliding Panel
- **Functionality**: 400px wide (or tall for top) panel that slides in from screen edges
- **Purpose**: Provide quick access to tools/notes without taking permanent screen space
- **Trigger**: Mouse hover at screen edge (within 5px), Ctrl+Space hotkey, or edge tab click
- **Progression**: Hidden off-screen → Edge hover detected OR hotkey pressed → Panel slides in with CSS transform (300ms cubic-bezier ease-out-back) → User interacts → 5 seconds of no activity → Panel slides out
- **Success criteria**: Panel animates smoothly at 60fps, responds within 50ms to triggers, maintains 400px dimension

### Auto-Hide with Inactivity Timer
- **Functionality**: Panel automatically hides after 5 seconds without mouse movement inside panel
- **Purpose**: Keep interface clean by hiding panel when not actively used
- **Trigger**: 5 seconds elapse with no mousemove events, or mouse leaves panel area
- **Progression**: Panel open → User stops interacting → Timer starts → 5 seconds pass → Panel slides out
- **Success criteria**: Timer resets on any mouse movement, closes reliably on mouse leave

### Edge Hover Detection
- **Functionality**: Detects when mouse cursor enters within 5px of screen edge
- **Purpose**: Provide intuitive, no-click access to panel
- **Trigger**: Mouse X/Y coordinates at edge threshold based on dock side
- **Progression**: Mouse anywhere → Moves to screen edge → Edge detection fires → Panel opens
- **Success criteria**: Detects all three edges (left/right/top), works on window resize, no false triggers

### Configurable Dock Side
- **Functionality**: User selects left, right, or top edge for panel docking
- **Purpose**: Accommodate different workflow preferences and screen layouts
- **Trigger**: Settings dialog dropdown selection
- **Progression**: Open settings → Select dock side → Panel position updates → Edge tab moves to new position → Edge detection updates
- **Success criteria**: Panel and tab reposition instantly, transforms adjust correctly for each side

### Persistent Quick Notes
- **Functionality**: Textarea that saves content automatically to key-value storage
- **Purpose**: Quick note-taking without losing data on page refresh
- **Trigger**: User types in textarea
- **Progression**: Open panel → Focus textarea → Type content → Auto-saved on change → Persists across sessions
- **Success criteria**: No data loss, saves within 100ms of typing

## Edge Case Handling
- **Rapid toggling** - Debounce edge detection while panel is animating to prevent flicker
- **Window resize** - Recalculate screen dimensions dynamically to maintain edge detection accuracy
- **Small screens** - Panel remains accessible and doesn't exceed viewport bounds
- **Panel overflow** - Content scrolls internally without breaking layout
- **Multiple monitors** - Edge detection works only within current window bounds (not OS screen edge)

## Design Direction
The design should evoke a sense of futuristic sophistication and technical precision. The panel feels like a hidden interface module that emerges on demand - sleek, translucent, and purposeful. Dark theme with cyan/teal accents creates a "cyberpunk lite" aesthetic that's modern without being overwhelming.

## Color Selection
Dark, technical aesthetic with cool cyan accent and glassmorphic transparency.

- **Primary Color**: Deep navy blue (`oklch(0.25 0.05 250)`) - Conveys technical depth and focus, serves as panel background
- **Secondary Colors**: Darker navy (`oklch(0.18 0.01 250)`) for cards and subtle layering
- **Accent Color**: Bright cyan (`oklch(0.75 0.15 200)`) - High-tech pop for interactive elements and highlights
- **Foreground/Background Pairings**: 
  - Primary navy (`oklch(0.25 0.05 250)`): White text (`oklch(0.98 0 0)`) - Ratio 10.2:1 ✓
  - Accent cyan (`oklch(0.75 0.15 200)`): Dark navy (`oklch(0.18 0.01 250)`) - Ratio 7.8:1 ✓
  - Background gradient (`oklch(0.15-0.20)`): Light gray text (`oklch(0.98 0 0)`) - Ratio 12.1:1 ✓

## Font Selection
Technical yet approachable typefaces that communicate precision and modernity.

- **Typographic Hierarchy**: 
  - H1 (Page Title): Space Grotesk Bold / 48px / tight tracking (-0.02em)
  - H2 (Panel Title): Space Grotesk Bold / 24px / normal tracking
  - Body Text: Space Grotesk Regular / 14px / 1.5 line-height
  - Code/Mono: JetBrains Mono Regular / 12px / for keyboard shortcuts and technical labels
  - Muted Text: Space Grotesk Regular / 12px / reduced opacity (0.6)

## Animations
Animations prioritize performance and clarity over flash - CSS transforms and cubic-bezier timing create smooth, physics-based motion.

**Panel Slide**: 300ms cubic-bezier(0.34, 1.56, 0.64, 1) transform animation creates a satisfying "bounce" without delay
**Backdrop Fade**: 300ms ease-out opacity transition for the overlay
**Edge Tab Hover**: 200ms ease scale and glow on hover for immediate feedback
**Auto-Hide**: Uses same slide animation in reverse for consistency

## Component Selection
- **Components**: 
  - Dialog (shadcn) for settings modal with glassmorphic styling
  - Textarea (shadcn) for notes with custom focus states
  - Switch (shadcn) for boolean settings toggles
  - Slider (shadcn) for animation speed control
  - Select (shadcn) for dock side dropdown
  - Card (shadcn) for information sections and note containers
  - Badge (shadcn) for keyboard shortcut display
  - Separator (shadcn) for visual section breaks
  - Tooltip (shadcn) for edge tab and button hints
  
- **Customizations**: 
  - Custom `.glass-panel` class with backdrop-filter blur and semi-transparent background
  - Custom `.edge-tab` button with fixed positioning and conditional styling per dock side
  - Custom edge detection hook (`useEdgeDetection`) monitors mouse position against screen bounds
  - Custom auto-hide hook (`useAutoHide`) manages inactivity timer with reset on mouse events
  
- **States**: 
  - Panel: hidden (off-screen transform) / open (translateX/Y(0)) / animating (transitioning)
  - Edge tab: visible when panel closed / hidden when panel open
  - Auto-hide timer: idle / counting / reset on mouse activity
  - Settings dialog: closed / open with form controls
  
- **Icon Selection**: 
  - ArrowLeft/Right/Down (Phosphor) for directional edge tab indicators based on dock side
  - X (Phosphor) for close button
  - Gear (Phosphor) for settings access
  - NotePencil (Phosphor) for notes section
  - Keyboard (Phosphor) for shortcuts section
  - Sparkle (Phosphor) for branding/hero icon
  
- **Spacing**: 
  - Panel padding: `p-6` (24px) for breathing room
  - Card gaps: `gap-6` (24px) between grid items
  - Content spacing: `space-y-6` (24px) for vertical rhythm
  - Button gaps: `gap-2` (8px) for toolbar buttons
  - Icon-text gaps: `gap-3` (12px) for visual pairing
  
- **Mobile**: 
  - Panel uses `max-w-[90vw]` to prevent overflow on small screens
  - Edge detection threshold adjusts to remain accessible
  - Touch interactions work for tab click (hover detection less reliable on touch)
  - Settings dialog is responsive with full-width controls
  - Typography scales down slightly for mobile viewports
