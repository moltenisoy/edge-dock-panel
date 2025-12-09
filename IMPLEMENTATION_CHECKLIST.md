# QuickLaunch Implementation Checklist

## Step-by-Step Guide for AI Code Agents

This checklist provides a sequential implementation plan for creating the QuickLaunch Windows desktop application. Follow each step in order for best results.

---

## Phase 1: Project Setup

### Step 1.1: Environment Setup
- [ ] Create project directory `quicklaunch/`
- [ ] Create virtual environment: `python -m venv venv`
- [ ] Activate environment: `venv\Scripts\activate`
- [ ] Create `requirements.txt` with dependencies:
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
- [ ] Install dependencies: `pip install -r requirements.txt`

### Step 1.2: Project Structure
- [ ] Create directory structure:
  ```
  quicklaunch/
  ├── main.py
  ├── sidebar.py
  ├── tile_manager.py
  ├── action_executor.py
  ├── settings_manager.py
  ├── edge_detector.py
  ├── keyboard_handler.py
  ├── ui_components.py
  ├── theme_manager.py
  ├── windows_api.py
  ├── requirements.txt
  └── assets/
      └── icon.ico
  ```

---

## Phase 2: Data Layer (Files 3, 5)

### Step 2.1: Settings Manager (settings_manager.py)
- [ ] Import required modules: `json`, `os`, `dataclasses`
- [ ] Define `Settings` dataclass with all fields:
  - [ ] `width: int = 300`
  - [ ] `background_color: str`
  - [ ] `acrylic_opacity: float = 0.95`
  - [ ] `grid_columns: int = 3`
  - [ ] `grid_rows: int = 4`
  - [ ] `tile_size: int = 80`
  - [ ] `animation_speed: int = 300`
  - [ ] `dock_position: str = "left"`
  - [ ] `auto_hide: bool = False`
  - [ ] `show_labels: bool = True`
  - [ ] `edge_trigger_size: int = 5`
  - [ ] `edge_trigger_delay: int = 200`
  - [ ] `keyboard_shortcuts: dict`
- [ ] Implement `SettingsManager` class:
  - [ ] `__init__(config_path=None)` - set AppData path
  - [ ] `load() -> Settings` - load from JSON
  - [ ] `save()` - write to JSON
  - [ ] `update(**kwargs)` - update and save
  - [ ] `reset_to_defaults()`
- [ ] Test: Create, save, load settings

### Step 2.2: Tile Manager (tile_manager.py)
- [ ] Import required modules: `sqlite3`, `dataclasses`, `uuid`, `time`
- [ ] Define `Tile` dataclass with all fields:
  - [ ] `id: str`
  - [ ] `title: str`
  - [ ] `action_type: str`
  - [ ] `icon: str`
  - [ ] `color: str`
  - [ ] `order: int`
  - [ ] `custom_script: Optional[str]`
  - [ ] `file_path: Optional[str]`
  - [ ] `created_at: int`
- [ ] Add `Tile.create_new()` static method
- [ ] Implement `TileManager` class:
  - [ ] `__init__(db_path)` - connect to SQLite
  - [ ] `init_database()` - create tables if not exist
  - [ ] `get_tiles() -> List[Tile]` - query all tiles
  - [ ] `get_tile(tile_id) -> Optional[Tile]` - query by ID
  - [ ] `add_tile(tile)` - INSERT
  - [ ] `update_tile(tile)` - UPDATE
  - [ ] `delete_tile(tile_id)` - DELETE
  - [ ] `reorder_tiles(tile_ids)` - UPDATE tile_order
- [ ] Test: CRUD operations on tiles

---

## Phase 3: System Integration (Files 10, 4)

### Step 3.1: Windows API (windows_api.py)
- [ ] Import: `ctypes`, `winreg`, `win32api`, `win32con`, `win32gui`
- [ ] Define structures for acrylic blur:
  - [ ] `AccentState` enum
  - [ ] `AccentPolicy` ctypes.Structure
  - [ ] `WindowCompositionAttribData` ctypes.Structure
- [ ] Implement `WindowsAPI` class with static methods:
  - [ ] `enable_acrylic_blur(hwnd, opacity)`
  - [ ] `read_registry(key_path, value_name)`
  - [ ] `write_registry(key_path, value_name, value)`
  - [ ] `enable_startup(app_name, exe_path)`
  - [ ] `disable_startup(app_name)`
  - [ ] `set_always_on_top(hwnd, enable)`
  - [ ] `set_window_transparency(hwnd, alpha)`
  - [ ] `get_screen_dimensions()`
  - [ ] `is_dark_mode_enabled()`
  - [ ] `show_toast_notification(title, message)`
