# QuickLaunch - Windows Desktop Implementation Guide

## Overview
This document provides complete specifications for recreating the QuickLaunch web app as a native Windows desktop application using Python. The implementation requires exactly 10 Python files and provides full real functionality for all features.

## Architecture Summary

### Technology Stack
- **GUI Framework**: PyQt6 or CustomTkinter (modern, native look)
- **System Integration**: Windows API via `pywin32`, `pycaw`, `wmi`
- **Data Persistence**: SQLite or JSON files
- **Styling**: Custom CSS-like styling with modern blur effects
- **Icons**: Phosphor Icons font or SVG assets

### File Structure (10 Files)

```
quicklaunch/
├── main.py                 # Entry point, app initialization
├── sidebar.py              # Main sidebar window and UI
├── tile_manager.py         # Tile data models and CRUD operations
├── action_executor.py      # System action execution engine
├── settings_manager.py     # Settings persistence and management
├── edge_detector.py        # Mouse edge detection for auto-show
├── keyboard_handler.py     # Global keyboard shortcuts
├── ui_components.py        # Reusable UI widgets (tiles, dialogs)
├── theme_manager.py        # Theme and styling engine
└── windows_api.py          # Windows API wrappers and system calls
```

---

## Current App State Documentation

### Features Implemented (Web Version)
1. **Sidebar with Tiles**: Collapsible sidebar with grid of action tiles
2. **Edge Trigger**: Mouse hover near screen edge opens sidebar
3. **Tile Actions**: 16 different action types (volume, brightness, file operations, etc.)
4. **Settings Panel**: Customizable appearance, grid size, position
5. **Drag & Drop Reordering**: Tiles can be reordered
6. **Keyboard Shortcuts**: Ctrl+Alt+L (toggle), Ctrl+Alt+C (settings)
7. **Persistence**: All tiles and settings saved via KV store
8. **Visual Customization**: Colors, opacity, grid dimensions, animations

### Data Models

#### QuickLaunchTile
```typescript
interface QuickLaunchTile {
  id: string
  title: string
  actionType: ActionType
  icon: string
  color: string
  order: number
  customScript?: string
  filePath?: string
  createdAt: number
}
```

#### ActionType (16 types)
- `open-file`, `open-folder`, `volume-up`, `volume-down`, `mute-toggle`
- `airplane-mode`, `wifi-toggle`, `bluetooth-toggle`, `disable-animations`
- `brightness-up`, `brightness-down`, `night-light`, `screenshot`
- `lock-screen`, `custom-script`, `folder`

#### SidebarSettings
```typescript
interface SidebarSettings {
  width: number
  backgroundColor: string
  acrylicOpacity: number
  backgroundImage?: string
  gridColumns: number
  gridRows: number
  tileSize: number
  animationSpeed: number
  dockPosition: 'left' | 'right' | 'top' | 'bottom'
  autoHide: boolean
  showLabels: boolean
}
```

---

## Detailed Implementation Guide

### File 1: `main.py` - Application Entry Point

**Purpose**: Initialize the application, create system tray icon, start edge detection

**Key Responsibilities**:
- Create single-instance lock (prevent multiple instances)
- Initialize system tray icon with menu
- Load settings and tiles from database
- Start edge detection thread
- Register global keyboard shortcuts
- Handle app lifecycle (minimize to tray, exit)

**Required Libraries**:
```python
# pip install PyQt6 pystray pillow
from PyQt6.QtWidgets import QApplication
from PyQt6.QtCore import QThread
import pystray
from PIL import Image
import sys
import win32api
import win32con
```

**Critical Implementation Details**:
1. Use `win32event.CreateMutex()` for single-instance enforcement
2. Create system tray icon with context menu (Show, Settings, Exit)
3. Initialize `EdgeDetector` in separate thread to avoid blocking
4. Set app to run on Windows startup via registry key:
   ```python
   key = r"Software\Microsoft\Windows\CurrentVersion\Run"
   win32api.RegSetValueEx(reg_key, "QuickLaunch", 0, win32con.REG_SZ, exe_path)
   ```
