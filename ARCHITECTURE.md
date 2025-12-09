# QuickLaunch Architecture Documentation

## System Overview

QuickLaunch is a Windows desktop application that provides quick access to system actions via a sidebar with customizable tiles. This document describes the current web implementation architecture and how it maps to a native Windows Python application.

---

## Current Web Implementation (React/TypeScript)

### Technology Stack
- **Framework**: React 19.2.0 with TypeScript
- **Build Tool**: Vite 7.2.6
- **UI Components**: Shadcn v4 (Radix UI primitives)
- **Styling**: Tailwind CSS 4.1.17
- **State Management**: React hooks + KV store persistence
- **Icons**: Phosphor Icons React
- **Animations**: Framer Motion
- **Notifications**: Sonner

### Component Architecture

```
App.tsx (Root)
├── QuickLaunchSidebar
│   ├── QuickLaunchTile[] (grid of tiles)
│   ├── Settings Button
│   └── Add Tile Button
├── EdgeTrigger (mouse detection)
├── AddTileDialog
├── SettingsPanel
│   ├── GridEditor (visual tile reordering)
│   └── Settings Forms
└── Toast Notifications (Sonner)
```

### Data Flow

```
User Interaction
    ↓
Component Event Handler
    ↓
State Update (useState/useKV)
    ↓
Re-render affected components
    ↓
Persist to KV store (if using useKV)
```

### Key Files

| File | Purpose | Lines |
|------|---------|-------|
| `App.tsx` | Main application logic, state management | 286 |
| `QuickLaunchSidebar.tsx` | Sidebar container component | ~200 |
| `QuickLaunchTile.tsx` | Individual tile component | ~100 |
| `AddTileDialog.tsx` | Tile creation dialog | ~150 |
| `SettingsPanel.tsx` | Settings configuration UI | ~250 |
| `GridEditor.tsx` | Visual tile reordering interface | ~200 |
| `EdgeTrigger.tsx` | Mouse edge detection component | ~80 |
| `types/index.ts` | TypeScript type definitions | ~50 |

---

## Python Windows Implementation Architecture

### Technology Stack Mapping

| Web | Windows Python | Reason |
|-----|----------------|--------|
| React | PyQt6 | Native-looking GUI with excellent Windows integration |
| TypeScript | Python 3.10+ with type hints | Static typing for reliability |
| Tailwind CSS | PyQt6 QSS (stylesheets) | Similar utility-based styling |
| KV Store | SQLite + JSON | Local database for tiles, JSON for settings |
| Framer Motion | QPropertyAnimation | Native Qt animations |
| Sonner | win10toast | Windows native notifications |

### System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                      QuickLaunch App                        │
├─────────────────────────────────────────────────────────────┤
│  ┌───────────────┐  ┌──────────────┐  ┌─────────────────┐  │
│  │ System Tray   │  │   Sidebar    │  │    Dialogs      │  │
│  │    Icon       │  │   Window     │  │ (Add/Settings)  │  │
│  └───────┬───────┘  └──────┬───────┘  └────────┬────────┘  │
│          │                 │                    │           │
│          └─────────────────┴────────────────────┘           │
│                            │                                │
│  ┌─────────────────────────┴──────────────────────────┐    │
│  │           Application Controller                    │    │
│  │         (main.py - QuickLaunchApp)                  │    │
│  └─────────────────────┬────────────────────────────┬─┘    │
│                        │                            │       │
│  ┌─────────────────────┴──────────┐  ┌──────────────┴────┐ │
│  │       Core Managers            │  │  Background Tasks │ │
│  ├────────────────────────────────┤  ├───────────────────┤ │
│  │ • TileManager (CRUD)           │  │ • EdgeDetector    │ │
│  │ • SettingsManager (config)     │  │ • KeyboardHandler │ │
│  │ • ThemeManager (styling)       │  │                   │ │
│  │ • ActionExecutor (commands)    │  │                   │ │
│  └────────────┬───────────────────┘  └───────────────────┘ │
│               │                                             │
│  ┌────────────┴──────────────────────────────────────────┐ │
│  │              Data & System Layer                      │ │
│  ├───────────────────────────────────────────────────────┤ │
│  │ • SQLite Database (tiles)                             │ │
│  │ • JSON Files (settings)                               │ │
│  │ • Windows API (system integration)                    │ │
│  └───────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────┘
```

### Process Flow

#### 1. Application Startup

```
main.py
  ├─ Create single-instance lock
  ├─ Load settings from %APPDATA%/QuickLaunch/settings.json
  ├─ Initialize SQLite database
  ├─ Create system tray icon
  ├─ Start EdgeDetector thread
  ├─ Register keyboard shortcuts
  └─ Enter Qt event loop
