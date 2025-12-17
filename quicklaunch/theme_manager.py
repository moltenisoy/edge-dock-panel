from PyQt6.QtGui import QColor, QFont

DEFAULT_BACKGROUND = QColor(26, 30, 38, 230)
HIGH_CONTRAST_BACKGROUND = QColor(16, 20, 28, 238)
DEFAULT_TEXT = QColor(240, 240, 245)
HIGH_CONTRAST_TEXT = QColor(255, 255, 255)


class ThemeManager:
    def __init__(self, high_contrast: bool = False, tile_scale: float = 1.0):
        self.high_contrast = high_contrast
        self.tile_scale = tile_scale
        self.background = HIGH_CONTRAST_BACKGROUND if high_contrast else DEFAULT_BACKGROUND
        self.text = HIGH_CONTRAST_TEXT if high_contrast else DEFAULT_TEXT
        self.tile_radius = 14
        base_size = max(9, int(10 * tile_scale))
        self.font = QFont("Segoe UI", base_size)
        self.font.setWeight(QFont.Weight.Medium)

    def tile_color(self, value: str) -> QColor:
        if value.startswith("#") and len(value) in {7, 9}:
            return QColor(value)
        return QColor(88, 101, 242)

    def label_color(self) -> QColor:
        return self.text

    def sidebar_color(self) -> QColor:
        return self.background

    def hover_color(self, value: str) -> QColor:
        color = self.tile_color(value)
        color = color.lighter(120)
        return color

    def pressed_color(self, value: str) -> QColor:
        color = self.tile_color(value)
        color = color.darker(115)
        return color
