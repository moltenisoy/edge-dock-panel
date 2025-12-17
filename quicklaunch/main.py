import os
import sys
from PyQt6.QtGui import QIcon
from PyQt6.QtWidgets import QAction, QApplication, QMenu, QStyle, QSystemTrayIcon
from action_executor import ActionExecutor
from edge_detector import EdgeDetector
from keyboard_handler import KeyboardHandler
from settings_manager import SettingsManager
from sidebar import SidebarWindow
from theme_manager import ThemeManager
from tile_manager import TileManager
from windows_api import ensure_single_instance, set_run_on_startup


class QuickLaunchApp:
    def __init__(self):
        if not ensure_single_instance():
            sys.exit(0)
        self.app = QApplication(sys.argv)
        self.settings = SettingsManager()
        self.tile_manager = TileManager()
        self.action_executor = ActionExecutor(self.settings.settings.preferred_terminal)
        self.theme = ThemeManager(self.settings.settings.high_contrast, self.settings.settings.tile_scale)
        self.sidebar = SidebarWindow(self.tile_manager, self.action_executor, self.settings, self.theme)
        self.keyboard_handler = KeyboardHandler()
        self.edge_detector = EdgeDetector(
            self.settings.settings.dock_position,
            self.settings.settings.edge_trigger_size,
            self.settings.settings.edge_trigger_delay,
            self.settings.settings.use_hot_corners,
            self.settings.settings.corner_size,
        )
        self.edge_detector.triggered.connect(self.sidebar.show_sidebar)
        self.edge_detector.start()
        self.tray_icon = self._create_tray_icon()
        self._register_hotkeys()
        exe_path = sys.executable if sys.executable else os.path.abspath(sys.argv[0])
        set_run_on_startup(exe_path)

    def _create_tray_icon(self):
        tray = QSystemTrayIcon()
        icon_path = os.path.join(os.path.dirname(__file__), "icon.ico")
        fallback_icon = self.app.style().standardIcon(QStyle.StandardPixmap.SP_ComputerIcon)
        tray.setIcon(QIcon(icon_path) if os.path.exists(icon_path) else fallback_icon)
        menu = QMenu()
        show_action = QAction("Show", tray)
        hide_action = QAction("Hide", tray)
        exit_action = QAction("Exit", tray)
        show_action.triggered.connect(self.sidebar.show_sidebar)
        hide_action.triggered.connect(self.sidebar.hide)
        exit_action.triggered.connect(self.shutdown)
        menu.addAction(show_action)
        menu.addAction(hide_action)
        menu.addSeparator()
        menu.addAction(exit_action)
        tray.setContextMenu(menu)
        tray.activated.connect(self._tray_clicked)
        tray.show()
        return tray

    def _tray_clicked(self, reason):
        if reason == QSystemTrayIcon.ActivationReason.Trigger:
            action = self.settings.settings.tray_click_action
            if action == "show":
                self.sidebar.show_sidebar()
            elif action == "hide":
                self.sidebar.hide()
            else:
                self.sidebar.toggle()

    def _register_hotkeys(self):
        shortcuts = self.settings.settings.keyboard_shortcuts
        self.keyboard_handler.register(shortcuts.get("toggle_sidebar", "ctrl+alt+l"), self.sidebar.toggle)
        self.keyboard_handler.register(shortcuts.get("show_sidebar", "ctrl+alt+q"), self.sidebar.show_sidebar)
        self.keyboard_handler.register(shortcuts.get("hide_sidebar", "ctrl+alt+h"), self.sidebar.hide)
        self.keyboard_handler.register(shortcuts.get("refresh_tiles", "ctrl+alt+r"), self.sidebar.refresh_tiles)

    def run(self):
        self.sidebar.show_sidebar()
        sys.exit(self.app.exec())

    def shutdown(self):
        self.edge_detector.stop()
        self.keyboard_handler.clear()
        self.tray_icon.hide()
        self.sidebar.hide()
        self.app.quit()


if __name__ == "__main__":
    QuickLaunchApp().run()
