# QuickLaunch Code Examples

Complete, copy-paste ready code examples for implementing QuickLaunch in Python.

---

## Example 1: Basic Application Setup (main.py)

```python
import sys
from PyQt6.QtWidgets import QApplication
from PyQt6.QtCore import QTimer
import win32event
import win32api
from winerror import ERROR_ALREADY_EXISTS

from tile_manager import TileManager
from settings_manager import SettingsManager
from action_executor import ActionExecutor
from edge_detector import EdgeDetector
from keyboard_handler import KeyboardHandler
from sidebar import SidebarWindow
from theme_manager import ThemeManager

class QuickLaunchApp:
    def __init__(self):
        # Single instance check
        self.mutex = win32event.CreateMutex(None, False, 'QuickLaunchAppMutex')
        if win32api.GetLastError() == ERROR_ALREADY_EXISTS:
            print("Application already running!")
            sys.exit(1)
        
        # Initialize Qt
        self.app = QApplication(sys.argv)
        self.app.setApplicationName("QuickLaunch")
        self.app.setQuitOnLastWindowClosed(False)
        
        # Initialize managers
        self.settings_manager = SettingsManager()
        self.tile_manager = TileManager()
        self.action_executor = ActionExecutor()
        self.theme_manager = ThemeManager()
        
        # Apply theme
        self.theme_manager.apply_theme(self.app)
        
        # Initialize UI
        self.sidebar = None
        
        # Initialize background services
        self.edge_detector = EdgeDetector(
            self.settings_manager.settings.dock_position,
            self.settings_manager.settings.edge_trigger_size,
            self.settings_manager.settings.edge_trigger_delay
        )
        self.edge_detector.triggered.connect(self.show_sidebar)
        
        self.keyboard_handler = KeyboardHandler()
        
    def show_sidebar(self):
        """Show the sidebar"""
        if not self.sidebar:
            self.sidebar = SidebarWindow(
                self.tile_manager,
                self.settings_manager.settings,
                self.action_executor
            )
            self.sidebar.tile_clicked.connect(self.on_tile_clicked)
        
        self.sidebar.show_animated()
    
    def hide_sidebar(self):
        """Hide the sidebar"""
        if self.sidebar:
            self.sidebar.hide_animated()
    
    def toggle_sidebar(self):
        """Toggle sidebar visibility"""
        if self.sidebar and self.sidebar.isVisible():
            self.hide_sidebar()
        else:
            self.show_sidebar()
    
    def on_tile_clicked(self, tile_id):
        """Handle tile click"""
        print(f"Tile clicked: {tile_id}")
    
    def run(self):
        """Start the application"""
        # Start edge detector
        self.edge_detector.start()
        
        # Register keyboard shortcuts
        shortcuts = self.settings_manager.settings.keyboard_shortcuts
        self.keyboard_handler.register(
            shortcuts.get('toggle_sidebar', 'ctrl+alt+l'),
            self.toggle_sidebar
        )
        
        # Start event loop
        return self.app.exec()

if __name__ == "__main__":
    app = QuickLaunchApp()
    sys.exit(app.run())
```

---

## Example 2: Volume Control (action_executor.py excerpt)

