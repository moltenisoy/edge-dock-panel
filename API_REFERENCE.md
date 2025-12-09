# QuickLaunch API Reference

## Complete API documentation for Python Windows implementation

---

## Core Classes

### `QuickLaunchApp` (main.py)

Main application controller that orchestrates all components.

#### Constructor
```python
QuickLaunchApp()
```

Creates the application instance, initializes all managers and components.

#### Methods

**`show_sidebar()`**
```python
def show_sidebar() -> None
```
Shows the sidebar with animation. Creates sidebar window if it doesn't exist.

**`hide_sidebar()`**
```python
def hide_sidebar() -> None
```
Hides the sidebar with animation.

**`toggle_sidebar()`**
```python
def toggle_sidebar() -> None
```
Toggles sidebar visibility. Used for keyboard shortcut.

**`open_settings()`**
```python
def open_settings() -> None
```
Opens the settings dialog.

**`add_new_tile()`**
```python
def add_new_tile() -> None
```
Opens the add tile dialog.

**`run()`**
```python
def run() -> int
```
Starts the application event loop. Returns exit code.

#### Properties

**`settings: SettingsManager`**
Settings manager instance

**`tile_manager: TileManager`**
Tile manager instance

**`action_executor: ActionExecutor`**
Action executor instance

---

### `TileManager` (tile_manager.py)

Manages tile data persistence and CRUD operations.

#### Constructor
```python
TileManager(db_path: str = "quicklaunch.db")
```

- **db_path**: Path to SQLite database file (default: "quicklaunch.db")

#### Methods

**`get_tiles()`**
```python
def get_tiles() -> List[Tile]
```
Returns all tiles ordered by `tile_order` field.

**`get_tile(tile_id: str)`**
```python
def get_tile(tile_id: str) -> Optional[Tile]
```
Returns a single tile by ID, or None if not found.

**`add_tile(tile: Tile)`**
```python
def add_tile(tile: Tile) -> None
```
Adds a new tile to the database.

**`update_tile(tile: Tile)`**
```python
def update_tile(tile: Tile) -> None
```
Updates an existing tile.

**`delete_tile(tile_id: str)`**
```python
def delete_tile(tile_id: str) -> None
```
Deletes a tile and reorders remaining tiles.

**`reorder_tiles(tile_ids: List[str])`**
```python
def reorder_tiles(tile_ids: List[str]) -> None
```
Reorders tiles based on provided ID list.

**`export_tiles(file_path: str)`**
```python
def export_tiles(file_path: str) -> bool
```
Exports all tiles to JSON file. Returns success status.

**`import_tiles(file_path: str, append: bool = False)`**
```python
def import_tiles(file_path: str, append: bool = False) -> int
```
Imports tiles from JSON file. Returns number of tiles imported.
If `append=False`, replaces all existing tiles.

---

### `ActionExecutor` (action_executor.py)

Executes system actions for each tile type.

#### Constructor
```python
ActionExecutor()
```

Initializes audio interface and other system connections.

#### Volume Control

**`volume_up()`**
```python
def volume_up() -> None
```
Increases system volume by 20%.

**`volume_down()`**
```python
def volume_down() -> None
```
Decreases system volume by 20%.

**`mute_toggle()`**
```python
def mute_toggle() -> None
```
Toggles system mute state.

#### Network Control

**`toggle_airplane_mode()`**
```python
def toggle_airplane_mode() -> None
```
Toggles Windows airplane mode.

**`toggle_wifi()`**
```python
def toggle_wifi() -> None
```
Toggles WiFi adapter on/off.

**`toggle_bluetooth()`**
```python
def toggle_bluetooth() -> None
```
Toggles Bluetooth adapter on/off.

#### Display Control

**`brightness_up()`**
```python
def brightness_up() -> None
```
Increases screen brightness by 10%.

**`brightness_down()`**
```python
def brightness_down() -> None
```
Decreases screen brightness by 10%.

**`toggle_night_light()`**
```python
def toggle_night_light() -> None
```
Toggles Windows night light feature.

#### System Actions

**`take_screenshot()`**
```python
def take_screenshot() -> str
```
Takes a screenshot and saves to Pictures folder. Returns file path.

**`lock_screen()`**
```python
def lock_screen() -> None
```
Locks the Windows workstation.

**`toggle_system_animations()`**
```python
def toggle_system_animations() -> None
```
Toggles Windows system animations.

#### File Operations

**`open_file(file_path: str)`**
```python
def open_file(file_path: str) -> None
```
Opens a file with default application.