- [ ] Test: Each API method independently

### Step 3.2: Action Executor (action_executor.py)
- [ ] Import: `pycaw`, `wmi`, `subprocess`, `win32api`, `PIL.ImageGrab`
- [ ] Implement `ActionExecutor` class:
  - [ ] `__init__()` - initialize audio interface
  - [ ] **Volume Control**:
    - [ ] `volume_up()` - increase by 20%
    - [ ] `volume_down()` - decrease by 20%
    - [ ] `mute_toggle()` - toggle mute
  - [ ] **Network Control**:
    - [ ] `toggle_airplane_mode()` - PowerShell/Registry
    - [ ] `toggle_wifi()` - WMI adapter control
    - [ ] `toggle_bluetooth()` - Device manager
  - [ ] **Display Control**:
    - [ ] `brightness_up()` - WMI monitor control
    - [ ] `brightness_down()` - WMI monitor control
    - [ ] `toggle_night_light()` - Registry edit
  - [ ] **System Actions**:
    - [ ] `take_screenshot()` - PIL ImageGrab
    - [ ] `lock_screen()` - LockWorkStation
    - [ ] `toggle_system_animations()` - Registry
  - [ ] **File Operations**:
    - [ ] `open_file(file_path)` - os.startfile
    - [ ] `open_folder(folder_path)` - os.startfile
  - [ ] **Custom Scripts**:
    - [ ] `execute_custom_script(script, type)` - subprocess
  - [ ] **Utilities**:
    - [ ] `show_notification(title, message)` - win10toast
- [ ] Test: Each action on real Windows system
- [ ] Add error handling with try-except for each method

---

## Phase 4: Background Services (Files 6, 7)

### Step 4.1: Edge Detector (edge_detector.py)
- [ ] Import: `PyQt6.QtCore.QThread`, `win32api`, `time`
- [ ] Implement `EdgeDetector(QThread)`:
  - [ ] Define `triggered` signal
  - [ ] `__init__(dock_position, trigger_size, delay_ms)`
  - [ ] `run()` - main loop:
    - [ ] Get cursor position with `win32api.GetCursorPos()`
    - [ ] Check if in trigger zone
    - [ ] Apply delay threshold
    - [ ] Emit `triggered` signal
    - [ ] Sleep 50ms
  - [ ] `check_trigger_zone(x, y, screen)` - geometry check
  - [ ] `stop()` - stop thread gracefully
  - [ ] Setters for position, size, delay
- [ ] Test: Trigger detection on each screen edge

### Step 4.2: Keyboard Handler (keyboard_handler.py)
- [ ] Import: `keyboard` library
- [ ] Implement `KeyboardHandler` class:
  - [ ] `__init__()` - initialize dictionaries
  - [ ] `register(hotkey, callback) -> bool`:
    - [ ] Use `keyboard.add_hotkey()`
    - [ ] Store in dictionary
    - [ ] Return success status
  - [ ] `unregister(hotkey)`:
    - [ ] Use `keyboard.remove_hotkey()`
    - [ ] Remove from dictionary
  - [ ] `unregister_all()` - cleanup
  - [ ] `update_hotkey(old, new)` - change binding
- [ ] Test: Register "ctrl+alt+l" and verify global trigger

---

## Phase 5: UI Layer (Files 9, 8)

### Step 5.1: Theme Manager (theme_manager.py)
- [ ] Import: `PyQt6.QtGui.QColor`, `dataclasses`
- [ ] Define `Theme` dataclass:
  - [ ] All color fields (background, foreground, etc.)
  - [ ] `tile_colors` dictionary
- [ ] Implement `ThemeManager` class:
  - [ ] `get_default_theme() -> Theme`
  - [ ] `get_stylesheet() -> str`:
    - [ ] Generate QSS for all widget types
    - [ ] Include hover/pressed states
    - [ ] Custom scrollbar styling
  - [ ] `apply_theme(app)` - set app stylesheet
  - [ ] `get_tile_color(name) -> str`
  - [ ] `lighten_color(color, amount)` - static method
  - [ ] `darken_color(color, amount)` - static method
- [ ] Test: Apply theme to test window

### Step 5.2: UI Components (ui_components.py)
- [ ] Import: All PyQt6.QtWidgets components
- [ ] **TileWidget (QPushButton)**:
  - [ ] Define signals: `executed`, `delete_requested`, `edit_requested`
  - [ ] `__init__(tile, action_executor)`
  - [ ] `setup_ui()` - apply styles, set icon/text
  - [ ] `execute_action()` - call ActionExecutor
  - [ ] `animate_success()` - QPropertyAnimation scale pulse
  - [ ] `contextMenuEvent()` - right-click menu