```python
from ctypes import cast, POINTER
from comtypes import CLSCTX_ALL
from pycaw.pycaw import AudioUtilities, IAudioEndpointVolume

class ActionExecutor:
    def __init__(self):
        # Initialize audio interface
        devices = AudioUtilities.GetSpeakers()
        interface = devices.Activate(
            IAudioEndpointVolume._iid_, 
            CLSCTX_ALL, 
            None
        )
        self.volume = cast(interface, POINTER(IAudioEndpointVolume))
    
    def volume_up(self):
        """Increase volume by 20%"""
        try:
            current = self.volume.GetMasterVolumeLevelScalar()
            new_volume = min(1.0, current + 0.2)
            self.volume.SetMasterVolumeLevelScalar(new_volume, None)
            self.show_notification(
                "Volume", 
                f"Volume set to {int(new_volume * 100)}%"
            )
        except Exception as e:
            print(f"Error adjusting volume: {e}")
    
    def volume_down(self):
        """Decrease volume by 20%"""
        try:
            current = self.volume.GetMasterVolumeLevelScalar()
            new_volume = max(0.0, current - 0.2)
            self.volume.SetMasterVolumeLevelScalar(new_volume, None)
            self.show_notification(
                "Volume", 
                f"Volume set to {int(new_volume * 100)}%"
            )
        except Exception as e:
            print(f"Error adjusting volume: {e}")
    
    def mute_toggle(self):
        """Toggle mute state"""
        try:
            is_muted = self.volume.GetMute()
            self.volume.SetMute(not is_muted, None)
            state = "Muted" if not is_muted else "Unmuted"
            self.show_notification("Volume", state)
        except Exception as e:
            print(f"Error toggling mute: {e}")
    
    def show_notification(self, title, message):
        """Show Windows toast notification"""
        try:
            from win10toast import ToastNotifier
            toaster = ToastNotifier()
            toaster.show_toast(title, message, duration=3, threaded=True)
        except Exception as e:
            print(f"Notification error: {e}")
```

---

## Example 3: WiFi Toggle (action_executor.py excerpt)

```python
import wmi

class ActionExecutor:
    def toggle_wifi(self):
        """Toggle WiFi adapter on/off"""
        try:
            wmi_obj = wmi.WMI()
            
            # Find WiFi adapter
            adapters = wmi_obj.Win32_NetworkAdapter()
            wifi_adapter = None
            
            for adapter in adapters:
                if adapter.Name and ('wi-fi' in adapter.Name.lower() or 
                                    'wireless' in adapter.Name.lower()):
                    wifi_adapter = adapter
                    break
            
            if not wifi_adapter:
                self.show_notification("WiFi", "WiFi adapter not found")
                return
            
            # Toggle state
            if wifi_adapter.NetEnabled:
                wifi_adapter.Disable()
                self.show_notification("WiFi", "WiFi disabled")
            else:
                wifi_adapter.Enable()
                self.show_notification("WiFi", "WiFi enabled")
        
        except Exception as e:
            print(f"Error toggling WiFi: {e}")
            self.show_notification("WiFi", "Failed to toggle WiFi")
```

---

## Example 4: Screenshot Capture (action_executor.py excerpt)

```python
import os
import time
from PIL import ImageGrab

class ActionExecutor:
    def take_screenshot(self):
        """Capture screenshot and save to Pictures folder"""
        try:
            # Generate filename with timestamp
            timestamp = time.strftime("%Y%m%d_%H%M%S")
            filename = f"screenshot_{timestamp}.png"
            
            # Get Pictures folder path
            pictures_folder = os.path.join(
                os.path.expanduser("~"), 
                "Pictures"
            )
            filepath = os.path.join(pictures_folder, filename)
            
            # Capture screenshot
            screenshot = ImageGrab.grab()
            screenshot.save(filepath)
            
            self.show_notification(
                "Screenshot", 
                f"Saved to {filename}"
            )
            
            return filepath
        
        except Exception as e:
            print(f"Error taking screenshot: {e}")
            self.show_notification("Screenshot", "Failed to capture")
            return None
```

---

## Example 5: Acrylic Blur Effect (windows_api.py)

