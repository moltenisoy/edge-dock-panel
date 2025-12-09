from PyQt6.QtCore import QEasingCurve, QPoint, QPropertyAnimation, Qt
from PyQt6.QtWidgets import QApplication, QGridLayout, QMainWindow, QWidget
from action_executor import ActionExecutor
from settings_manager import SettingsManager
from theme_manager import ThemeManager
from tile_manager import TileManager, Tile
from ui_components import TileButton
from windows_api import apply_acrylic


class SidebarWindow(QMainWindow):
    def __init__(self, tile_manager: TileManager, action_executor: ActionExecutor, settings_manager: SettingsManager, theme_manager: ThemeManager):
        super().__init__()
        self.tile_manager = tile_manager
        self.action_executor = action_executor
        self.settings_manager = settings_manager
        self.theme = theme_manager
        self.animation = None
        self.setWindowFlags(Qt.WindowType.FramelessWindowHint | Qt.WindowType.WindowStaysOnTopHint | Qt.WindowType.Tool)
        self.setAttribute(Qt.WidgetAttribute.WA_TranslucentBackground)
        self.container = QWidget()
        self.grid = QGridLayout()
        self.grid.setSpacing(12)
        self.grid.setContentsMargins(12, 12, 12, 12)
        self.container.setLayout(self.grid)
        self.setCentralWidget(self.container)
        self.refresh_tiles()
        self.hide()

    def refresh_tiles(self):
        while self.grid.count():
            item = self.grid.takeAt(0)
            widget = item.widget()
            if widget:
                widget.deleteLater()
        tiles = self.tile_manager.get_tiles()
        settings = self.settings_manager.settings
        for index, tile in enumerate(tiles):
            button = TileButton(tile, self.theme)
            button.clicked.connect(lambda checked=False, t=tile: self._handle_tile(t))
            row = index // settings.grid_columns
            col = index % settings.grid_columns
            self.grid.addWidget(button, row, col)
        self.container.setStyleSheet(f"background-color: {self.theme.sidebar_color().name()}; border-radius: 14px;")

    def _handle_tile(self, tile: Tile):
        self.action_executor.execute(tile)
        if self.settings_manager.settings.auto_hide:
            self.hide()

    def position_sidebar(self):
        settings = self.settings_manager.settings
        screen = QApplication.primaryScreen().geometry()
        width = settings.width
        if settings.dock_position == "left":
            self.setGeometry(0, 0, width, screen.height())
        elif settings.dock_position == "right":
            self.setGeometry(screen.width() - width, 0, width, screen.height())
        elif settings.dock_position == "top":
            self.setGeometry(0, 0, screen.width(), width)
        elif settings.dock_position == "bottom":
            self.setGeometry(0, screen.height() - width, screen.width(), width)

    def show_sidebar(self):
        self.position_sidebar()
        apply_acrylic(int(self.winId()), self.settings_manager.settings.acrylic_opacity)
        self.animate_in()

    def animate_in(self):
        settings = self.settings_manager.settings
        self.animation = QPropertyAnimation(self, b"pos")
        self.animation.setDuration(settings.animation_speed)
        self.animation.setEasingCurve(QEasingCurve.Type.OutCubic)
        start = self.pos()
        if settings.dock_position == "left":
            start = QPoint(-settings.width, 0)
            end = QPoint(0, 0)
        elif settings.dock_position == "right":
            screen = QApplication.primaryScreen().geometry()
            start = QPoint(screen.width(), 0)
            end = QPoint(screen.width() - settings.width, 0)
        elif settings.dock_position == "top":
            start = QPoint(0, -settings.width)
            end = QPoint(0, 0)
        else:
            screen = QApplication.primaryScreen().geometry()
            start = QPoint(0, screen.height())
            end = QPoint(0, screen.height() - settings.width)
        self.move(start)
        self.show()
        self.animation.setEndValue(end)
        self.animation.start()

    def toggle(self):
        if self.isVisible():
            self.hide()
        else:
            self.show_sidebar()
