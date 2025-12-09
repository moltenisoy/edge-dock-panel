# Planning Guide

A responsive Windows-inspired live tile dashboard featuring dynamic animated tiles with system integration demos, including recent files, browser history, image galleries, document previews, and folder monitoring with realistic mock data that demonstrates real-world use cases.

**Experience Qualities**: 
1. **System-Integrated** - Tiles display realistic mock data simulating file system, browser history, and folder monitoring features
2. **Live-Updated** - Auto-refreshing tiles simulate real-time file watching and system monitoring
3. **Feature-Rich** - Demonstrates document preview, image galleries, recent files, and browser history integration patterns

**Complexity Level**: Complex Application (advanced functionality, likely with multiple views)
- This is a data-driven tile dashboard with user content management (photos, bookmarks, notes), real-time updates, persistent storage across sessions, file uploads, content preview, and management dialogs for adding/editing/deleting user data.

## Essential Features

### Photo Gallery Tile
- **Functionality**: User uploads photos which are stored persistently and displayed in rotating tile slideshow
- **Purpose**: Showcase personal photos in the dashboard with easy upload and management
- **Trigger**: User clicks "Add Photos" button
- **Progression**: Click add button → File picker opens → Select images → Images uploaded and stored → Tile shows slideshow of photos → Photos cycle every 5s
- **Success criteria**: Images persist between sessions, smooth transitions, supports multiple formats (jpg, png, webp), thumbnail generation

### Bookmarks Manager Tile
- **Functionality**: User adds website bookmarks with titles and URLs, displayed with favicons in rotating tiles
- **Purpose**: Quick access to frequently visited websites with visual recognition via favicons
- **Trigger**: User clicks "Add Bookmark" button
- **Progression**: Click add → Dialog opens → Enter URL and title → Favicon automatically fetched → Bookmark saved → Appears in rotating bookmark tile
- **Success criteria**: Bookmarks persist, favicons display correctly, click opens URL in new tab, can delete bookmarks

### Notes Preview Tile
- **Functionality**: Create and display text notes with scrolling content preview in tile
- **Purpose**: Quick note-taking and viewing directly from dashboard
- **Trigger**: User clicks "Add Note" button
- **Progression**: Click add → Note dialog opens → Type title and content → Save → Note appears in tile with scrolling text → Click to view/edit full note
- **Success criteria**: Notes persist, text scrolls smoothly, supports long content, can edit/delete notes

### Recent Activity Tracker
- **Functionality**: Automatically tracks user interactions (tiles clicked, items added, actions performed) and displays recent activity
- **Purpose**: Show user engagement history and provide quick navigation to recent actions
- **Trigger**: Any user action (upload photo, add bookmark, create note, click tile)
- **Progression**: User performs action → Activity logged with timestamp → Recent activity tile updates → Shows last 10 activities with icons and timestamps
- **Success criteria**: Activities persist, real-time updates, chronological order, includes action type and timestamp

### File Upload Monitor
- **Functionality**: Track all files uploaded to the dashboard (photos, documents) with metadata
- **Purpose**: Provide overview of uploaded content with file names, sizes, and upload times
- **Trigger**: User uploads any file
- **Progression**: File uploaded → Metadata extracted → Added to upload history → Monitor tile shows count and recent uploads
- **Success criteria**: Metadata accurate, shows file size in readable format, displays upload timestamp

### Content Management
- **Functionality**: Each tile type has add/edit/delete capabilities via dialogs
- **Purpose**: Allow users to manage their dashboard content easily
- **Trigger**: Click tile management button or tile itself
- **Progression**: Click manage → Dialog opens with current content → User can add/edit/delete → Changes save → Tile updates immediately
- **Success criteria**: Instant updates, confirmation for delete, validation for inputs, accessible dialogs

## Edge Case Handling
- **No user content** - Empty state messages encourage users to add photos, bookmarks, and notes
- **Large file uploads** - File size validation prevents oversized uploads, shows error messages
- **Invalid URLs** - Bookmark validation ensures proper URL format before saving
- **Corrupted data** - Graceful error handling if stored data is invalid or missing
- **Network failures** - Favicon fetching fails gracefully with fallback icon
- **Small viewports** - Tiles reorganize into single column with reduced sizes on mobile
- **Storage limits** - Warning when approaching storage capacity with option to delete content

## Design Direction
The design should evoke modern Windows 11 aesthetic - clean, colorful, geometric precision with smooth animations and meaningful user content. Tiles should feel personal and valuable, displaying the user's own data. Depth through shadows, 3D transforms, and content-rich tiles creates an engaging, productive dashboard experience.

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
  - Dialog (shadcn) for add/edit content forms (bookmarks, notes)
  - Card (shadcn) as base for tile structure with custom sizing
  - Badge (shadcn) for notification counts and status indicators
  - Button (shadcn) for tile actions and management controls
  - Input & Textarea (shadcn) for bookmark and note forms
  - Label (shadcn) for form field labels
  - ScrollArea (shadcn) for note content preview
  - Alert (shadcn) for error/success messages
  
- **Customizations**: 
  - Custom `<LiveTile />` component with animation engine and user data display
  - Custom photo upload component with drag-and-drop support
  - Custom bookmark manager with favicon fetching
  - Custom note editor with preview mode
  - Custom activity tracker with timeline display
  
- **States**: 
  - Tile: empty / loading / displaying-content / hovered / editing
  - Dialogs: closed / open / submitting / success / error
  - Content: loading / loaded / error / empty
  - Upload: idle / uploading / complete / failed
  
- **Icon Selection**: 
  - Image (Phosphor) for photo gallery tiles
  - BookmarkSimple (Phosphor) for bookmark tiles
  - Note (Phosphor) for note tiles
  - ClockClockwise (Phosphor) for activity tracker
  - UploadSimple (Phosphor) for file upload
  - Plus (Phosphor) for add actions
  - Trash (Phosphor) for delete actions
  - PencilSimple (Phosphor) for edit actions
  
- **Spacing**: 
  - Tile gap: `gap-4` (16px) between tiles in grid
  - Tile padding: `p-6` (24px) for content tiles
  - Dialog padding: `p-6` (24px) with `gap-4` between form fields
  - Grid container: `px-4 py-8` (16px horizontal, 32px vertical)
  
- **Mobile**: 
  - Tiles scale to full width below 768px
  - Dialogs become full-screen sheets on mobile
  - Touch-optimized button sizes (min 44px)
  - Larger tap targets for tile management
  - Simplified animations for performance