```

#### 2. Showing Sidebar

```
Trigger (edge hover OR keyboard shortcut)
  ↓
EdgeDetector.triggered signal / KeyboardHandler callback
  ↓
QuickLaunchApp.show_sidebar()
  ↓
Create SidebarWindow (if not exists)
  ├─ Apply acrylic blur (DWM API)
  ├─ Position at screen edge
  ├─ Load tiles from TileManager
  ├─ Create TileWidget for each tile
  └─ Render in grid layout
  ↓
SidebarWindow.show_animated()
  └─ QPropertyAnimation (slide in)
```

#### 3. Executing a Tile Action

```
User clicks TileWidget
  ↓
TileWidget.clicked signal
  ↓
TileWidget.execute_action()
  ↓
ActionExecutor.[action_method]()
  ├─ Call Windows API
  ├─ Show toast notification
  └─ Return result
  ↓
TileWidget.animate_success()
  └─ Scale pulse animation
```

#### 4. Adding a Tile

```
User clicks "Add Tile" button
  ↓
Open AddTileDialog
  ↓
User fills form and clicks "Add"
  ↓
AddTileDialog.tile_added signal
  ↓
TileManager.add_tile(new_tile)
  ├─ INSERT into SQLite
  └─ Commit transaction
  ↓
SidebarWindow.refresh_tiles()
  └─ Reload and redraw grid
```

#### 5. Modifying Settings

```
User opens SettingsDialog
  ↓
User modifies settings
  ↓
User clicks "Save"
  ↓
SettingsDialog.settings_changed signal
  ↓
SettingsManager.update(**new_settings)
  ├─ Update Settings object
  └─ Save to JSON file
  ↓
Apply settings to components
  ├─ SidebarWindow.apply_settings()
  ├─ EdgeDetector.set_dock_position()
  └─ KeyboardHandler.update_hotkeys()
```

---

## Module Responsibilities

### Core Application (main.py)

**Responsibilities**:
- Application lifecycle management
- Component coordination
- System tray integration
- Global event handling

**Dependencies**:
- All manager classes
- PyQt6 core modules
- Windows system APIs

**Key Classes**:
- `QuickLaunchApp`: Main application controller

### Data Layer

#### TileManager (tile_manager.py)

**Responsibilities**:
- Tile CRUD operations
- Data persistence (SQLite)
- Tile ordering logic
- Import/export functionality

**Database Schema**:
```sql
CREATE TABLE tiles (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    action_type TEXT NOT NULL,
    icon TEXT NOT NULL,
    color TEXT NOT NULL,
    tile_order INTEGER NOT NULL,
    custom_script TEXT,
    file_path TEXT,
    created_at INTEGER NOT NULL
);