- [ ] **AddTileDialog (QDialog)**:
  - [ ] Define signal: `tile_added`
  - [ ] `setup_ui()`:
    - [ ] Title input (QLineEdit)
    - [ ] Action type combo (QComboBox)
    - [ ] Icon input (QLineEdit)
    - [ ] Color picker button
    - [ ] Conditional file path input
    - [ ] Conditional script input (QTextEdit)
    - [ ] Add/Cancel buttons
  - [ ] `on_action_changed(action_type)` - show/hide fields
  - [ ] `choose_color()` - QColorDialog
  - [ ] `add_tile()` - validate and emit signal
- [ ] **SettingsDialog (QDialog)**:
  - [ ] Define signal: `settings_changed`
  - [ ] `setup_ui()`:
    - [ ] Width slider (QSlider)
    - [ ] Grid columns/rows spinboxes
    - [ ] Dock position combo
    - [ ] Auto-hide checkbox
    - [ ] Show labels checkbox
    - [ ] Save/Cancel buttons
  - [ ] `save_settings()` - emit new settings
- [ ] Test: Open each dialog and verify functionality

---

## Phase 6: Main Sidebar (File 2)

### Step 6.1: Sidebar Window (sidebar.py)
- [ ] Import: `PyQt6.QtWidgets`, `PyQt6.QtCore`, `windows_api`
- [ ] Implement `SidebarWindow(QMainWindow)`:
  - [ ] Define signals: `tile_clicked`, `settings_requested`, `add_tile_requested`
  - [ ] `__init__(tile_manager, settings, action_executor)`:
    - [ ] Set frameless window flags
    - [ ] Set always on top
    - [ ] Set translucent background
    - [ ] Create main widget
    - [ ] Setup UI
  - [ ] `setup_ui()`:
    - [ ] Create QGridLayout for tiles
    - [ ] Add header with buttons
    - [ ] Add footer with settings/add buttons
  - [ ] `position_sidebar()`:
    - [ ] Calculate position based on dock_position
    - [ ] Set geometry
  - [ ] `enable_acrylic_blur()`:
    - [ ] Get window handle with `int(self.winId())`
    - [ ] Call `WindowsAPI.enable_acrylic_blur()`
  - [ ] `show_animated()`:
    - [ ] Create QPropertyAnimation
    - [ ] Set start/end positions (off-screen to on-screen)
    - [ ] Set easing curve (OutCubic)
    - [ ] Start animation
  - [ ] `hide_animated()`:
    - [ ] Reverse animation
  - [ ] `refresh_tiles()`:
    - [ ] Clear grid
    - [ ] Get tiles from manager
    - [ ] Create TileWidget for each
    - [ ] Add to grid
  - [ ] `apply_settings(settings)`:
    - [ ] Update geometry
    - [ ] Update grid size
    - [ ] Reposition
  - [ ] `mousePressEvent()` - detect clicks outside for auto-hide
- [ ] Test: Show/hide sidebar with animations

---

## Phase 7: Main Application (File 1)

### Step 7.1: Application Controller (main.py)
- [ ] Import: All manager classes, `PyQt6.QtWidgets.QApplication`, `pystray`
- [ ] Implement `QuickLaunchApp` class:
  - [ ] `__init__()`:
    - [ ] Create single-instance lock (win32event.CreateMutex)
    - [ ] Initialize QApplication
    - [ ] Create SettingsManager
    - [ ] Create TileManager
    - [ ] Create ActionExecutor
    - [ ] Create ThemeManager and apply theme
    - [ ] Create system tray icon
    - [ ] Create EdgeDetector
    - [ ] Create KeyboardHandler
    - [ ] Initialize sidebar as None
  - [ ] `create_tray_icon()`:
    - [ ] Create icon with pystray
    - [ ] Add menu items (Show, Settings, Exit)
    - [ ] Start in separate thread
  - [ ] `show_sidebar()`:
    - [ ] Create SidebarWindow if not exists
    - [ ] Call `show_animated()`
  - [ ] `hide_sidebar()`:
    - [ ] Call `hide_animated()`
  - [ ] `toggle_sidebar()`:
    - [ ] Check if visible, show or hide
  - [ ] `open_settings()`:
    - [ ] Create SettingsDialog
    - [ ] Connect `settings_changed` signal
    - [ ] Show dialog
  - [ ] `add_new_tile()`:
    - [ ] Create AddTileDialog
    - [ ] Connect `tile_added` signal
    - [ ] Show dialog
  - [ ] `on_tile_added(...)`:
    - [ ] Create Tile object
    - [ ] Add with TileManager
    - [ ] Refresh sidebar
  - [ ] `on_settings_changed(settings)`:
    - [ ] Update SettingsManager
    - [ ] Apply to EdgeDetector
    - [ ] Apply to Sidebar
  - [ ] `run()`:
    - [ ] Start EdgeDetector thread
    - [ ] Register keyboard shortcuts
    - [ ] Connect signals
    - [ ] Start QApplication event loop
    - [ ] Return exit code