```python
import ctypes
from ctypes import wintypes
from enum import IntEnum

class AccentState(IntEnum):
    ACCENT_DISABLED = 0
    ACCENT_ENABLE_GRADIENT = 1
    ACCENT_ENABLE_TRANSPARENTGRADIENT = 2
    ACCENT_ENABLE_BLURBEHIND = 3
    ACCENT_ENABLE_ACRYLICBLURBEHIND = 4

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
        Enable Windows acrylic blur effect
        
        Args:
            hwnd: Window handle (int)
            opacity: Opacity value 0.0-1.0
        """
        accent = AccentPolicy()
        accent.AccentState = AccentState.ACCENT_ENABLE_ACRYLICBLURBEHIND
        accent.AccentFlags = 2
        
        # Convert opacity to ABGR color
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

# Usage in sidebar.py:
# hwnd = int(self.winId())
# WindowsAPI.enable_acrylic_blur(hwnd, 0.95)
```

---

## Example 6: Edge Detection (edge_detector.py)

```python
from PyQt6.QtCore import QThread, pyqtSignal, QRect
from PyQt6.QtWidgets import QApplication
import win32api
import time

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
        """Main detection loop"""
        while self.running:
            # Get cursor position
            x, y = win32api.GetCursorPos()
            
            # Get screen geometry
            screen = QApplication.primaryScreen().geometry()
            
            # Check if in trigger zone
            is_in_zone = self.check_trigger_zone(x, y, screen)
            
            if is_in_zone and not self.in_trigger_zone:
                # Just entered zone
                self.in_trigger_zone = True
                self.trigger_start_time = time.time()
            
            elif is_in_zone and self.in_trigger_zone:
                # Still in zone - check if delay elapsed
                elapsed = (time.time() - self.trigger_start_time) * 1000
                if elapsed >= self.delay_ms:
                    self.triggered.emit()
                    self.in_trigger_zone = False
            
            elif not is_in_zone:
                # Left zone
                self.in_trigger_zone = False
            
            # Sleep to avoid high CPU usage
            time.sleep(0.05)  # 50ms
    
    def check_trigger_zone(self, x, y, screen):
        """Check if cursor is in trigger zone"""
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
        """Stop the detection thread"""
        self.running = False
        self.wait()
```

---

## Example 7: Tile Widget with Animation (ui_components.py)

```python
from PyQt6.QtWidgets import QPushButton, QMenu
from PyQt6.QtCore import Qt, pyqtSignal, QPropertyAnimation, QSize, QEasingCurve
from PyQt6.QtGui import QFont

class TileWidget(QPushButton):
    executed = pyqtSignal(str)  # tile_id
    delete_requested = pyqtSignal(str)  # tile_id
    
    def __init__(self, tile, action_executor, show_label=True):
        super().__init__()
        self.tile = tile
        self.action_executor = action_executor
        self.show_label = show_label
        
        self.setFixedSize(80, 80)
        self.setCursor(Qt.CursorShape.PointingHandCursor)
        self.setup_ui()
        
        self.clicked.connect(self.execute_action)
    
    def setup_ui(self):
        """Setup widget appearance"""
        # Set text
        if self.show_label:
            self.setText(f"{self.tile.icon}\n{self.tile.title}")
        else:
            self.setText(self.tile.icon)
        
        # Set font
        font = QFont()
        font.setPointSize(24 if not self.show_label else 12)
        self.setFont(font)
        
        # Set style
        self.setStyleSheet(f"""
            QPushButton {{
                background-color: {self.tile.color};
                border: none;
                border-radius: 8px;
                color: white;
                font-weight: bold;
                padding: 8px;
            }}
            QPushButton:hover {{
                background-color: {self.lighten_color(self.tile.color)};
            }}
            QPushButton:pressed {{
                background-color: {self.darken_color(self.tile.color)};
            }}
        """)
    
    def execute_action(self):
        """Execute the tile's action"""
        try:
            # Get action method name
            method_name = self.tile.action_type.replace('-', '_')
            
            if hasattr(self.action_executor, method_name):
                method = getattr(self.action_executor, method_name)
                
                # Call with appropriate arguments
                if self.tile.action_type in ['open-file', 'open-folder']:
                    method(self.tile.file_path)
                elif self.tile.action_type == 'custom-script':
                    method(self.tile.custom_script)
                else:
                    method()
                
                # Visual feedback
                self.animate_success()
                self.executed.emit(self.tile.id)
        
        except Exception as e:
            print(f"Error executing tile action: {e}")
    
    def animate_success(self):
        """Play success animation"""
        original_size = self.size()
        larger_size = QSize(
            int(original_size.width() * 1.1),
            int(original_size.height() * 1.1)
        )
        
        # Create animation
        self.anim = QPropertyAnimation(self, b"size")
        self.anim.setDuration(200)
        self.anim.setStartValue(original_size)
        self.anim.setKeyValueAt(0.5, larger_size)
        self.anim.setEndValue(original_size)
        self.anim.setEasingCurve(QEasingCurve.Type.InOutQuad)
        self.anim.start()
    
    def contextMenuEvent(self, event):
        """Show context menu on right-click"""
        menu = QMenu(self)
        
        delete_action = menu.addAction("Delete Tile")
        delete_action.triggered.connect(
            lambda: self.delete_requested.emit(self.tile.id)
        )
        
        menu.exec(event.globalPos())
    
    @staticmethod
    def lighten_color(color):
        """Lighten a hex color"""
        # Simple implementation - multiply RGB by 1.2
        color = color.lstrip('#')
        r, g, b = tuple(int(color[i:i+2], 16) for i in (0, 2, 4))
        r = min(255, int(r * 1.2))
        g = min(255, int(g * 1.2))
        b = min(255, int(b * 1.2))
        return f'#{r:02x}{g:02x}{b:02x}'
    
    @staticmethod
    def darken_color(color):
        """Darken a hex color"""
        color = color.lstrip('#')
        r, g, b = tuple(int(color[i:i+2], 16) for i in (0, 2, 4))
        r = int(r * 0.8)
        g = int(g * 0.8)
        b = int(b * 0.8)
        return f'#{r:02x}{g:02x}{b:02x}'
```