CREATE INDEX idx_tile_order ON tiles(tile_order);
```

#### SettingsManager (settings_manager.py)

**Responsibilities**:
- Settings persistence (JSON)
- Settings validation
- Default configuration
- Settings migration

**Settings File Location**:
```
%APPDATA%/QuickLaunch/settings.json
```

### UI Layer

#### SidebarWindow (sidebar.py)

**Responsibilities**:
- Main UI container
- Acrylic blur effect
- Tile grid layout
- Animations (show/hide)
- Position management

**Key Features**:
- Frameless window
- Always on top
- Transparent background
- Custom painting
- Drag detection (for auto-hide)

#### UI Components (ui_components.py)

**Components**:
1. **TileWidget**: Individual tile button
2. **AddTileDialog**: Create new tile
3. **SettingsDialog**: Configure app settings
4. **ColorPicker**: Custom color selection
5. **IconPicker**: Icon selection grid

### Action Layer

#### ActionExecutor (action_executor.py)

**Responsibilities**:
- Execute system commands
- Windows API integration
- Error handling
- Success notifications

**Action Categories**:
1. **Audio**: Volume control, mute
2. **Network**: WiFi, Bluetooth, airplane mode
3. **Display**: Brightness, night light
4. **System**: Screenshot, lock, animations
5. **Files**: Open files/folders
6. **Custom**: PowerShell/batch scripts

**Required Windows APIs**:
- `pycaw`: Audio control
- `wmi`: Network adapters
- `win32api`: Registry, system info
- `subprocess`: Script execution

### Background Services

#### EdgeDetector (edge_detector.py)

**Responsibilities**:
- Monitor mouse position
- Detect edge trigger
- Apply delay threshold
- Emit trigger signal

**Implementation**:
- QThread for background operation
- 50ms polling interval
- Configurable trigger zone size
- Debounce logic

#### KeyboardHandler (keyboard_handler.py)

**Responsibilities**:
- Register global hotkeys
- Handle hotkey events
- Manage hotkey conflicts
- Cleanup on exit

**Implementation**:
- Uses `keyboard` library for global hooks
- Alternative: Win32 API for more control
- Validates hotkey combinations
- Thread-safe callback execution

### System Integration

#### WindowsAPI (windows_api.py)

**Responsibilities**:
- Windows API wrappers
- Acrylic blur (DWM)
- Registry operations
- System information
- Toast notifications

**Key APIs**:
```python
# Acrylic blur
SetWindowCompositionAttribute()

# Registry
OpenKey(), SetValueEx(), QueryValueEx()

# System
LockWorkStation(), GetSystemMetrics()

# Notifications
ToastNotifier.show_toast()
```

### Styling Layer

#### ThemeManager (theme_manager.py)

**Responsibilities**:
- Color palette management
- QSS stylesheet generation
- Theme presets
- Color utilities

**Theme Structure**:
```python
Theme {
    background: str      # Main background
    foreground: str      # Text color
    primary: str         # Accent color
    secondary: str       # Secondary background
    accent: str          # Highlights
    muted: str           # Muted text
    border: str          # Borders
    tile_colors: dict    # Predefined tile colors
}
```

---

## Data Models

### Tile

```python
@dataclass
class Tile:
    id: str                      # UUID
    title: str                   # Display name
    action_type: str             # Action identifier
    icon: str                    # Emoji or icon code
    color: str                   # Hex color
    order: int                   # Sort order
    custom_script: Optional[str] # For custom-script type
    file_path: Optional[str]     # For file/folder types
    created_at: int              # Unix timestamp
```

### Settings

```python
@dataclass
class Settings:
    # Appearance
    width: int                   # Sidebar width (px)
    background_color: str        # RGBA color
    acrylic_opacity: float       # 0.0 - 1.0
    background_image: Optional[str]  # Image path
    
    # Layout
    grid_columns: int            # Columns in grid
    grid_rows: int               # Rows in grid
    tile_size: int               # Tile size (px)
    
    # Behavior
    animation_speed: int         # Animation duration (ms)
    dock_position: str           # left/right/top/bottom
    auto_hide: bool              # Auto-hide on click outside
    show_labels: bool            # Show tile labels
    
    # Triggers
    edge_trigger_size: int       # Edge zone size (px)
    edge_trigger_delay: int      # Delay before trigger (ms)
    
    # Shortcuts
    keyboard_shortcuts: Dict[str, str]  # Action -> hotkey
```

---

## Communication Patterns

### Event-Driven Architecture

The application uses Qt's signal-slot mechanism for communication:

```python
# Example: Tile execution flow

# 1. TileWidget emits signal
class TileWidget(QPushButton):
    executed = pyqtSignal(str)  # tile_id
    
    def mousePressEvent(self, event):
        self.executed.emit(self.tile.id)

# 2. SidebarWindow connects signal
sidebar = SidebarWindow()
tile_widget.executed.connect(sidebar.on_tile_executed)

# 3. Handler executes action
def on_tile_executed(self, tile_id):
    tile = self.tile_manager.get_tile(tile_id)
    self.action_executor.execute(tile)
```

### Thread Communication

Background threads communicate via signals:

```python
# EdgeDetector thread
class EdgeDetector(QThread):
    triggered = pyqtSignal()
    
    def run(self):
        while self.running:
            if self.check_trigger():
                self.triggered.emit()
            time.sleep(0.05)

