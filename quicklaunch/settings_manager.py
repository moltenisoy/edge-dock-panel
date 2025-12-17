import json
import os
from dataclasses import dataclass, asdict, field
from typing import Dict, Optional


@dataclass
class Settings:
    width: int = 320
    background_color: str = "#1f2530"
    acrylic_opacity: float = 0.92
    background_image: Optional[str] = None
    grid_columns: int = 3
    grid_rows: int = 4
    tile_size: int = 80
    animation_speed: int = 250
    reduced_motion: bool = False
    dock_position: str = "left"
    preferred_terminal: str = "auto"
    use_hot_corners: bool = False
    corner_size: int = 24
    tray_click_action: str = "toggle"
    high_contrast: bool = False
    tile_scale: float = 1.0
    auto_hide: bool = True
    show_labels: bool = True
    edge_trigger_size: int = 5
    edge_trigger_delay: int = 200
    keyboard_shortcuts: Dict[str, str] = field(default_factory=lambda: {
        "toggle_sidebar": "ctrl+alt+l",
        "open_settings": "ctrl+alt+c",
        "show_sidebar": "ctrl+alt+q",
        "hide_sidebar": "ctrl+alt+h",
        "refresh_tiles": "ctrl+alt+r",
    })


class SettingsManager:
    def __init__(self, config_path: Optional[str] = None):
        if config_path is None:
            app_data = os.getenv("APPDATA") or os.path.expanduser("~")
            self.config_dir = os.path.join(app_data, "QuickLaunch")
            os.makedirs(self.config_dir, exist_ok=True)
            self.config_path = os.path.join(self.config_dir, "settings.json")
        else:
            self.config_dir = os.path.dirname(config_path)
            os.makedirs(self.config_dir, exist_ok=True)
            self.config_path = config_path
        self.settings = self.load()

    def load(self) -> Settings:
        if os.path.exists(self.config_path):
            try:
                with open(self.config_path, "r", encoding="utf-8") as file:
                    data = json.load(file)
                    return Settings(**data)
            except Exception:
                return Settings()
        return Settings()

    def save(self):
        with open(self.config_path, "w", encoding="utf-8") as file:
            json.dump(asdict(self.settings), file, indent=2)

    def update(self, **kwargs):
        changed = False
        for key, value in kwargs.items():
            if hasattr(self.settings, key):
                setattr(self.settings, key, value)
                changed = True
        if changed:
            self.save()

    def reset(self):
        self.settings = Settings()
        self.save()