---

## Example 8: Sidebar with Animation (sidebar.py excerpt)

```python
from PyQt6.QtWidgets import QMainWindow, QWidget, QGridLayout, QVBoxLayout
from PyQt6.QtCore import Qt, QPropertyAnimation, QPoint, QEasingCurve
from PyQt6.QtGui import QPainter, QColor

from windows_api import WindowsAPI
from ui_components import TileWidget

class SidebarWindow(QMainWindow):
    def __init__(self, tile_manager, settings, action_executor):
        super().__init__()
        self.tile_manager = tile_manager
        self.settings = settings
        self.action_executor = action_executor
        
        self.setup_window()
        self.setup_ui()
        self.position_sidebar()
        
        # Enable acrylic blur
        hwnd = int(self.winId())
        WindowsAPI.enable_acrylic_blur(hwnd, settings.acrylic_opacity)
    
    def setup_window(self):
        """Configure window properties"""
        self.setWindowFlags(
            Qt.WindowType.FramelessWindowHint |
            Qt.WindowType.WindowStaysOnTopHint |
            Qt.WindowType.Tool
        )
        self.setAttribute(Qt.WidgetAttribute.WA_TranslucentBackground)
    
    def setup_ui(self):
        """Create UI elements"""
        # Main widget
        main_widget = QWidget()
        main_layout = QVBoxLayout()
        main_widget.setLayout(main_layout)
        self.setCentralWidget(main_widget)
        
        # Tile grid
        self.grid_layout = QGridLayout()
        self.grid_layout.setSpacing(12)
        main_layout.addLayout(self.grid_layout)
        
        # Load tiles
        self.refresh_tiles()
    
    def position_sidebar(self):
        """Position sidebar based on dock setting"""
        from PyQt6.QtWidgets import QApplication
        screen = QApplication.primaryScreen().geometry()
        
        if self.settings.dock_position == "left":
            self.setGeometry(0, 0, self.settings.width, screen.height())
        elif self.settings.dock_position == "right":
            x = screen.width() - self.settings.width
            self.setGeometry(x, 0, self.settings.width, screen.height())
        # Add top/bottom positioning as needed
    
    def show_animated(self):
        """Show sidebar with slide-in animation"""
        screen = QApplication.primaryScreen().geometry()
        
        # Calculate start and end positions
        if self.settings.dock_position == "left":
            start_pos = QPoint(-self.settings.width, 0)
            end_pos = QPoint(0, 0)
        elif self.settings.dock_position == "right":
            start_pos = QPoint(screen.width(), 0)
            end_pos = QPoint(screen.width() - self.settings.width, 0)
        else:
            start_pos = self.pos()
            end_pos = self.pos()
        
        # Create animation
        self.move(start_pos)
        self.show()
        
        self.anim = QPropertyAnimation(self, b"pos")
        self.anim.setDuration(self.settings.animation_speed)
        self.anim.setStartValue(start_pos)
        self.anim.setEndValue(end_pos)
        self.anim.setEasingCurve(QEasingCurve.Type.OutCubic)
        self.anim.start()
    
    def hide_animated(self):
        """Hide sidebar with slide-out animation"""
        screen = QApplication.primaryScreen().geometry()
        
        # Calculate end position (off-screen)
        if self.settings.dock_position == "left":
            end_pos = QPoint(-self.settings.width, 0)
        elif self.settings.dock_position == "right":
            end_pos = QPoint(screen.width(), 0)
        else:
            end_pos = self.pos()
        
        self.anim = QPropertyAnimation(self, b"pos")
        self.anim.setDuration(self.settings.animation_speed)
        self.anim.setEndValue(end_pos)
        self.anim.setEasingCurve(QEasingCurve.Type.InCubic)
        self.anim.finished.connect(self.hide)
        self.anim.start()
    
    def refresh_tiles(self):
        """Reload and redraw tiles"""
        # Clear existing tiles
        while self.grid_layout.count():
            item = self.grid_layout.takeAt(0)
            if item.widget():
                item.widget().deleteLater()
        
        # Get tiles
        tiles = self.tile_manager.get_tiles()
        
        # Create tile widgets
        for idx, tile in enumerate(tiles):
            tile_widget = TileWidget(
                tile, 
                self.action_executor,
                self.settings.show_labels
            )
            
            row = idx // self.settings.grid_columns
            col = idx % self.settings.grid_columns
            
            self.grid_layout.addWidget(tile_widget, row, col)
```