# Main thread connects
edge_detector.triggered.connect(app.show_sidebar)
```

---

## State Management

### Application State

Managed by `QuickLaunchApp`:
- Sidebar visibility
- Current settings
- Dialog states

### Persistent State

#### Tiles (SQLite)
- Primary key: UUID
- Indexed by: `tile_order`
- CRUD via TileManager
- Transactions for atomicity

#### Settings (JSON)
- Single file: `settings.json`
- Atomic writes (temp file + rename)
- Schema versioning for migrations
- Defaults for missing fields

### Transient State

- Mouse position (EdgeDetector)
- Animation states (QPropertyAnimation)
- Dialog inputs (temporary)
- Notification queue (in-memory)

---

## Error Handling Strategy

### Error Categories

1. **User Errors**: Invalid inputs, missing files
   - Show dialog with clear message
   - Allow correction without data loss

2. **Permission Errors**: Admin required
   - Show toast notification
   - Offer to restart as admin

3. **System Errors**: API failures
   - Log to file
   - Show generic error to user
   - Graceful degradation

4. **Fatal Errors**: Database corruption
   - Backup data
   - Attempt recovery
   - Reset to defaults if needed

### Error Handling Pattern

```python
def safe_execute(action_func):
    """Decorator for safe action execution"""
    def wrapper(*args, **kwargs):
        try:
            result = action_func(*args, **kwargs)
            show_success_notification()
            return result
        except PermissionError:
            show_error_dialog("Permission denied. Run as administrator.")
        except FileNotFoundError as e:
            show_error_dialog(f"File not found: {e.filename}")
        except Exception as e:
            logger.error(f"Unexpected error in {action_func.__name__}", exc_info=True)
            show_error_dialog("An unexpected error occurred.")
        return None
    return wrapper

@safe_execute
def execute_action(tile):
    # Action logic here
    pass
```

---

## Performance Considerations

### Optimization Strategies

1. **Lazy Loading**
   - Import heavy modules only when needed
   - Delay ActionExecutor initialization

2. **Caching**
   - Cache tile list (invalidate on change)
   - Cache settings in memory
   - Reuse QPixmap for icons

3. **Database**
   - Connection pooling
   - Prepared statements
   - Batch operations for bulk changes

4. **UI Rendering**
   - Hardware acceleration for animations
   - Limit repaint regions
   - Use QPixmapCache for icons

5. **Threading**
   - Edge detection in background thread
   - Async action execution (when possible)
   - QTimer for periodic tasks (not tight loops)

### Memory Management

```python
# Cleanup when sidebar hidden
def hide_sidebar(self):
    self.sidebar.hide()
    
    # Release resources
    self.sidebar.clear_tile_cache()
    
    # Optional: Delete window to free memory
    if self.settings.aggressive_memory_management:
        self.sidebar.deleteLater()
        self.sidebar = None
```

---

## Security Considerations

### Script Execution

```python
def execute_custom_script(self, script):
    # 1. Warn user
    reply = QMessageBox.warning(
        None,
        "Execute Custom Script?",
        f"Are you sure you want to execute:\n\n{script[:100]}...",
        QMessageBox.Yes | QMessageBox.No
    )
    
    if reply == QMessageBox.No:
        return
    
    # 2. Sanitize input (basic)
    # Note: Full sandboxing is complex
    
    # 3. Execute with timeout
    try:
        result = subprocess.run(
            ["powershell", "-Command", script],
            capture_output=True,
            timeout=30,  # 30 second timeout
            text=True
        )
        return result.stdout
    except subprocess.TimeoutExpired:
        raise TimeoutError("Script execution timed out")
```

### Registry Access

```python
def safe_registry_write(key_path, value_name, value):
    # Only allow HKEY_CURRENT_USER (no system-wide changes)
    if not key_path.startswith("HKCU:") and \
       not key_path.startswith("Software\\"):
        raise PermissionError("Only HKCU registry access allowed")
    
    # Write to registry
    return write_registry(key_path, value_name, value)
