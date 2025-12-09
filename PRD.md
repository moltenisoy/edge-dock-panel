# Planning Guide

A Windows-inspired quick launch sidebar system with live tiles, customizable appearance, and simulated system actions - all within a browser environment.

**Experience Qualities**: 
1. **Polished** - Should feel like a native Windows utility with smooth animations and professional visual design
2. **Responsive** - Real-time updates to settings with instant visual feedback in the live preview
3. **Intuitive** - Drag-and-drop tile management with clear visual hierarchy and familiar interaction patterns

**Complexity Level**: Complex Application (advanced functionality, likely with multiple views)
- Multiple coordinated views (main sidebar, settings panel, live preview)
- Advanced state management for tiles, layout, and appearance
- Real-time synchronization between settings and preview
- Drag-and-drop functionality for tile organization

## Essential Features

**Quick Launch Sidebar**
- Functionality: Collapsible edge-docked panel displaying pinnable action tiles in a grid layout
- Purpose: Provide quick access to simulated system actions and file operations
- Trigger: Keyboard shortcut (Ctrl+Alt+L) or click edge trigger zone
- Progression: User hovers edge → Panel slides in → User clicks tile → Action executes with visual feedback → Panel can stay open or auto-hide
- Success criteria: Panel smoothly animates in/out, tiles are clearly visible and clickable, actions provide immediate feedback

**Pinnable Action Tiles**
- Functionality: Interactive tiles representing different system actions (file operations, volume control, network toggles, custom scripts)
- Purpose: Simulate Windows system shortcuts with visual feedback
- Trigger: Click on tile
- Progression: User clicks tile → Animation plays → Toast notification shows simulated result → Action logged
- Success criteria: Each tile shows appropriate icon, title, and executes with satisfying feedback

**Settings Panel**
- Functionality: Modal dialog with comprehensive customization controls and live preview pane
- Purpose: Allow users to customize sidebar appearance, layout, and behavior in real-time
- Trigger: Settings button in sidebar or keyboard shortcut (Ctrl+Alt+C)
- Progression: User opens settings → Sees current sidebar in live preview → Adjusts controls → Changes instantly reflect in preview and main sidebar → User closes when satisfied
- Success criteria: All settings apply immediately, preview accurately reflects main sidebar, changes persist

**Live Preview Pane**
- Functionality: Miniature replica of the main sidebar showing real-time updates as settings change
- Purpose: Provide instant visual feedback before committing to appearance changes
- Trigger: Automatic when settings panel opens
- Progression: Settings panel opens → Preview shows current state → User adjusts any setting → Preview updates within 100ms → Main sidebar also updates
- Success criteria: Preview is pixel-perfect scaled version, updates are instantaneous, no lag or flicker

**Tile Management System**
- Functionality: Add, remove, reorder, and configure individual tiles
- Purpose: Let users customize which actions appear in their sidebar
- Trigger: "Add Tile" button or right-click context menu on existing tiles
- Progression: User clicks "Add Tile" → Dialog shows available actions → User selects action and configures → Tile appears in sidebar → User can drag to reorder or right-click to delete
- Success criteria: Smooth drag-and-drop, tiles snap to grid, changes persist, visual feedback during drag

## Edge Case Handling

- **Empty Sidebar State**: Show friendly onboarding message with "Add your first tile" prompt and helpful icons
- **Maximum Tiles Reached**: Disable "Add Tile" button with tooltip explaining limit, suggest removing tiles first
- **Invalid Custom Settings**: Validate slider ranges and color inputs, reset to defaults if corrupted data detected
- **Rapid Setting Changes**: Debounce updates to prevent performance issues, queue changes smoothly
- **Sidebar Off-Screen**: Detect viewport changes and reposition sidebar to visible area automatically
- **Conflicting Keyboard Shortcuts**: Show warning if shortcut already in use, suggest alternative

## Design Direction

The design should evoke a modern Windows aesthetic with acrylic blur effects, precise geometric layouts, and satisfying micro-interactions. It should feel native and professional, like a polished system utility rather than a web app.

## Color Selection

Deep, modern color scheme with blue accents reminiscent of Windows 11, high contrast for accessibility, and support for custom theming.

- **Primary Color**: `oklch(0.50 0.20 250)` - Deep vibrant blue representing Windows brand, used for active states and key actions
- **Secondary Colors**: 
  - Card/Panel background `oklch(0.25 0.02 250)` - Dark slate with subtle blue tint for main surfaces
  - Elevated surfaces `oklch(0.30 0.02 250)` - Slightly lighter for hover/active states