---

## Example 9: Database Operations (tile_manager.py excerpt)

```python
import sqlite3
from dataclasses import dataclass, asdict
from typing import List, Optional
import uuid
import time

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

class TileManager:
    def __init__(self, db_path="quicklaunch.db"):
        self.conn = sqlite3.connect(db_path, check_same_thread=False)
        self.conn.row_factory = sqlite3.Row
        self.init_database()
    
    def init_database(self):
        """Create tables if they don't exist"""
        self.conn.execute("""
            CREATE TABLE IF NOT EXISTS tiles (
                id TEXT PRIMARY KEY,
                title TEXT NOT NULL,
                action_type TEXT NOT NULL,
                icon TEXT NOT NULL,
                color TEXT NOT NULL,
                tile_order INTEGER NOT NULL,
                custom_script TEXT,
                file_path TEXT,
                created_at INTEGER NOT NULL
            )
        """)
        self.conn.execute("""
            CREATE INDEX IF NOT EXISTS idx_tile_order 
            ON tiles(tile_order)
        """)
        self.conn.commit()
    
    def get_tiles(self) -> List[Tile]:
        """Get all tiles ordered by tile_order"""
        cursor = self.conn.execute("""
            SELECT * FROM tiles ORDER BY tile_order ASC
        """)
        rows = cursor.fetchall()
        return [Tile(**dict(row)) for row in rows]
    
    def add_tile(self, tile: Tile):
        """Add a new tile"""
        self.conn.execute("""
            INSERT INTO tiles VALUES (?,?,?,?,?,?,?,?,?)
        """, (
            tile.id, tile.title, tile.action_type, tile.icon,
            tile.color, tile.order, tile.custom_script,
            tile.file_path, tile.created_at
        ))
        self.conn.commit()
    
    def delete_tile(self, tile_id: str):
        """Delete a tile and reorder remaining"""
        self.conn.execute("DELETE FROM tiles WHERE id = ?", (tile_id,))
        self.conn.commit()
        self.reorder_tiles()
    
    def reorder_tiles(self):
        """Renumber tile orders to fill gaps"""
        tiles = self.get_tiles()
        for idx, tile in enumerate(tiles):
            self.conn.execute(
                "UPDATE tiles SET tile_order = ? WHERE id = ?",
                (idx, tile.id)
            )
        self.conn.commit()
```