```

---

## Testing Strategy

### Unit Tests

Test individual components in isolation:

```python
class TestTileManager(unittest.TestCase):
    def setUp(self):
        self.manager = TileManager(":memory:")
    
    def test_add_tile(self):
        tile = Tile.create_new("Test", "volume-up", "🔊", "#FF0000", 0)
        self.manager.add_tile(tile)
        self.assertEqual(len(self.manager.get_tiles()), 1)
```

### Integration Tests

Test component interactions:

```python
class TestActionExecution(unittest.TestCase):
    def test_tile_execution_flow(self):
        # Create tile
        tile = Tile(...)
        self.manager.add_tile(tile)
        
        # Execute action
        result = self.executor.execute(tile)
        
        # Verify result
        self.assertTrue(result.success)
```

### Manual Tests

- [ ] Edge detection works on all screen edges
- [ ] Keyboard shortcuts don't conflict
- [ ] Acrylic blur renders correctly
- [ ] All actions execute successfully
- [ ] Settings persist after restart
- [ ] Animations are smooth (no jank)
- [ ] Works on multi-monitor setup
- [ ] High DPI displays render correctly

---

## Deployment Architecture

### Build Process

```
Source Code
    ↓
PyInstaller
    ├─ Collect dependencies
    ├─ Bundle Python runtime
    ├─ Embed resources
    └─ Create executable
    ↓
QuickLaunch.exe (single file)
    ↓
Optional: Create installer (NSIS/Inno Setup)
```

### File Structure (Deployed)

```
C:\Program Files\QuickLaunch\
├─ QuickLaunch.exe
├─ icon.ico
├─ README.txt
└─ LICENSE.txt

%APPDATA%\QuickLaunch\
├─ settings.json
├─ quicklaunch.db
└─ quicklaunch.log
```

### Auto-Update (Optional)

```python
class AutoUpdater:
    def check_for_updates(self):
        # Check GitHub releases API
        latest = get_latest_release()
        
        if latest.version > current_version:
            # Prompt user
            # Download update
            # Verify signature
            # Install and restart
            pass
```

---

## Comparison: Web vs. Desktop

| Feature | Web (React) | Desktop (Python) |
|---------|-------------|------------------|
| **UI Framework** | React components | PyQt6 widgets |
| **Styling** | Tailwind CSS | QSS stylesheets |
| **State** | useState/useKV | Python objects + SQLite |
| **Persistence** | KV store | SQLite + JSON |
| **Actions** | Simulated | Real Windows APIs |
| **Edge Detect** | JS mousemove events | Win32 cursor position |
| **Shortcuts** | JS keyboard events | Global hotkey hooks |
| **Blur Effect** | CSS backdrop-filter | DWM acrylic API |
| **Notifications** | Sonner toasts | Windows toast notifications |
| **File Size** | N/A (web) | ~30-50 MB exe |
| **Startup Time** | Instant | <2 seconds |
| **Platform** | Any browser | Windows 10/11 only |

---

## Future Architecture Considerations

### Plugins

```python
class Plugin:
    def get_actions(self) -> List[Action]:
        """Return custom actions"""
        pass
    
    def get_tiles(self) -> List[TileTemplate]:
        """Return tile templates"""
        pass
    
    def on_load(self):
        """Called when plugin loaded"""
        pass

# Load plugins
plugin_manager = PluginManager()
plugin_manager.load_from_directory("plugins/")
```

### Cloud Sync

```python
class CloudSync:
    def sync_tiles(self):
        """Sync tiles to cloud storage"""
        local_tiles = self.tile_manager.get_tiles()
        remote_tiles = self.api.get_tiles()
        
        # Conflict resolution
        merged = self.merge_changes(local_tiles, remote_tiles)
        
        # Update both
        self.tile_manager.set_tiles(merged)
        self.api.update_tiles(merged)
```

### Multi-Instance Sync

```python
class InstanceSync:
    """Sync between multiple running instances"""
    def __init__(self):
        self.ipc = InterProcessCommunication()
    
    def broadcast_tile_change(self, tile):
        self.ipc.send_all("tile_changed", tile)
    
    def on_message(self, msg_type, data):
        if msg_type == "tile_changed":
            self.sidebar.refresh_tiles()
```

---

This architecture provides a solid foundation for building QuickLaunch as a native Windows application with full real functionality.