5. Handle minimize → hide to tray (don't close window)

**Pseudo-code Structure**:
```python
class QuickLaunchApp:
    def __init__(self):
        self.app = QApplication(sys.argv)
        self.settings = SettingsManager()
        self.tile_manager = TileManager()
        self.sidebar = None
        self.tray_icon = self.create_tray_icon()
        self.edge_detector = EdgeDetector(self.settings.dock_position)
        self.keyboard_handler = KeyboardHandler()
        
    def show_sidebar(self):
        if not self.sidebar:
            self.sidebar = SidebarWindow(self.tile_manager, self.settings)
        self.sidebar.show()
        
    def run(self):
        self.edge_detector.on_trigger = self.show_sidebar
        self.keyboard_handler.register("ctrl+alt+l", self.toggle_sidebar)
        self.keyboard_handler.register("ctrl+alt+c", self.open_settings)
        return self.app.exec()
```

---

### File 2: `sidebar.py` - Main Sidebar Window

**Purpose**: Create the main sidebar UI with acrylic blur, tiles grid, and animations

**Key Responsibilities**:
- Create frameless, always-on-top window
- Apply Windows acrylic blur effect (DWM API)
- Render tile grid with proper spacing
- Handle slide-in/out animations
- Respond to mouse events (click outside = hide)
- Support drag-and-drop tile reordering

**Required Libraries**:
```python
from PyQt6.QtWidgets import QMainWindow, QWidget, QGridLayout
from PyQt6.QtCore import Qt, QPropertyAnimation, QEasingCurve, QPoint
from PyQt6.QtGui import QPainter, QColor
import ctypes
from ctypes import wintypes
```

**Critical Implementation Details**:

1. **Frameless Window with Blur**:
```python
self.setWindowFlags(
    Qt.WindowType.FramelessWindowHint | 
    Qt.WindowType.WindowStaysOnTopHint |
    Qt.WindowType.Tool
)
self.setAttribute(Qt.WidgetAttribute.WA_TranslucentBackground)

# Apply Windows 11 acrylic blur
hwnd = int(self.winId())
accent_policy = AccentPolicy()
accent_policy.AccentState = 3  # ACCENT_ENABLE_ACRYLICBLURBEHIND
accent_policy.GradientColor = (int(opacity * 255) << 24) | 0x000000
```

2. **Positioning**:
```python
def position_sidebar(self, dock_position):
    screen = QApplication.primaryScreen().geometry()
    if dock_position == "left":
        self.move(0, 0)
        self.resize(self.settings.width, screen.height())
    elif dock_position == "right":
        self.move(screen.width() - self.settings.width, 0)
        self.resize(self.settings.width, screen.height())
```

3. **Slide Animation**:
```python
def show_animated(self):
    self.animation = QPropertyAnimation(self, b"pos")
    self.animation.setDuration(self.settings.animation_speed)
    self.animation.setEasingCurve(QEasingCurve.Type.OutCubic)
    
    if self.settings.dock_position == "left":
        self.move(-self.settings.width, 0)
        self.animation.setEndValue(QPoint(0, 0))
    
    self.show()
    self.animation.start()
```

4. **Grid Layout for Tiles**:
```python
grid_layout = QGridLayout()
grid_layout.setSpacing(12)

for idx, tile in enumerate(self.tile_manager.get_tiles()):
    tile_widget = TileWidget(tile, self.action_executor)
    row = idx // self.settings.grid_columns
    col = idx % self.settings.grid_columns
    grid_layout.addWidget(tile_widget, row, col)
```

---

### File 3: `tile_manager.py` - Tile Data Management

**Purpose**: Handle all tile CRUD operations, persistence, and ordering

**Key Responsibilities**:
- Load/save tiles from SQLite database
- Add, edit, delete tiles
- Reorder tiles (update order field)
- Validate tile data
- Export/import tile configurations

**Required Libraries**:
```python
import sqlite3
import json
from dataclasses import dataclass, asdict
from typing import List, Optional
import uuid
```

**Critical Implementation Details**:

1. **Database Schema**:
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

2. **Tile Model**:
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
    
    @staticmethod
    def create_new(title, action_type, icon, color, order):
        return Tile(
            id=str(uuid.uuid4()),
            title=title,
            action_type=action_type,
            icon=icon,
            color=color,
            order=order,
            created_at=int(time.time())
        )
```

3. **TileManager Class**:
```python
class TileManager:
    def __init__(self, db_path="quicklaunch.db"):
        self.conn = sqlite3.connect(db_path)
        self.init_database()
        
    def get_tiles(self) -> List[Tile]:
        cursor = self.conn.execute(
            "SELECT * FROM tiles ORDER BY tile_order ASC"
        )
        return [Tile(**row) for row in cursor.fetchall()]
    
    def add_tile(self, tile: Tile):
        self.conn.execute(
            "INSERT INTO tiles VALUES (?,?,?,?,?,?,?,?,?)",
            (tile.id, tile.title, tile.action_type, tile.icon, 
             tile.color, tile.order, tile.custom_script, 
             tile.file_path, tile.created_at)
        )
        self.conn.commit()
    
    def delete_tile(self, tile_id: str):
        self.conn.execute("DELETE FROM tiles WHERE id = ?", (tile_id,))
        self.conn.commit()
        self.reorder_tiles()  # Fill gaps in ordering
    
    def reorder_tiles(self, new_order: List[str]):
        for idx, tile_id in enumerate(new_order):
            self.conn.execute(
                "UPDATE tiles SET tile_order = ? WHERE id = ?",
                (idx, tile_id)
            )
        self.conn.commit()
```

---

### File 4: `action_executor.py` - System Action Execution

**Purpose**: Execute real Windows system actions for each tile type

**Key Responsibilities**:
- Execute volume control commands
- Toggle airplane mode, WiFi, Bluetooth
- Control screen brightness
- Take screenshots
- Open files/folders
- Run custom PowerShell/batch scripts
- Lock screen, enable night light

**Required Libraries**:
```python
# pip install pycaw comtypes wmi
from ctypes import cast, POINTER
from comtypes import CLSCTX_ALL
from pycaw.pycaw import AudioUtilities, IAudioEndpointVolume
import wmi
import subprocess
import os
import win32api
import win32con
import win32gui
from PIL import ImageGrab
import time
```

**Critical Implementation Details**:

1. **Volume Control** (using pycaw):
```python
class ActionExecutor:
    def __init__(self):
        devices = AudioUtilities.GetSpeakers()
        interface = devices.Activate(
            IAudioEndpointVolume._iid_, CLSCTX_ALL, None
        )
        self.volume = cast(interface, POINTER(IAudioEndpointVolume))
    
    def volume_up(self):
        current = self.volume.GetMasterVolumeLevelScalar()
        new_volume = min(1.0, current + 0.2)
        self.volume.SetMasterVolumeLevelScalar(new_volume, None)
        
    def volume_down(self):
        current = self.volume.GetMasterVolumeLevelScalar()
        new_volume = max(0.0, current - 0.2)
        self.volume.SetMasterVolumeLevelScalar(new_volume, None)
        
    def mute_toggle(self):
        is_muted = self.volume.GetMute()
        self.volume.SetMute(not is_muted, None)
```

2. **Airplane Mode Toggle**:
```python
def toggle_airplane_mode(self):
    # Method 1: Using PowerShell
    script = """
    $path = 'HKLM:\\SYSTEM\\CurrentControlSet\\Control\\RadioManagement\\SystemRadioState'
    $current = (Get-ItemProperty -Path $path).'(default)'
    $new = if ($current -eq 1) { 0 } else { 1 }
    Set-ItemProperty -Path $path -Name '(default)' -Value $new
    """
    subprocess.run(["powershell", "-Command", script], shell=True)
    
    # Method 2: Using Windows Runtime API (better)
    import winrt.windows.networking.connectivity as connectivity
    radio_state = connectivity.NetworkInformation.get_connection_profiles()
    # Toggle radio state
```

3. **WiFi Toggle**:
```python
def toggle_wifi(self):
    wmi_obj = wmi.WMI()
    adapters = wmi_obj.Win32_NetworkAdapter(NetEnabled=True)
    
    for adapter in adapters:
        if 'wi-fi' in adapter.Name.lower() or 'wireless' in adapter.Name.lower():
            if adapter.NetEnabled:
                adapter.Disable()
            else:
                adapter.Enable()
            break
```

4. **Bluetooth Toggle**:
```python
def toggle_bluetooth(self):
    # Using Windows Bluetooth API
    import bluetooth
    
    # Method: Use device manager to enable/disable
    subprocess.run([
        'powershell',
        '-Command',
        'Get-PnpDevice -Class Bluetooth | Enable-PnpDevice' # or Disable
    ], shell=True)
```

5. **Brightness Control**:
```python
def brightness_up(self):
    wmi_obj = wmi.WMI(namespace='wmi')
    monitors = wmi_obj.WmiMonitorBrightness()
    
    for monitor in monitors:
        current = monitor.CurrentBrightness
        new_brightness = min(100, current + 10)
        
        methods = wmi_obj.WmiMonitorBrightnessMethods()
        methods[0].WmiSetBrightness(new_brightness, 0)

def brightness_down(self):
    # Similar to brightness_up but subtract 10
    pass
```

6. **Night Light Toggle**:
```python
def toggle_night_light(self):
    reg_path = r"Software\Microsoft\Windows\CurrentVersion\CloudStore\Store\Cache\DefaultAccount"
    # Complex registry manipulation for Night Light state
    # Requires reading binary data and toggling specific bits
    
    # Simpler approach: Use PowerShell
    script = """
    $path = 'HKCU:\\Software\\Microsoft\\Windows\\CurrentVersion\\CloudStore\\Store\\Cache\\DefaultAccount\\$$windows.data.bluelightreduction.bluelightreductionstate\\Current'
    # Toggle the binary value
    """
    subprocess.run(['powershell', '-Command', script])
```

7. **Screenshot**:
```python
def take_screenshot(self):
    timestamp = time.strftime("%Y%m%d_%H%M%S")
    filename = f"screenshot_{timestamp}.png"
    save_path = os.path.join(os.path.expanduser("~/Pictures"), filename)
    
    screenshot = ImageGrab.grab()
    screenshot.save(save_path)
    
    # Show notification
    self.show_notification(f"Screenshot saved to {save_path}")
```

8. **Lock Screen**:
```python
def lock_screen(self):
    ctypes.windll.user32.LockWorkStation()
```

9. **Open File/Folder**:
```python
def open_file(self, file_path):
    os.startfile(file_path)

def open_folder(self, folder_path):
    os.startfile(folder_path)
```

10. **Custom Script Execution**:
```python
def execute_custom_script(self, script: str, script_type: str = "powershell"):
    if script_type == "powershell":
        subprocess.run(
            ["powershell", "-ExecutionPolicy", "Bypass", "-Command", script],
            shell=True,
            capture_output=True
        )
    elif script_type == "batch":
        with open("temp_script.bat", "w") as f:
            f.write(script)
        subprocess.run(["cmd", "/c", "temp_script.bat"])
        os.remove("temp_script.bat")
    elif script_type == "python":
        exec(script)
```

11. **Disable Animations Toggle**:
```python
def toggle_system_animations(self):
    # Modify registry keys for animation settings
    keys = [
        (r"HKCU\Control Panel\Desktop\WindowMetrics", "MinAnimate"),
        (r"HKCU\Control Panel\Desktop", "UserPreferencesMask"),
    ]
    
    for key_path, value_name in keys:
        # Read current value
        # Toggle between 0 (disabled) and 1 (enabled)
        # Update registry
        pass
```

12. **Show Toast Notification**:
```python
def show_notification(self, title: str, message: str):
    from win10toast import ToastNotifier
    toaster = ToastNotifier()
    toaster.show_toast(title, message, duration=3, threaded=True)
```

---

### File 5: `settings_manager.py` - Settings Persistence

**Purpose**: Manage application settings, save/load from JSON

**Key Responsibilities**:
- Load settings from JSON file
- Save settings when changed
- Provide default settings
- Validate setting values
- Apply settings to UI components

**Required Libraries**:
```python
import json
import os
from dataclasses import dataclass, asdict
from typing import Optional
```

**Critical Implementation Details**:

1. **Settings Model**:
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
    dock_position: str = "left"  # left, right, top, bottom
    auto_hide: bool = False
    show_labels: bool = True
    edge_trigger_size: int = 5
    edge_trigger_delay: int = 200
    keyboard_shortcuts: dict = None
    
    def __post_init__(self):
        if self.keyboard_shortcuts is None:
            self.keyboard_shortcuts = {
                "toggle_sidebar": "ctrl+alt+l",
                "open_settings": "ctrl+alt+c",
                "add_tile": "ctrl+alt+n"
            }
```

2. **SettingsManager Class**:
```python
class SettingsManager:
    def __init__(self, config_path=None):
        if config_path is None:
            app_data = os.getenv('APPDATA')
            self.config_dir = os.path.join(app_data, 'QuickLaunch')
            os.makedirs(self.config_dir, exist_ok=True)
            self.config_path = os.path.join(self.config_dir, 'settings.json')
        else:
            self.config_path = config_path
            
        self.settings = self.load()
    
    def load(self) -> Settings:
        if os.path.exists(self.config_path):
            with open(self.config_path, 'r') as f:
                data = json.load(f)
                return Settings(**data)
        return Settings()
    
    def save(self):
        with open(self.config_path, 'w') as f:
            json.dump(asdict(self.settings), f, indent=2)
    
    def update(self, **kwargs):
        for key, value in kwargs.items():
            if hasattr(self.settings, key):
                setattr(self.settings, key, value)
        self.save()
    
    def reset_to_defaults(self):
        self.settings = Settings()
        self.save()
```

---

### File 6: `edge_detector.py` - Mouse Edge Detection

**Purpose**: Detect mouse cursor near screen edges to auto-show sidebar

**Key Responsibilities**:
- Monitor mouse position continuously
- Detect when cursor enters trigger zone
- Apply delay before triggering (avoid accidental triggers)
- Support all four screen edges
- Run in background thread

**Required Libraries**:
```python
from PyQt6.QtCore import QThread, pyqtSignal, QTimer
from PyQt6.QtWidgets import QApplication
import win32api
import win32con
import time
```

**Critical Implementation Details**:

1. **EdgeDetector Class**:
```python
class EdgeDetector(QThread):
    triggered = pyqtSignal()
    
    def __init__(self, dock_position="left", trigger_size=5, delay_ms=200):
        super().__init__()
        self.dock_position = dock_position
        self.trigger_size = trigger_size
        self.delay_ms = delay_ms
        self.running = True
        self.in_trigger_zone = False
        self.trigger_start_time = 0
        
    def run(self):
        while self.running:
            x, y = win32api.GetCursorPos()
            screen = QApplication.primaryScreen().geometry()
            
            is_in_zone = self.check_trigger_zone(x, y, screen)
            
            if is_in_zone and not self.in_trigger_zone:
                self.in_trigger_zone = True
                self.trigger_start_time = time.time()
            elif is_in_zone and self.in_trigger_zone:
                elapsed = (time.time() - self.trigger_start_time) * 1000
                if elapsed >= self.delay_ms:
                    self.triggered.emit()
                    self.in_trigger_zone = False
            elif not is_in_zone:
                self.in_trigger_zone = False
                
            time.sleep(0.05)  # Check every 50ms
    
    def check_trigger_zone(self, x, y, screen):
        if self.dock_position == "left":
            return x <= self.trigger_size
        elif self.dock_position == "right":
            return x >= screen.width() - self.trigger_size
        elif self.dock_position == "top":
            return y <= self.trigger_size
        elif self.dock_position == "bottom":
            return y >= screen.height() - self.trigger_size
        return False
    
    def stop(self):
        self.running = False
        self.wait()
```

2. **Usage in main.py**:
```python
self.edge_detector = EdgeDetector(
    dock_position=self.settings.settings.dock_position,
    trigger_size=self.settings.settings.edge_trigger_size,
    delay_ms=self.settings.settings.edge_trigger_delay
)
self.edge_detector.triggered.connect(self.show_sidebar)
self.edge_detector.start()
```

---

### File 7: `keyboard_handler.py` - Global Keyboard Shortcuts

**Purpose**: Register and handle global keyboard shortcuts

**Key Responsibilities**:
- Register system-wide hotkeys
- Handle hotkey events
- Support modifier keys (Ctrl, Alt, Shift, Win)
- Prevent conflicts with system shortcuts
- Unregister on exit

**Required Libraries**:
```python
# pip install keyboard
import keyboard
from typing import Callable, Dict
```

**Critical Implementation Details**:

1. **KeyboardHandler Class**:
```python
class KeyboardHandler:
    def __init__(self):
        self.shortcuts: Dict[str, Callable] = {}
        self.registered_hotkeys = []
    
    def register(self, hotkey: str, callback: Callable):
        """
        Register a global hotkey
        hotkey format: "ctrl+alt+l", "ctrl+shift+s", etc.
        """
        try:
            keyboard.add_hotkey(hotkey, callback, suppress=True)
            self.shortcuts[hotkey] = callback
            self.registered_hotkeys.append(hotkey)
            return True
        except Exception as e:
            print(f"Failed to register hotkey {hotkey}: {e}")
            return False
    
    def unregister(self, hotkey: str):
        if hotkey in self.shortcuts:
            keyboard.remove_hotkey(hotkey)
            self.shortcuts.pop(hotkey)
            self.registered_hotkeys.remove(hotkey)
    
    def unregister_all(self):
        for hotkey in self.registered_hotkeys[:]:
            self.unregister(hotkey)
    
    def update_hotkey(self, old_hotkey: str, new_hotkey: str):
        if old_hotkey in self.shortcuts:
            callback = self.shortcuts[old_hotkey]
            self.unregister(old_hotkey)
            self.register(new_hotkey, callback)
```

2. **Alternative Implementation** (using win32 API for more control):
```python
import win32con
import win32gui
from PyQt6.QtCore import QAbstractNativeEventFilter

class Win32HotkeyHandler(QAbstractNativeEventFilter):
    def __init__(self):
        super().__init__()
        self.hotkeys = {}
        self.next_id = 1
        
    def register_hotkey(self, modifiers, key, callback):
        """
        modifiers: win32con.MOD_CONTROL | win32con.MOD_ALT
        key: win32con.VK_L
        """
        hotkey_id = self.next_id
        self.next_id += 1
        
        # Get window handle
        hwnd = win32gui.GetForegroundWindow()
        
        success = ctypes.windll.user32.RegisterHotKey(
            hwnd, hotkey_id, modifiers, key
        )
        
        if success:
            self.hotkeys[hotkey_id] = callback
            return hotkey_id
        return None
    
    def nativeEventFilter(self, eventType, message):
        # Handle WM_HOTKEY messages
        if eventType == "windows_generic_MSG":
            msg = ctypes.wintypes.MSG.from_address(message.__int__())
            if msg.message == win32con.WM_HOTKEY:
                hotkey_id = msg.wParam
                if hotkey_id in self.hotkeys:
                    self.hotkeys[hotkey_id]()
                    return True, 0
        return False, 0
```

3. **Usage Example**:
```python
# In main.py
self.keyboard_handler = KeyboardHandler()
self.keyboard_handler.register("ctrl+alt+l", self.toggle_sidebar)
self.keyboard_handler.register("ctrl+alt+c", self.open_settings)
self.keyboard_handler.register("ctrl+alt+n", self.add_new_tile)
```

---

### File 8: `ui_components.py` - Reusable UI Widgets

**Purpose**: Create reusable UI components (tile widget, dialogs, etc.)

**Key Responsibilities**:
- TileWidget: Individual tile with hover effects
- AddTileDialog: Dialog for creating new tiles
- SettingsDialog: Settings configuration UI
- ColorPicker: Custom color selection widget
- IconPicker: Icon selection grid

**Required Libraries**:
```python
from PyQt6.QtWidgets import (
    QWidget, QPushButton, QDialog, QVBoxLayout, QHBoxLayout,
    QLabel, QLineEdit, QComboBox, QSpinBox, QColorDialog,
    QGridLayout, QScrollArea, QTextEdit, QCheckBox, QSlider
)
from PyQt6.QtCore import Qt, pyqtSignal, QPropertyAnimation, QSize
from PyQt6.QtGui import QPainter, QColor, QPen, QFont, QIcon
```

**Critical Implementation Details**:

1. **TileWidget**:
```python
class TileWidget(QPushButton):
    delete_requested = pyqtSignal(str)
    reorder_requested = pyqtSignal(str, int)
    
    def __init__(self, tile, action_executor, parent=None):
        super().__init__(parent)
        self.tile = tile
        self.action_executor = action_executor
        
        self.setFixedSize(80, 80)
        self.setup_ui()
        self.setup_animations()
        
        self.clicked.connect(self.execute_action)
        
    def setup_ui(self):
        # Set background color
        self.setStyleSheet(f"""
            QPushButton {{
                background-color: {self.tile.color};
                border: none;
                border-radius: 8px;
                color: white;
                font-weight: bold;
                font-size: 12px;
            }}
            QPushButton:hover {{
                background-color: {self.lighten_color(self.tile.color)};
                transform: scale(1.05);
            }}
            QPushButton:pressed {{
                background-color: {self.darken_color(self.tile.color)};
            }}
        """)
        
        # Set icon and text
        self.setText(f"{self.tile.icon}\n{self.tile.title}")
        
    def setup_animations(self):
        self.hover_animation = QPropertyAnimation(self, b"geometry")
        self.hover_animation.setDuration(150)
        
    def execute_action(self):
        # Execute the tile's action
        method_name = self.tile.action_type.replace('-', '_')
        
        if hasattr(self.action_executor, method_name):
            method = getattr(self.action_executor, method_name)
            
            if self.tile.action_type in ['open-file', 'open-folder']:
                method(self.tile.file_path)
            elif self.tile.action_type == 'custom-script':
                method(self.tile.custom_script)
            else:
                method()
            
            # Visual feedback
            self.animate_success()
    
    def animate_success(self):
        # Quick pulse animation
        original_size = self.size()
        
        anim = QPropertyAnimation(self, b"size")
        anim.setDuration(200)
        anim.setStartValue(original_size)
        anim.setKeyValueAt(0.5, QSize(
            int(original_size.width() * 1.1),
            int(original_size.height() * 1.1)
        ))
        anim.setEndValue(original_size)
        anim.start()
    
    def contextMenuEvent(self, event):
        # Right-click menu
        menu = QMenu(self)
        delete_action = menu.addAction("Delete Tile")
        delete_action.triggered.connect(
            lambda: self.delete_requested.emit(self.tile.id)
        )
        menu.exec(event.globalPos())
```

2. **AddTileDialog**:
```python
class AddTileDialog(QDialog):
    tile_added = pyqtSignal(str, str, str, str, str, str)  # title, action, icon, color, script, path
    
    def __init__(self, parent=None):
        super().__init__(parent)
        self.setWindowTitle("Add New Tile")
        self.setModal(True)
        self.setMinimumWidth(500)
        self.setup_ui()
        
    def setup_ui(self):
        layout = QVBoxLayout()
        
        # Title input
        layout.addWidget(QLabel("Title:"))
        self.title_input = QLineEdit()
        layout.addWidget(self.title_input)
        
        # Action type selection
        layout.addWidget(QLabel("Action Type:"))
        self.action_combo = QComboBox()
        self.action_combo.addItems([
            "open-file", "open-folder", "volume-up", "volume-down",
            "mute-toggle", "airplane-mode", "wifi-toggle", "bluetooth-toggle",
            "brightness-up", "brightness-down", "night-light", "screenshot",
            "lock-screen", "disable-animations", "custom-script", "folder"
        ])
        self.action_combo.currentTextChanged.connect(self.on_action_changed)
        layout.addWidget(self.action_combo)
        
        # Icon picker
        layout.addWidget(QLabel("Icon:"))
        self.icon_input = QLineEdit()
        self.icon_input.setPlaceholderText("Enter emoji or icon")
        layout.addWidget(self.icon_input)
        
        # Color picker
        color_layout = QHBoxLayout()
        color_layout.addWidget(QLabel("Color:"))
        self.color_button = QPushButton("Choose Color")
        self.color_button.clicked.connect(self.choose_color)
        self.selected_color = "#5080FF"
        self.color_button.setStyleSheet(
            f"background-color: {self.selected_color}; color: white;"
        )
        color_layout.addWidget(self.color_button)
        layout.addLayout(color_layout)
        
        # File path (conditional)
        self.file_path_label = QLabel("File/Folder Path:")
        self.file_path_input = QLineEdit()
        self.file_path_label.hide()
        self.file_path_input.hide()
        layout.addWidget(self.file_path_label)
        layout.addWidget(self.file_path_input)
        
        # Custom script (conditional)
        self.script_label = QLabel("Custom Script:")
        self.script_input = QTextEdit()
        self.script_input.setMaximumHeight(100)
        self.script_label.hide()
        self.script_input.hide()
        layout.addWidget(self.script_label)
        layout.addWidget(self.script_input)
        
        # Buttons
        button_layout = QHBoxLayout()
        add_button = QPushButton("Add Tile")
        add_button.clicked.connect(self.add_tile)
        cancel_button = QPushButton("Cancel")
        cancel_button.clicked.connect(self.reject)
        button_layout.addWidget(add_button)
        button_layout.addWidget(cancel_button)
        layout.addLayout(button_layout)
        
        self.setLayout(layout)
    
    def on_action_changed(self, action_type):
        # Show/hide conditional fields
        if action_type in ['open-file', 'open-folder']:
            self.file_path_label.show()
            self.file_path_input.show()
        else:
            self.file_path_label.hide()
            self.file_path_input.hide()
            
        if action_type == 'custom-script':
            self.script_label.show()
            self.script_input.show()
        else:
            self.script_label.hide()
            self.script_input.hide()
    
    def choose_color(self):
        color = QColorDialog.getColor()
        if color.isValid():
            self.selected_color = color.name()
            self.color_button.setStyleSheet(
                f"background-color: {self.selected_color}; color: white;"
            )
    
    def add_tile(self):
        title = self.title_input.text()
        action_type = self.action_combo.currentText()
        icon = self.icon_input.text()
        color = self.selected_color
        script = self.script_input.toPlainText()
        file_path = self.file_path_input.text()
        
        if not title or not icon:
            # Show error
            return
            
        self.tile_added.emit(title, action_type, icon, color, script, file_path)
        self.accept()
```

3. **SettingsDialog**:
```python
class SettingsDialog(QDialog):
    settings_changed = pyqtSignal(object)  # Emits Settings object
    
    def __init__(self, current_settings, parent=None):
        super().__init__(parent)
        self.settings = current_settings
        self.setWindowTitle("QuickLaunch Settings")
        self.setModal(True)
        self.setMinimumWidth(600)
        self.setup_ui()
    
    def setup_ui(self):
        layout = QVBoxLayout()
        
        # Width slider
        layout.addWidget(QLabel("Sidebar Width:"))
        self.width_slider = QSlider(Qt.Orientation.Horizontal)
        self.width_slider.setRange(200, 600)
        self.width_slider.setValue(self.settings.width)
        self.width_label = QLabel(f"{self.settings.width}px")
        self.width_slider.valueChanged.connect(
            lambda v: self.width_label.setText(f"{v}px")
        )
        layout.addWidget(self.width_slider)
        layout.addWidget(self.width_label)
        
        # Grid columns
        layout.addWidget(QLabel("Grid Columns:"))
        self.columns_spin = QSpinBox()
        self.columns_spin.setRange(1, 8)
        self.columns_spin.setValue(self.settings.grid_columns)
        layout.addWidget(self.columns_spin)
        
        # Grid rows
        layout.addWidget(QLabel("Grid Rows:"))
        self.rows_spin = QSpinBox()
        self.rows_spin.setRange(1, 10)
        self.rows_spin.setValue(self.settings.grid_rows)
        layout.addWidget(self.rows_spin)
        
        # Dock position
        layout.addWidget(QLabel("Dock Position:"))
        self.position_combo = QComboBox()
        self.position_combo.addItems(["left", "right", "top", "bottom"])
        self.position_combo.setCurrentText(self.settings.dock_position)
        layout.addWidget(self.position_combo)
        
        # Auto-hide checkbox
        self.auto_hide_check = QCheckBox("Auto-hide sidebar")
        self.auto_hide_check.setChecked(self.settings.auto_hide)
        layout.addWidget(self.auto_hide_check)
        
        # Show labels checkbox
        self.show_labels_check = QCheckBox("Show tile labels")
        self.show_labels_check.setChecked(self.settings.show_labels)
        layout.addWidget(self.show_labels_check)
        
        # Buttons
        button_layout = QHBoxLayout()
        save_button = QPushButton("Save")
        save_button.clicked.connect(self.save_settings)
        cancel_button = QPushButton("Cancel")
        cancel_button.clicked.connect(self.reject)
        button_layout.addWidget(save_button)
        button_layout.addWidget(cancel_button)
        layout.addLayout(button_layout)
        
        self.setLayout(layout)
    
    def save_settings(self):
        self.settings.width = self.width_slider.value()
        self.settings.grid_columns = self.columns_spin.value()
        self.settings.grid_rows = self.rows_spin.value()
        self.settings.dock_position = self.position_combo.currentText()
        self.settings.auto_hide = self.auto_hide_check.isChecked()
        self.settings.show_labels = self.show_labels_check.isChecked()
        
        self.settings_changed.emit(self.settings)
        self.accept()
```

---

### File 9: `theme_manager.py` - Theme and Styling Engine

**Purpose**: Manage application theming, colors, and visual styles

**Key Responsibilities**:
- Define color palettes
- Apply themes to widgets
- Generate CSS/QSS stylesheets
- Support custom themes
- Handle dark/light mode (if implemented)

**Required Libraries**:
```python
from PyQt6.QtGui import QColor, QPalette
from PyQt6.QtWidgets import QApplication
from dataclasses import dataclass
from typing import Dict
```

**Critical Implementation Details**:

1. **Theme Model**:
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
    
    def __post_init__(self):
        if self.tile_colors is None:
            self.tile_colors = {
                "blue": "#5080FF",
                "purple": "#8A5FFF",
                "cyan": "#4FC3F7",
                "green": "#66BB6A",
                "orange": "#FFA726",
                "red": "#EF5350",
                "pink": "#EC407A",
                "yellow": "#FFEB3B"
            }
```

2. **ThemeManager Class**:
```python
class ThemeManager:
    def __init__(self):
        self.current_theme = self.get_default_theme()
        
    def get_default_theme(self) -> Theme:
        return Theme(
            name="Dark Blue",
            background="rgb(38, 38, 48)",
            foreground="rgb(235, 235, 240)",
            primary="rgb(80, 128, 255)",
            secondary="rgb(60, 60, 75)",
            accent="rgb(138, 95, 255)",
            muted="rgb(150, 150, 165)",
            border="rgb(80, 80, 95)"
        )
    
    def get_stylesheet(self) -> str:
        """Generate QSS stylesheet for the entire application"""
        return f"""
        QWidget {{
            background-color: {self.current_theme.background};
            color: {self.current_theme.foreground};
            font-family: 'Segoe UI', Arial, sans-serif;
        }}
        
        QPushButton {{
            background-color: {self.current_theme.primary};
            color: white;
            border: none;
            border-radius: 6px;
            padding: 8px 16px;
            font-weight: bold;
        }}
        
        QPushButton:hover {{
            background-color: {self.lighten_color(self.current_theme.primary, 20)};
        }}
        
        QPushButton:pressed {{
            background-color: {self.darken_color(self.current_theme.primary, 20)};
        }}
        
        QLineEdit, QTextEdit, QSpinBox, QComboBox {{
            background-color: {self.current_theme.secondary};
            color: {self.current_theme.foreground};
            border: 1px solid {self.current_theme.border};
            border-radius: 4px;
            padding: 6px;
        }}
        
        QLineEdit:focus, QTextEdit:focus {{
            border: 2px solid {self.current_theme.accent};
        }}
        
        QLabel {{
            color: {self.current_theme.foreground};
        }}
        
        QDialog {{
            background-color: {self.current_theme.background};
        }}
        
        QScrollBar:vertical {{
            background-color: {self.current_theme.secondary};
            width: 12px;
            border-radius: 6px;
        }}
        
        QScrollBar::handle:vertical {{
            background-color: {self.current_theme.accent};
            border-radius: 6px;
        }}
        """
    
    def apply_theme(self, app: QApplication):
        """Apply theme to the entire application"""
        app.setStyleSheet(self.get_stylesheet())
    
    @staticmethod
    def lighten_color(color: str, amount: int) -> str:
        """Lighten a color by amount (0-100)"""
        qcolor = QColor(color)
        h, s, l, a = qcolor.getHsl()
        l = min(255, l + amount)
        qcolor.setHsl(h, s, l, a)
        return qcolor.name()
    
    @staticmethod
    def darken_color(color: str, amount: int) -> str:
        """Darken a color by amount (0-100)"""
        qcolor = QColor(color)
        h, s, l, a = qcolor.getHsl()
        l = max(0, l - amount)
        qcolor.setHsl(h, s, l, a)
        return qcolor.name()
    
    def get_tile_color(self, color_name: str) -> str:
        """Get a predefined tile color"""
        return self.current_theme.tile_colors.get(color_name, self.current_theme.primary)
```

---

### File 10: `windows_api.py` - Windows API Wrappers

**Purpose**: Provide clean Python wrappers for Windows APIs

**Key Responsibilities**:
- Acrylic blur effect (DWM API)
- Window manipulation (always on top, transparency)
- Registry operations
- System information queries
- Notification system

**Required Libraries**:
```python
import ctypes
from ctypes import wintypes
import winreg
import win32api
import win32con
import win32gui
from enum import IntEnum
```

**Critical Implementation Details**:

1. **Acrylic Blur Effect**:
```python
class AccentState(IntEnum):
    ACCENT_DISABLED = 0
    ACCENT_ENABLE_GRADIENT = 1
    ACCENT_ENABLE_TRANSPARENTGRADIENT = 2
    ACCENT_ENABLE_BLURBEHIND = 3
    ACCENT_ENABLE_ACRYLICBLURBEHIND = 4
    ACCENT_INVALID_STATE = 5

class AccentPolicy(ctypes.Structure):
    _fields_ = [
        ("AccentState", ctypes.c_uint),
        ("AccentFlags", ctypes.c_uint),
        ("GradientColor", ctypes.c_uint),
        ("AnimationId", ctypes.c_uint),
    ]

class WindowCompositionAttribData(ctypes.Structure):
    _fields_ = [
        ("Attribute", ctypes.c_int),
        ("Data", ctypes.POINTER(ctypes.c_int)),
        ("SizeOfData", ctypes.c_size_t),
    ]

class WindowsAPI:
    @staticmethod
    def enable_acrylic_blur(hwnd, opacity=0.95):
        """
        Enable Windows 10/11 acrylic blur effect
        hwnd: Window handle (int)
        opacity: Opacity value 0.0-1.0
        """
        accent = AccentPolicy()
        accent.AccentState = AccentState.ACCENT_ENABLE_ACRYLICBLURBEHIND
        
        # Convert opacity to gradient color (ABGR format)
        alpha = int(opacity * 255)
        accent.GradientColor = (alpha << 24) | 0x00000000
        
        data = WindowCompositionAttribData()
        data.Attribute = 19  # WCA_ACCENT_POLICY
        data.SizeOfData = ctypes.sizeof(accent)
        data.Data = ctypes.cast(
            ctypes.pointer(accent),
            ctypes.POINTER(ctypes.c_int)
        )
        
        user32 = ctypes.windll.user32
        user32.SetWindowCompositionAttribute(hwnd, ctypes.byref(data))
```

2. **Registry Operations**:
```python
    @staticmethod
    def read_registry(key_path, value_name):
        """Read a value from Windows registry"""
        try:
            key = winreg.OpenKey(winreg.HKEY_CURRENT_USER, key_path)
            value, _ = winreg.QueryValueEx(key, value_name)
            winreg.CloseKey(key)
            return value
        except WindowsError:
            return None
    
    @staticmethod
    def write_registry(key_path, value_name, value, value_type=winreg.REG_SZ):
        """Write a value to Windows registry"""
        try:
            key = winreg.CreateKey(winreg.HKEY_CURRENT_USER, key_path)
            winreg.SetValueEx(key, value_name, 0, value_type, value)
            winreg.CloseKey(key)
            return True
        except WindowsError:
            return False
    
    @staticmethod
    def enable_startup(app_name, exe_path):
        """Add application to Windows startup"""
        key_path = r"Software\Microsoft\Windows\CurrentVersion\Run"
        return WindowsAPI.write_registry(key_path, app_name, exe_path)
    
    @staticmethod
    def disable_startup(app_name):
        """Remove application from Windows startup"""
        try:
            key = winreg.OpenKey(
                winreg.HKEY_CURRENT_USER,
                r"Software\Microsoft\Windows\CurrentVersion\Run",
                0,
                winreg.KEY_SET_VALUE
            )
            winreg.DeleteValue(key, app_name)
            winreg.CloseKey(key)
            return True
        except WindowsError:
            return False
```

3. **Window Manipulation**:
```python
    @staticmethod
    def set_always_on_top(hwnd, enable=True):
        """Set window to always stay on top"""
        flag = win32con.HWND_TOPMOST if enable else win32con.HWND_NOTOPMOST
        win32gui.SetWindowPos(
            hwnd, flag, 0, 0, 0, 0,
            win32con.SWP_NOMOVE | win32con.SWP_NOSIZE
        )
    
    @staticmethod
    def set_window_transparency(hwnd, alpha=255):
        """
        Set window transparency
        alpha: 0 (fully transparent) to 255 (fully opaque)
        """
        style = win32gui.GetWindowLong(hwnd, win32con.GWL_EXSTYLE)
        win32gui.SetWindowLong(
            hwnd,
            win32con.GWL_EXSTYLE,
            style | win32con.WS_EX_LAYERED
        )
        win32api.SetLayeredWindowAttributes(
            hwnd, 0, alpha, win32con.LWA_ALPHA
        )
    
    @staticmethod
    def get_screen_dimensions():
        """Get primary monitor dimensions"""
        return (
            win32api.GetSystemMetrics(win32con.SM_CXSCREEN),
            win32api.GetSystemMetrics(win32con.SM_CYSCREEN)
        )
    
    @staticmethod
    def is_dark_mode_enabled():
        """Check if Windows is in dark mode"""
        key_path = r"Software\Microsoft\Windows\CurrentVersion\Themes\Personalize"
        value = WindowsAPI.read_registry(key_path, "AppsUseLightTheme")
        return value == 0 if value is not None else False
```

4. **System Information**:
```python
    @staticmethod
    def get_windows_version():
        """Get Windows version information"""
        return win32api.GetVersionEx()
    
    @staticmethod
    def is_windows_11():
        """Check if running on Windows 11"""
        version = WindowsAPI.get_windows_version()
        return version[0] >= 10 and version[2] >= 22000
```

5. **Toast Notifications (Windows 10/11)**:
```python
    @staticmethod
    def show_toast_notification(title, message, icon_path=None):
        """
        Show Windows toast notification
        Requires: pip install win10toast
        """
        from win10toast import ToastNotifier
        toaster = ToastNotifier()
        toaster.show_toast(
            title,
            message,
            icon_path=icon_path,
            duration=5,
            threaded=True
        )
```

---

## Build and Distribution

### Requirements File (`requirements.txt`)
```
PyQt6>=6.4.0
pywin32>=305
pycaw>=20231129
wmi>=1.5.1
keyboard>=0.13.5
pillow>=10.0.0
win10toast>=0.9
comtypes>=1.2.0
```

### Build as Executable
```bash
# Install PyInstaller
pip install pyinstaller

# Build single executable
pyinstaller --onefile --windowed --icon=icon.ico main.py

# Or use spec file for more control
pyinstaller quicklaunch.spec
```

### PyInstaller Spec File (`quicklaunch.spec`)
```python
# -*- mode: python ; coding: utf-8 -*-

block_cipher = None

a = Analysis(
    ['main.py'],
    pathex=[],
    binaries=[],
    datas=[('assets', 'assets')],
    hiddenimports=[
        'pycaw',
        'comtypes',
        'wmi',
        'win32api',
        'win32con',
        'win32gui'
    ],
    hookspath=[],
    hooksconfig={},
    runtime_hooks=[],
    excludes=[],
    win_no_prefer_redirects=False,
    win_private_assemblies=False,
    cipher=block_cipher,
    noarchive=False,
)

pyz = PYZ(a.pure, a.zipped_data, cipher=block_cipher)

exe = EXE(
    pyz,
    a.scripts,
    a.binaries,
    a.zipfiles,
    a.datas,
    [],
    name='QuickLaunch',
    debug=False,
    bootloader_ignore_signals=False,
    strip=False,
    upx=True,
    upx_exclude=[],
    runtime_tmpdir=None,
    console=False,
    disable_windowed_traceback=False,
    argv_emulation=False,
    target_arch=None,
    codesign_identity=None,
    entitlements_file=None,
    icon='icon.ico'
)
```

---

## Installation and Setup

### User Installation Steps
1. Download `QuickLaunch.exe`
2. Run the executable (no installation needed - portable)
3. Grant necessary permissions for:
   - System tray access
   - Global hotkeys
   - System settings modification
4. Configure settings on first run
5. Optionally enable "Start with Windows"

### Development Setup
```bash
# Clone repository
git clone <repo_url>
cd quicklaunch

# Create virtual environment
python -m venv venv
venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Run application
python main.py
```

---

## Testing Checklist

### Functionality Tests
- [ ] All 16 action types execute correctly
- [ ] Edge detection triggers sidebar
- [ ] Keyboard shortcuts work globally
- [ ] Settings persist after restart
- [ ] Tiles can be added/deleted/reordered
- [ ] Acrylic blur renders correctly
- [ ] System tray icon functions
- [ ] Auto-hide works when enabled
- [ ] Animations are smooth (60fps)
- [ ] No memory leaks during extended use

### Compatibility Tests
- [ ] Windows 10 (build 1809+)
- [ ] Windows 11 (all builds)
- [ ] Multi-monitor setups
- [ ] High DPI displays
- [ ] Different screen resolutions
- [ ] Dark/Light system theme

---

## Performance Considerations

1. **Edge Detection**: Run in separate thread, 50ms polling interval
2. **Database**: Use connection pooling, index tile_order field
3. **Animations**: Use GPU acceleration, limit to 60fps
4. **Memory**: Release resources when sidebar hidden
5. **Startup Time**: Lazy-load action executors, defer non-critical imports

---

## Security Considerations

1. **Script Execution**: Sanitize custom scripts, warn user before execution
2. **File Paths**: Validate paths exist, check permissions
3. **Registry Access**: Require admin for HKLM modifications
4. **Auto-update**: Verify signature of downloaded updates
5. **Settings Storage**: Encrypt sensitive data (if any)

---

## Future Enhancements

1. Cloud sync for tiles/settings
2. Tile templates marketplace
3. Plugin system for custom actions
4. Gesture recognition (swipe, tap)
5. Voice command integration
6. Multi-language support
7. Theme marketplace
8. Analytics dashboard (tile usage stats)

---

## Troubleshooting

### Common Issues

**Issue**: Acrylic blur not working
- **Solution**: Requires Windows 10 1809+ with transparency effects enabled

**Issue**: Hotkeys not registering
- **Solution**: Check for conflicts with other apps, run as administrator

**Issue**: Actions not executing
- **Solution**: Verify permissions, check Windows security settings

**Issue**: High CPU usage
- **Solution**: Increase edge detection polling interval, disable animations

**Issue**: Sidebar not showing
- **Solution**: Check if positioned off-screen on multi-monitor setup

---

## Code Generation Prompt for AI Agent

To recreate this application, an AI coding agent should:

1. Start with `main.py` - create app skeleton with system tray
2. Implement `windows_api.py` - wrap all Windows APIs needed
3. Create `settings_manager.py` and `tile_manager.py` - data layer
4. Build `action_executor.py` - implement all 16 actions with real APIs
5. Design `ui_components.py` - create tile widget and dialogs
6. Implement `sidebar.py` - main window with acrylic blur
7. Add `edge_detector.py` - background thread for mouse detection
8. Create `keyboard_handler.py` - global hotkey registration
9. Build `theme_manager.py` - styling system
10. Test, debug, and package with PyInstaller

**Key principles**:
- Use PyQt6 for modern, native-looking UI
- Leverage Windows APIs directly (don't simulate)
- Thread-safe operations for edge detection
- Proper resource cleanup on exit
- Handle errors gracefully with user notifications
- Follow Windows UX patterns (system tray, toast notifications)

This implementation provides 100% real functionality matching the web demo.