- [ ] Add `if __name__ == "__main__":` block:
  - [ ] Create QuickLaunchApp
  - [ ] Call run()
  - [ ] Exit with code
- [ ] Test: Run application end-to-end

---

## Phase 8: Integration & Testing

### Step 8.1: Integration Testing
- [ ] Test complete flow:
  - [ ] Start application
  - [ ] Trigger sidebar with edge detection
  - [ ] Add a tile
  - [ ] Execute tile action
  - [ ] Verify real Windows action occurs
  - [ ] Reorder tiles
  - [ ] Change settings
  - [ ] Restart app and verify persistence
  - [ ] Test all keyboard shortcuts
  - [ ] Test system tray menu

### Step 8.2: Action Testing
For each action type, verify real execution:
- [ ] `volume-up` - increases system volume
- [ ] `volume-down` - decreases system volume
- [ ] `mute-toggle` - toggles mute
- [ ] `wifi-toggle` - toggles WiFi adapter
- [ ] `bluetooth-toggle` - toggles Bluetooth
- [ ] `airplane-mode` - toggles airplane mode
- [ ] `brightness-up` - increases brightness
- [ ] `brightness-down` - decreases brightness
- [ ] `night-light` - toggles night light
- [ ] `screenshot` - captures and saves screenshot
- [ ] `lock-screen` - locks Windows
- [ ] `disable-animations` - toggles animations
- [ ] `open-file` - opens specified file
- [ ] `open-folder` - opens folder in Explorer
- [ ] `custom-script` - executes PowerShell script

### Step 8.3: UI Testing
- [ ] Acrylic blur renders correctly
- [ ] Animations are smooth (60fps)
- [ ] Tiles are clickable and responsive
- [ ] Drag-and-drop works for reordering
- [ ] Dialogs open and close properly
- [ ] Toast notifications appear
- [ ] System tray icon is visible

### Step 8.4: Edge Cases
- [ ] Handle empty tile list
- [ ] Handle corrupted settings file
- [ ] Handle missing database
- [ ] Handle permission errors
- [ ] Handle script execution timeout
- [ ] Handle invalid file paths
- [ ] Handle network adapter not found
- [ ] Handle display brightness control unavailable

---

## Phase 9: Polish & Optimization

### Step 9.1: Error Handling
- [ ] Wrap all action executions in try-except
- [ ] Show user-friendly error messages
- [ ] Log errors to file
- [ ] Add error recovery logic

### Step 9.2: Performance Optimization
- [ ] Lazy-load heavy imports
- [ ] Cache tile list in memory
- [ ] Use connection pooling for database
- [ ] Optimize paint events
- [ ] Profile with cProfile

### Step 9.3: User Experience
- [ ] Add tooltips to all buttons
- [ ] Add "What's This?" help text
- [ ] Add keyboard focus indicators
- [ ] Ensure high DPI compatibility
- [ ] Test on multiple monitor setups

### Step 9.4: Logging
- [ ] Setup logging to file
- [ ] Log application lifecycle events
- [ ] Log action executions
- [ ] Log errors with stack traces
- [ ] Add debug mode flag

---

## Phase 10: Build & Distribution

### Step 10.1: Create Executable
- [ ] Install PyInstaller: `pip install pyinstaller`
- [ ] Create `.spec` file
- [ ] Configure hidden imports
- [ ] Add icon file
- [ ] Build: `pyinstaller quicklaunch.spec`
- [ ] Test executable on clean Windows machine

### Step 10.2: Create Installer (Optional)
- [ ] Install Inno Setup or NSIS
- [ ] Create installer script
- [ ] Include README and LICENSE
- [ ] Add uninstaller
- [ ] Test installation process

### Step 10.3: Documentation
- [ ] Create README.md
- [ ] Add usage instructions
- [ ] Document keyboard shortcuts
- [ ] Add troubleshooting section
- [ ] Include screenshots

---

## Verification Checklist