**`open_folder(folder_path: str)`**
```python
def open_folder(folder_path: str) -> None
```
Opens a folder in File Explorer.

#### Custom Scripts

**`execute_custom_script(script: str, script_type: str = "powershell")`**
```python
def execute_custom_script(script: str, script_type: str = "powershell") -> Tuple[str, int]
```
Executes a custom script.

- **script**: Script content
- **script_type**: "powershell", "batch", or "python"
- **Returns**: Tuple of (output, exit_code)

#### Utilities

**`show_notification(title: str, message: str, duration: int = 3)`**
```python
def show_notification(title: str, message: str, duration: int = 3) -> None
```
Shows a Windows toast notification.

---

### `SettingsManager` (settings_manager.py)

Manages application settings persistence.

#### Constructor
```python
SettingsManager(config_path: Optional[str] = None)
```

- **config_path**: Path to settings JSON file. If None, uses AppData location.

#### Methods

**`load()`**
```python
def load() -> Settings
```
Loads settings from file. Returns default settings if file doesn't exist.

**`save()`**
```python
def save() -> None
```
Saves current settings to file.

**`update(**kwargs)`**
```python
def update(**kwargs) -> None
```
Updates multiple settings at once and saves.

Example:
```python
settings_manager.update(width=400, grid_columns=4, auto_hide=True)
```

**`reset_to_defaults()`**
```python
def reset_to_defaults() -> None
```
Resets all settings to default values.

**`export_settings(file_path: str)`**
```python
def export_settings(file_path: str) -> bool
```
Exports settings to file. Returns success status.

**`import_settings(file_path: str)`**
```python
def import_settings(file_path: str) -> bool
```
Imports settings from file. Returns success status.

#### Properties

**`settings: Settings`**
Current settings object (read-only, use `update()` to modify).

---

### `EdgeDetector` (edge_detector.py)

Detects mouse cursor near screen edges.

#### Constructor
```python
EdgeDetector(
    dock_position: str = "left",
    trigger_size: int = 5,
    delay_ms: int = 200
)
```

- **dock_position**: "left", "right", "top", or "bottom"
- **trigger_size**: Edge trigger zone width in pixels
- **delay_ms**: Delay before triggering in milliseconds

#### Signals

**`triggered`**
```python
triggered = pyqtSignal()
```
Emitted when edge trigger condition is met.

#### Methods

**`start()`**
```python
def start() -> None
```
Starts edge detection thread.

**`stop()`**
```python
def stop() -> None
```
Stops edge detection thread.

**`set_dock_position(position: str)`**
```python
def set_dock_position(position: str) -> None
```
Updates the edge detection position.

**`set_trigger_size(size: int)`**
```python
def set_trigger_size(size: int) -> None
```
Updates the trigger zone size.

**`set_delay(delay_ms: int)`**
```python
def set_delay(delay_ms: int) -> None
```
Updates the trigger delay.

---

### `KeyboardHandler` (keyboard_handler.py)

Manages global keyboard shortcuts.

#### Constructor
```python
KeyboardHandler()
```

#### Methods

**`register(hotkey: str, callback: Callable)`**
```python
def register(hotkey: str, callback: Callable) -> bool
```
Registers a global hotkey. Returns success status.

- **hotkey**: String like "ctrl+alt+l", "ctrl+shift+s"
- **callback**: Function to call when hotkey pressed

Example:
```python
keyboard_handler.register("ctrl+alt+l", app.toggle_sidebar)
```

**`unregister(hotkey: str)`**
```python
def unregister(hotkey: str) -> None
```
Unregisters a hotkey.

**`unregister_all()`**
```python
def unregister_all() -> None
```
Unregisters all hotkeys.

**`update_hotkey(old_hotkey: str, new_hotkey: str)`**
```python
def update_hotkey(old_hotkey: str, new_hotkey: str) -> bool
```
Updates a hotkey binding. Returns success status.

**`is_registered(hotkey: str)`**
```python
def is_registered(hotkey: str) -> bool
```
Checks if a hotkey is registered.

**`get_all_hotkeys()`**
```python
def get_all_hotkeys() -> Dict[str, Callable]
```
Returns dictionary of all registered hotkeys and their callbacks.

---

### `SidebarWindow` (sidebar.py)

Main sidebar window with acrylic blur effect.

#### Constructor
```python
SidebarWindow(
    tile_manager: TileManager,
    settings: Settings,
    action_executor: ActionExecutor
)
```

#### Signals

**`tile_clicked`**
```python
tile_clicked = pyqtSignal(str)  # tile_id
```