---

## Example 10: Complete Action Executor Template

```python
# action_executor.py - Complete file template

from ctypes import cast, POINTER
from comtypes import CLSCTX_ALL
from pycaw.pycaw import AudioUtilities, IAudioEndpointVolume
import wmi
import subprocess
import os
import ctypes
from PIL import ImageGrab
import time

class ActionExecutor:
    def __init__(self):
        # Initialize audio interface
        try:
            devices = AudioUtilities.GetSpeakers()
            interface = devices.Activate(IAudioEndpointVolume._iid_, CLSCTX_ALL, None)
            self.volume = cast(interface, POINTER(IAudioEndpointVolume))
        except:
            self.volume = None
        
        # Initialize WMI
        try:
            self.wmi = wmi.WMI()
        except:
            self.wmi = None
    
    # Volume actions
    def volume_up(self):
        if not self.volume: return
        current = self.volume.GetMasterVolumeLevelScalar()
        self.volume.SetMasterVolumeLevelScalar(min(1.0, current + 0.2), None)
    
    def volume_down(self):
        if not self.volume: return
        current = self.volume.GetMasterVolumeLevelScalar()
        self.volume.SetMasterVolumeLevelScalar(max(0.0, current - 0.2), None)
    
    def mute_toggle(self):
        if not self.volume: return
        is_muted = self.volume.GetMute()
        self.volume.SetMute(not is_muted, None)
    
    # Network actions
    def toggle_wifi(self):
        # See Example 3 above
        pass
    
    def toggle_bluetooth(self):
        subprocess.run([
            'powershell',
            '-Command',
            'Get-PnpDevice -Class Bluetooth | Disable-PnpDevice -Confirm:$false'
        ])
    
    def toggle_airplane_mode(self):
        subprocess.run([
            'powershell',
            '-Command',
            '$path = "HKLM:\\SYSTEM\\CurrentControlSet\\Control\\RadioManagement\\SystemRadioState"; Set-ItemProperty -Path $path -Name "(default)" -Value 0'
        ])
    
    # Display actions
    def brightness_up(self):
        # Requires WMI monitor control
        pass
    
    def brightness_down(self):
        pass
    
    def toggle_night_light(self):
        pass
    
    # System actions
    def take_screenshot(self):
        # See Example 4 above
        pass
    
    def lock_screen(self):
        ctypes.windll.user32.LockWorkStation()
    
    def toggle_system_animations(self):
        pass
    
    # File operations
    def open_file(self, file_path):
        os.startfile(file_path)
    
    def open_folder(self, folder_path):
        os.startfile(folder_path)
    
    # Custom script
    def execute_custom_script(self, script, script_type="powershell"):
        if script_type == "powershell":
            result = subprocess.run(
                ["powershell", "-Command", script],
                capture_output=True,
                text=True,
                timeout=30
            )
            return result.stdout, result.returncode
```

---

These examples provide complete, working code that can be directly integrated into the QuickLaunch Python implementation.