### Functionality ✓
- [ ] All 16 action types work correctly
- [ ] Edge detection triggers on all sides
- [ ] Keyboard shortcuts work globally
- [ ] Settings persist after restart
- [ ] Tiles can be added/deleted/reordered
- [ ] System tray icon functions properly
- [ ] Auto-hide works when enabled
- [ ] Custom scripts execute successfully

### Visual ✓
- [ ] Acrylic blur effect visible
- [ ] Animations are smooth
- [ ] Colors match theme
- [ ] Icons render properly
- [ ] Responsive to window resizing
- [ ] High DPI displays supported

### Performance ✓
- [ ] Startup time < 2 seconds
- [ ] Edge detection CPU < 1%
- [ ] No memory leaks during extended use
- [ ] Database operations fast (<50ms)
- [ ] UI remains responsive during actions

### Compatibility ✓
- [ ] Works on Windows 10 (1809+)
- [ ] Works on Windows 11
- [ ] Multi-monitor setup supported
- [ ] Different screen resolutions work
- [ ] Both light and dark themes

---

## File Size Estimate

| File | Estimated Lines | Complexity |
|------|----------------|------------|
| main.py | 200-250 | Medium |
| sidebar.py | 250-300 | High |
| tile_manager.py | 150-200 | Low |
| action_executor.py | 350-400 | High |
| settings_manager.py | 100-150 | Low |
| edge_detector.py | 80-100 | Medium |
| keyboard_handler.py | 80-100 | Low |
| ui_components.py | 400-500 | High |
| theme_manager.py | 150-200 | Low |
| windows_api.py | 200-250 | Medium |
| **Total** | **~2000-2500** | - |

---

## Common Pitfalls to Avoid

1. **Forgetting to initialize audio interface before use**
   - Solution: Initialize in ActionExecutor.__init__()

2. **Blocking UI thread with long operations**
   - Solution: Use QThread for background tasks

3. **Not handling permission errors**
   - Solution: Try-except with user notification

4. **Memory leak from unclosed dialogs**
   - Solution: Use `.deleteLater()` or proper cleanup

5. **Edge detection consuming too much CPU**
   - Solution: Use 50ms sleep in loop

6. **Hotkeys conflicting with system shortcuts**
   - Solution: Validate hotkey before registration

7. **Acrylic blur not working on Windows 10**
   - Solution: Check Windows version and fallback

8. **Database locked errors**
   - Solution: Use `timeout` parameter in sqlite3.connect()

9. **Script execution hanging application**
   - Solution: Use subprocess with timeout

10. **Settings not persisting**
    - Solution: Call `.save()` after every change

---

## Success Criteria

The implementation is complete when:
1. ✅ All 10 Python files are created
2. ✅ All 16 action types execute real Windows commands
3. ✅ Edge detection triggers sidebar automatically
4. ✅ Keyboard shortcuts work system-wide
5. ✅ Settings and tiles persist between sessions
6. ✅ Acrylic blur effect is visible
7. ✅ No crashes or exceptions during normal use
8. ✅ Application can be built into standalone .exe
9. ✅ Memory usage is reasonable (<100MB)
10. ✅ All tests pass

---

## Next Steps After Completion

1. **User Testing**: Get feedback from real users
2. **Bug Fixes**: Address reported issues
3. **Feature Additions**: Implement from Future Enhancements list
4. **Performance Tuning**: Optimize based on profiling
5. **Documentation**: Create user manual and video tutorials
6. **Distribution**: Publish to GitHub releases
7. **Auto-Update**: Implement update mechanism
8. **Localization**: Add multi-language support

---

## Estimated Implementation Time

For an experienced AI coding agent:
- **Phase 1-2** (Setup + Data): 30 minutes
- **Phase 3** (System Integration): 45 minutes
- **Phase 4** (Background Services): 30 minutes
- **Phase 5-6** (UI Layer): 60 minutes
- **Phase 7** (Main App): 30 minutes
- **Phase 8** (Testing): 45 minutes
- **Phase 9** (Polish): 30 minutes
- **Phase 10** (Build): 30 minutes

**Total: ~4-5 hours** of focused implementation

---

## Quick Start Command Sequence

```bash
# Setup
mkdir quicklaunch
cd quicklaunch
python -m venv venv
venv\Scripts\activate
pip install PyQt6 pywin32 pycaw wmi keyboard pillow win10toast comtypes

# Create files (follow checklist order)
# ... implement each file ...

# Test
python main.py

# Build
pip install pyinstaller
pyinstaller --onefile --windowed --icon=icon.ico main.py

# Run
dist\main.exe
```

---

This checklist ensures systematic, complete implementation of QuickLaunch with full real functionality.