**`settings_requested`**
```python
settings_requested = pyqtSignal()
```

**`add_tile_requested`**
```python
add_tile_requested = pyqtSignal()
```

#### Methods

**`show_animated()`**
```python
def show_animated() -> None
```
Shows sidebar with slide-in animation.

**`hide_animated()`**
```python
def hide_animated() -> None
```
Hides sidebar with slide-out animation.

**`refresh_tiles()`**
```python
def refresh_tiles() -> None
```
Reloads and redraws all tiles.

**`apply_settings(settings: Settings)`**
```python
def apply_settings(settings: Settings) -> None
```
Applies new settings to the sidebar (position, size, appearance).

**`enable_acrylic_blur(opacity: float = 0.95)`**
```python
def enable_acrylic_blur(opacity: float = 0.95) -> None
```
Enables Windows acrylic blur effect.

---

### `TileWidget` (ui_components.py)

Individual tile button widget.

#### Constructor
```python
TileWidget(
    tile: Tile,
    action_executor: ActionExecutor,
    show_label: bool = True
)
```

#### Signals

**`executed`**
```python
executed = pyqtSignal(str)  # tile_id
```
Emitted when tile action is executed.

**`delete_requested`**
```python
delete_requested = pyqtSignal(str)  # tile_id
```

**`edit_requested`**
```python
edit_requested = pyqtSignal(str)  # tile_id
```

#### Methods

**`execute_action()`**
```python
def execute_action() -> None
```
Executes the tile's action.

**`animate_success()`**
```python
def animate_success() -> None
```
Plays success animation (scale pulse).

**`update_tile(tile: Tile)`**
```python
def update_tile(tile: Tile) -> None
```
Updates the tile's data and appearance.

---

### `AddTileDialog` (ui_components.py)

Dialog for creating new tiles.

#### Constructor
```python
AddTileDialog(parent: Optional[QWidget] = None)
```

#### Signals

**`tile_added`**
```python
tile_added = pyqtSignal(str, str, str, str, str, str)
# title, action_type, icon, color, custom_script, file_path
```

#### Methods

**`exec()`**
```python
def exec() -> int
```
Shows dialog modally. Returns QDialog.Accepted or QDialog.Rejected.

**`get_tile_data()`**
```python
def get_tile_data() -> Dict[str, Any]
```
Returns dictionary with tile data from form inputs.

**`validate()`**
```python
def validate() -> Tuple[bool, str]
```
Validates form inputs. Returns (is_valid, error_message).

---

### `SettingsDialog` (ui_components.py)

Dialog for configuring application settings.

#### Constructor
```python
SettingsDialog(
    current_settings: Settings,
    parent: Optional[QWidget] = None
)
```

#### Signals

**`settings_changed`**
```python
settings_changed = pyqtSignal(object)  # Settings object
```

#### Methods

**`exec()`**
```python
def exec() -> int
```
Shows dialog modally.

**`get_settings()`**
```python
def get_settings() -> Settings
```
Returns Settings object from form inputs.

**`apply_settings()`**
```python
def apply_settings() -> None
```
Applies settings without closing dialog.

---

### `ThemeManager` (theme_manager.py)

Manages application theming.

#### Constructor
```python
ThemeManager()
```

#### Methods

**`get_stylesheet()`**
```python
def get_stylesheet() -> str
```
Returns QSS stylesheet for the entire application.

**`apply_theme(app: QApplication)`**
```python
def apply_theme(app: QApplication) -> None
```
Applies theme to application.

**`get_tile_color(color_name: str)`**
```python
def get_tile_color(color_name: str) -> str
```
Returns hex color for tile. Available colors:
- "blue", "purple", "cyan", "green"
- "orange", "red", "pink", "yellow"

**`lighten_color(color: str, amount: int)`**
```python
@staticmethod
def lighten_color(color: str, amount: int) -> str
```
Lightens a color by amount (0-100).

**`darken_color(color: str, amount: int)`**
```python
@staticmethod
def darken_color(color: str, amount: int) -> str
```
Darkens a color by amount (0-100).

**`load_theme(theme_name: str)`**
```python
def load_theme(theme_name: str) -> Theme
```
Loads a predefined theme by name.

---

### `WindowsAPI` (windows_api.py)

Windows API wrappers.

#### Acrylic Blur

**`enable_acrylic_blur(hwnd: int, opacity: float = 0.95)`**
```python
@staticmethod
def enable_acrylic_blur(hwnd: int, opacity: float = 0.95) -> None
```
Enables acrylic blur effect on window.

#### Registry Operations