- **Accent Color**: `oklch(0.65 0.25 250)` - Bright electric blue for CTAs, focus states, and important UI elements
- **Foreground/Background Pairings**: 
  - Primary Blue `oklch(0.50 0.20 250)`: White text `oklch(0.98 0 0)` - Ratio 5.2:1 ✓
  - Card Background `oklch(0.25 0.02 250)`: Light text `oklch(0.92 0.01 250)` - Ratio 9.8:1 ✓
  - Accent Blue `oklch(0.65 0.25 250)`: Dark text `oklch(0.20 0.02 250)` - Ratio 6.1:1 ✓

## Font Selection

Typography should feel technical and precise, evoking system UI conventions while remaining highly readable at small sizes.

- **Typographic Hierarchy**: 
  - H1 (Panel Title): Space Grotesk Bold/24px/tight letter spacing (-0.02em)
  - H2 (Section Headers): Space Grotesk Semibold/16px/normal spacing
  - Body Text: Inter Regular/14px/1.5 line height
  - Tile Labels: Inter Medium/12px/tight spacing
  - Monospace (System Info): JetBrains Mono Medium/12px for numeric values and codes

## Animations

Animations should be fast and functional, never gratuitous. Use subtle spring physics for natural movement, and ensure all animations serve to communicate state changes or guide attention.

- **Sidebar Slide**: 300ms spring animation (tension: 280, friction: 60) when opening/closing
- **Tile Interactions**: 150ms ease-out scale (1.0 → 1.05) on hover, 100ms scale (1.0 → 0.95) on click
- **Settings Updates**: 200ms ease-in-out transition for all visual property changes
- **Drag Feedback**: Real-time position updates with 100ms spring animation when dropping
- **Success States**: 400ms celebration micro-animation (scale pulse + color flash) when action completes

## Component Selection

- **Components**: 
  - Dialog (Settings Panel): Shadcn Dialog with custom 900x700 size, backdrop blur
  - Button: Shadcn Button with custom variants for tile actions
  - Slider: Shadcn Slider for width, opacity, animation speed controls
  - Select: Shadcn Select for grid columns/rows, dock position
  - Card: Shadcn Card for tiles and settings sections
  - ScrollArea: Shadcn ScrollArea for tile grid and settings content
  - Tabs: Shadcn Tabs for organizing settings into Appearance/Layout/Behavior sections
  - Input: Shadcn Input for custom values and search
  
- **Customizations**: 
  - Custom TileGrid component with drag-and-drop using framer-motion
  - Custom ColorPicker component using native input[type="color"] with Shadcn styling
  - Custom LivePreview component that mirrors main sidebar at 50% scale
  - Custom EdgeTrigger component for detecting hover at screen edges
  
- **States**: 
  - Buttons: Rest (solid bg) → Hover (brightness +10%, lift 2px) → Active (scale 0.95) → Disabled (opacity 50%, no hover)
  - Tiles: Rest → Hover (lift 4px, glow) → Active (scale 0.95, inner shadow) → Dragging (opacity 70%, cursor grabbing)
  - Sidebar: Hidden (translateX -100%) → Visible (translateX 0) → Locked (pin icon changes)
  
- **Icon Selection**: 
  - Folder/File actions: FolderOpen, File, FileText (Phosphor duotone)
  - Volume: SpeakerHigh, SpeakerSlash (Phosphor duotone)
  - Network: AirplaneTilt, WifiHigh (Phosphor duotone)  
  - System: Lightning, Desktop, Terminal (Phosphor duotone)
  - Settings: Gear, Palette, Layout (Phosphor duotone)
  - Actions: Plus, Trash, DotsSixVertical for drag (Phosphor duotone)
  
- **Spacing**: 
  - Container padding: px-6 py-4
  - Tile gaps: gap-3
  - Section spacing: space-y-6
  - Form element spacing: gap-2 for labels/inputs
  
- **Mobile**: 
  - Sidebar takes full screen width on mobile (<768px)
  - Settings dialog becomes full-screen modal
  - Live preview hidden on mobile, direct manipulation only
  - Tile grid switches to single column with larger touch targets (min 44px)
  - Edge trigger disabled, replaced with floating action button
