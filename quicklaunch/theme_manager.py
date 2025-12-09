from PyQt6.QtGui import QColor, QFont


class ThemeManager:
    def __init__(self):
        self.background = QColor(24, 28, 36, 230)
        self.text = QColor(240, 240, 245)
        self.tile_radius = 12
        self.font = QFont("Segoe UI", 10)

    def tile_color(self, value: str) -> QColor:
        if value.startswith("#") and len(value) in {7, 9}:
            return QColor(value)
        return QColor(88, 101, 242)

    def label_color(self) -> QColor:
        return self.text

    def sidebar_color(self) -> QColor:
        return self.background