**`read_registry(key_path: str, value_name: str)`**
```python
@staticmethod
def read_registry(key_path: str, value_name: str) -> Any
```
Reads a value from Windows registry.

**`write_registry(key_path: str, value_name: str, value: Any, value_type: int = winreg.REG_SZ)`**
```python
@staticmethod
def write_registry(key_path: str, value_name: str, value: Any, value_type: int) -> bool
```
Writes a value to Windows registry.

**`enable_startup(app_name: str, exe_path: str)`**
```python
@staticmethod
def enable_startup(app_name: str, exe_path: str) -> bool
```
Adds application to Windows startup.

**`disable_startup(app_name: str)`**
```python
@staticmethod
def disable_startup(app_name: str) -> bool
```
Removes application from Windows startup.

#### Window Manipulation

**`set_always_on_top(hwnd: int, enable: bool = True)`**
```python
@staticmethod
def set_always_on_top(hwnd: int, enable: bool = True) -> None
```
Sets window to always stay on top.

**`set_window_transparency(hwnd: int, alpha: int = 255)`**
```python
@staticmethod
def set_window_transparency(hwnd: int, alpha: int = 255) -> None
```
Sets window transparency (0-255).

**`get_screen_dimensions()`**
```python
@staticmethod
def get_screen_dimensions() -> Tuple[int, int]
```
Returns primary screen (width, height).

#### System Information

**`is_dark_mode_enabled()`**
```python
@staticmethod
def is_dark_mode_enabled() -> bool
```
Checks if Windows is in dark mode.

**`get_windows_version()`**
```python
@staticmethod
def get_windows_version() -> Tuple[int, int, int]
```
Returns Windows version (major, minor, build).

**`is_windows_11()`**
```python
@staticmethod
def is_windows_11() -> bool
```
Checks if running on Windows 11.

#### Notifications

**`show_toast_notification(title: str, message: str, icon_path: Optional[str] = None)`**
```python
@staticmethod
def show_toast_notification(
    title: str,
    message: str,
    icon_path: Optional[str] = None
) -> None
```
Shows Windows toast notification.

---

## Data Models

### `Tile`

Represents a single tile.

```python
@dataclass
class Tile:
    id: str
    title: str
    action_type: str
    icon: str
    color: str
    order: int
    custom_script: Optional[str] = None
    file_path: Optional[str] = None
    created_at: int = 0
```

**Action Types**:
- `open-file`
- `open-folder`
- `volume-up`
- `volume-down`
- `mute-toggle`
- `airplane-mode`
- `wifi-toggle`
- `bluetooth-toggle`
- `brightness-up`
- `brightness-down`
- `night-light`
- `screenshot`
- `lock-screen`
- `disable-animations`
- `custom-script`
- `folder`

### `Settings`

Application settings.

```python
@dataclass
class Settings:
    width: int = 300
    background_color: str = "rgba(40, 40, 50, 0.95)"
    acrylic_opacity: float = 0.95
    background_image: Optional[str] = None
    grid_columns: int = 3
    grid_rows: int = 4
    tile_size: int = 80
    animation_speed: int = 300
    dock_position: str = "left"
    auto_hide: bool = False
    show_labels: bool = True
    edge_trigger_size: int = 5
    edge_trigger_delay: int = 200
    keyboard_shortcuts: Dict[str, str] = None
```

### `Theme`

Visual theme definition.

```python
@dataclass
class Theme:
    name: str
    background: str
    foreground: str
    primary: str
    secondary: str
    accent: str
    muted: str
    border: str
    tile_colors: Dict[str, str] = None
```

---

## Usage Examples

### Basic Application Setup

```python
from main import QuickLaunchApp

if __name__ == "__main__":
    app = QuickLaunchApp()
    exit_code = app.run()
    sys.exit(exit_code)
```

### Adding a Tile Programmatically

```python
from tile_manager import TileManager, Tile

manager = TileManager()

new_tile = Tile.create_new(
    title="Volume Up",
    action_type="volume-up",
    icon="🔊",
    color="#5080FF",
    order=manager.get_tiles().__len__()
)

manager.add_tile(new_tile)
```

### Executing Actions

```python
from action_executor import ActionExecutor

executor = ActionExecutor()

# Volume control
executor.volume_up()
executor.volume_down()
executor.mute_toggle()

# Network
executor.toggle_wifi()
executor.toggle_airplane_mode()

# System
executor.take_screenshot()
executor.lock_screen()

# Files
executor.open_file("C:\\Users\\Documents\\file.pdf")
executor.open_folder("C:\\Users\\Documents")

# Custom script
output, code = executor.execute_custom_script(
    "Get-Process | Select-Object -First 5",
    "powershell"
)
print(output)
```

