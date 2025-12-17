from PyQt6.QtCore import Qt
from PyQt6.QtGui import QFont
from PyQt6.QtWidgets import QPushButton, QVBoxLayout, QWidget, QLabel
from tile_manager import Tile
from theme_manager import ThemeManager

BASE_TILE_HEIGHT = 80
ICON_FONT_BASE = 22
ICON_FONT_MIN = 18
MIN_TILE_HEIGHT = 64


class TileButton(QPushButton):
    def __init__(self, tile: Tile, theme: ThemeManager, parent=None):
        super().__init__(parent)
        self.tile = tile
        self.theme = theme
        self.setCursor(Qt.CursorShape.PointingHandCursor)
        self.setCheckable(False)
        self.setAccessibleName(tile.title)
        scaled_height = int(BASE_TILE_HEIGHT * self.theme.tile_scale)
        self.setMinimumHeight(max(MIN_TILE_HEIGHT, scaled_height))
        self.setStyleSheet(self._style())
        layout = QVBoxLayout()
        layout.setSpacing(6)
        layout.setContentsMargins(10, 10, 10, 10)
        icon_label = QLabel(tile.icon)
        icon_label.setAlignment(Qt.AlignmentFlag.AlignCenter)
        icon_label.setFont(QFont("Segoe UI Emoji", max(ICON_FONT_MIN, int(ICON_FONT_BASE * self.theme.tile_scale))))
        text_label = QLabel(tile.title)
        text_label.setAlignment(Qt.AlignmentFlag.AlignCenter)
        text_label.setFont(self.theme.font)
        text_label.setStyleSheet(f"color: {self.theme.label_color().name()}")
        layout.addWidget(icon_label)
        layout.addWidget(text_label)
        container = QWidget()
        container.setLayout(layout)
        container.setAttribute(Qt.WidgetAttribute.WA_TransparentForMouseEvents, True)
        container_layout = QVBoxLayout()
        container_layout.setContentsMargins(0, 0, 0, 0)
        container_layout.addWidget(container)
        self.setLayout(container_layout)

    def _style(self) -> str:
        color = self.theme.tile_color(self.tile.color).name()
        hover = self.theme.hover_color(self.tile.color).name()
        pressed = self.theme.pressed_color(self.tile.color).name()
        radius = self.theme.tile_radius
        return (
            "QPushButton{"
            f"background-color:{color};border:none;border-radius:{radius}px;color:#ffffff;"
            "padding: 6px;"
            "}"
            f"QPushButton:hover{{background-color:{hover};}}"
            f"QPushButton:pressed{{background-color:{pressed};}}"
        )
