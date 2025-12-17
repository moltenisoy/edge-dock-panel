import time
import win32api
from PyQt6.QtCore import QThread, pyqtSignal
from PyQt6.QtWidgets import QApplication


class EdgeDetector(QThread):
    triggered = pyqtSignal()

    def __init__(self, dock_position: str = "left", trigger_size: int = 5, delay_ms: int = 200, use_hot_corners: bool = False, corner_size: int = 16):
        super().__init__()
        self.dock_position = dock_position
        self.trigger_size = trigger_size
        self.delay_ms = delay_ms
        self.use_hot_corners = use_hot_corners
        self.corner_size = corner_size
        self.running = True
        self.in_zone = False
        self.start_time = 0

    def run(self):
        while self.running:
            x, y = win32api.GetCursorPos()
            screen = QApplication.primaryScreen().geometry()
            in_zone = self._in_trigger_zone(x, y, screen)
            if in_zone and not self.in_zone:
                self.in_zone = True
                self.start_time = time.time()
            elif in_zone and self.in_zone:
                elapsed = (time.time() - self.start_time) * 1000
                if elapsed >= self.delay_ms:
                    self.triggered.emit()
                    self.in_zone = False
            elif not in_zone:
                self.in_zone = False
            time.sleep(0.1)

    def _in_trigger_zone(self, x: int, y: int, screen):
        if self.use_hot_corners and self._in_hot_corner(x, y, screen):
            return True
        if self.dock_position == "left":
            return x <= self.trigger_size
        if self.dock_position == "right":
            return x >= screen.width() - self.trigger_size
        if self.dock_position == "top":
            return y <= self.trigger_size
        if self.dock_position == "bottom":
            return y >= screen.height() - self.trigger_size
        return False

    def _in_hot_corner(self, x: int, y: int, screen):
        corner = self.corner_size
        checks = {
            "left": [
                x <= self.trigger_size and y <= corner,
                x <= self.trigger_size and y >= screen.height() - corner,
            ],
            "right": [
                x >= screen.width() - self.trigger_size and y <= corner,
                x >= screen.width() - self.trigger_size and y >= screen.height() - corner,
            ],
            "top": [
                y <= self.trigger_size and x <= corner,
                y <= self.trigger_size and x >= screen.width() - corner,
            ],
            "bottom": [
                y >= screen.height() - self.trigger_size and x <= corner,
                y >= screen.height() - self.trigger_size and x >= screen.width() - corner,
            ],
        }
        return any(checks.get(self.dock_position, []))

    def stop(self):
        self.running = False
        self.wait()