### Registering Keyboard Shortcuts

```python
from keyboard_handler import KeyboardHandler

handler = KeyboardHandler()

handler.register("ctrl+alt+l", lambda: print("Toggle sidebar"))
handler.register("ctrl+alt+c", lambda: print("Open settings"))
handler.register("win+shift+q", lambda: print("Custom action"))
```

### Applying Settings

```python
from settings_manager import SettingsManager

settings = SettingsManager()

# Update multiple settings
settings.update(
    width=400,
    grid_columns=4,
    dock_position="right",
    auto_hide=True
)

# Reset to defaults
settings.reset_to_defaults()

# Export/Import
settings.export_settings("my_settings.json")
settings.import_settings("my_settings.json")
```

### Working with Themes

```python
from theme_manager import ThemeManager
from PyQt6.QtWidgets import QApplication

app = QApplication([])
theme_manager = ThemeManager()

# Apply theme
theme_manager.apply_theme(app)

# Get color
blue = theme_manager.get_tile_color("blue")
light_blue = theme_manager.lighten_color(blue, 20)
```

### Using Windows API

```python
from windows_api import WindowsAPI

# Enable acrylic blur
hwnd = int(window.winId())
WindowsAPI.enable_acrylic_blur(hwnd, opacity=0.95)

# Set always on top
WindowsAPI.set_always_on_top(hwnd, True)

# Check dark mode
if WindowsAPI.is_dark_mode_enabled():
    print("Dark mode is enabled")

# Add to startup
WindowsAPI.enable_startup("QuickLaunch", "C:\\Program Files\\QuickLaunch\\app.exe")

# Show notification
WindowsAPI.show_toast_notification(
    "QuickLaunch",
    "Action executed successfully"
)
```

---

## Error Handling

All API methods that can fail should wrap operations in try-except blocks:

```python
def safe_action():
    try:
        # Perform action
        result = perform_system_action()
        return result
    except PermissionError:
        # Handle permission issues
        show_notification("Permission Denied", "Run as administrator")
        return None
    except FileNotFoundError:
        # Handle missing files
        show_notification("Error", "File not found")
        return None
    except Exception as e:
        # Catch-all for unexpected errors
        show_notification("Error", f"Unexpected error: {str(e)}")
        logging.error(f"Error in safe_action: {e}", exc_info=True)
        return None
```

---

## Logging

Use Python's logging module for debugging:

```python
import logging

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s',
    handlers=[
        logging.FileHandler('quicklaunch.log'),
        logging.StreamHandler()
    ]
)

logger = logging.getLogger(__name__)

# Usage
logger.info("Application started")
logger.warning("Edge detection delayed")
logger.error("Failed to execute action", exc_info=True)
```

---

## Performance Tips

1. **Lazy Loading**: Import heavy modules only when needed
2. **Threading**: Keep UI thread free, use QThread for background tasks
3. **Caching**: Cache frequently accessed data (tiles, settings)
4. **Database**: Use connection pooling for SQLite
5. **Memory**: Release resources when sidebar is hidden
6. **Animations**: Use hardware acceleration, limit frame rate

---

## Thread Safety

When accessing shared data from multiple threads:

```python
from threading import Lock

class TileManager:
    def __init__(self):
        self._lock = Lock()
        self._tiles = []
    
    def get_tiles(self):
        with self._lock:
            return self._tiles.copy()
    
    def add_tile(self, tile):
        with self._lock:
            self._tiles.append(tile)
            self.save_to_db(tile)
```

---

## Testing

Example unit tests:

```python
import unittest
from tile_manager import TileManager, Tile

class TestTileManager(unittest.TestCase):
    def setUp(self):
        self.manager = TileManager(":memory:")  # In-memory database
    
    def test_add_tile(self):
        tile = Tile.create_new("Test", "volume-up", "🔊", "#FF0000", 0)
        self.manager.add_tile(tile)
        
        tiles = self.manager.get_tiles()
        self.assertEqual(len(tiles), 1)
        self.assertEqual(tiles[0].title, "Test")
    
    def test_delete_tile(self):
        tile = Tile.create_new("Test", "volume-up", "🔊", "#FF0000", 0)
        self.manager.add_tile(tile)
        self.manager.delete_tile(tile.id)
        
        tiles = self.manager.get_tiles()
        self.assertEqual(len(tiles), 0)
```

---

This API reference provides complete documentation for implementing QuickLaunch in Python with full Windows integration.
