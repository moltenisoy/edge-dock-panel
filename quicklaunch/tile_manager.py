import json
import os
import sqlite3
import time
import uuid
from dataclasses import dataclass, asdict, fields
from typing import List, Optional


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
    def create(title: str, action_type: str, icon: str, color: str, order: int, custom_script: Optional[str] = None, file_path: Optional[str] = None):
        return Tile(
            id=str(uuid.uuid4()),
            title=title,
            action_type=action_type,
            icon=icon,
            color=color,
            order=order,
            custom_script=custom_script,
            file_path=file_path,
            created_at=int(time.time()),
        )


class TileManager:
    def __init__(self, db_path: Optional[str] = None):
        if db_path is None:
            app_data = os.getenv("APPDATA") or os.path.expanduser("~")
            db_dir = os.path.join(app_data, "QuickLaunch")
            os.makedirs(db_dir, exist_ok=True)
            self.db_path = os.path.join(db_dir, "quicklaunch.db")
        else:
            self.db_path = db_path
        self.conn = sqlite3.connect(self.db_path)
        self.conn.row_factory = sqlite3.Row
        self.init_database()
        self.ensure_defaults()

    def init_database(self):
        self.conn.execute(
            "CREATE TABLE IF NOT EXISTS tiles (id TEXT PRIMARY KEY, title TEXT NOT NULL, action_type TEXT NOT NULL, icon TEXT NOT NULL, color TEXT NOT NULL, tile_order INTEGER NOT NULL, custom_script TEXT, file_path TEXT, created_at INTEGER NOT NULL)"
        )
        self.conn.execute("CREATE INDEX IF NOT EXISTS idx_tile_order ON tiles(tile_order)")
        self.conn.commit()

    def get_tiles(self) -> List[Tile]:
        cursor = self.conn.execute("SELECT id, title, action_type, icon, color, tile_order as 'order', custom_script, file_path, created_at FROM tiles ORDER BY tile_order ASC")
        return [Tile(**dict(row)) for row in cursor.fetchall()]

    def add_tile(self, tile: Tile):
        self.conn.execute(
            "INSERT INTO tiles (id, title, action_type, icon, color, tile_order, custom_script, file_path, created_at) VALUES (?,?,?,?,?,?,?,?,?)",
            (tile.id, tile.title, tile.action_type, tile.icon, tile.color, tile.order, tile.custom_script, tile.file_path, tile.created_at),
        )
        self.conn.commit()

    def update_tile(self, tile_id: str, **kwargs):
        valid = {f.name for f in fields(Tile)} - {"id", "created_at"}
        assignments = []
        values = []
        for key, value in kwargs.items():
            column = "tile_order" if key == "order" else key
            if key in valid or column == "tile_order":
                assignments.append(f"{column} = ?")
                values.append(value)
        if assignments:
            values.append(tile_id)
            self.conn.execute(f"UPDATE tiles SET {', '.join(assignments)} WHERE id = ?", values)
            self.conn.commit()

    def delete_tile(self, tile_id: str):
        self.conn.execute("DELETE FROM tiles WHERE id = ?", (tile_id,))
        self.conn.commit()
        self._compact_order()

    def reorder_tiles(self, tile_ids: List[str]):
        for index, tile_id in enumerate(tile_ids):
            self.conn.execute("UPDATE tiles SET tile_order = ? WHERE id = ?", (index, tile_id))
        self.conn.commit()

    def export_tiles(self, path: str):
        tiles = [asdict(tile) for tile in self.get_tiles()]
        with open(path, "w", encoding="utf-8") as file:
            json.dump(tiles, file, indent=2)

    def import_tiles(self, path: str):
        with open(path, "r", encoding="utf-8") as file:
            tiles = json.load(file)
        with self.conn:
            self.conn.execute("DELETE FROM tiles")
            for index, data in enumerate(tiles):
                tile = Tile(**data)
                tile.order = index
                self.conn.execute(
                    "INSERT INTO tiles (id, title, action_type, icon, color, tile_order, custom_script, file_path, created_at) VALUES (?,?,?,?,?,?,?,?,?)",
                    (tile.id, tile.title, tile.action_type, tile.icon, tile.color, tile.order, tile.custom_script, tile.file_path, tile.created_at),
                )

    def ensure_defaults(self):
        cursor = self.conn.execute("SELECT COUNT(*) FROM tiles")
        count = cursor.fetchone()[0]
        if count == 0:
            defaults = [
                ("Volume Up", "volume-up", "🔊", "#6c63ff"),
                ("Volume Down", "volume-down", "🔉", "#ff9f1c"),
                ("Mute", "mute-toggle", "🔇", "#e63946"),
                ("WiFi", "wifi-toggle", "📶", "#2ec4b6"),
                ("Bluetooth", "bluetooth-toggle", "🅱️", "#8ac926"),
                ("Brightness Up", "brightness-up", "💡", "#ffd166"),
                ("Brightness Down", "brightness-down", "🌙", "#3a86ff"),
                ("Screenshot", "screenshot", "📸", "#ef476f"),
                ("Lock", "lock-screen", "🔒", "#1d3557"),
                ("Animations", "disable-animations", "✨", "#8338ec"),
                ("Night Light", "night-light", "🌃", "#118ab2"),
                ("Airplane", "airplane-mode", "✈️", "#f77f00"),
                ("Task Manager", "task-manager", "🧭", "#00b4d8"),
                ("Notepad", "open-notepad", "📝", "#06d6a0"),
                ("Terminal", "open-terminal", "⌨️", "#f25f5c"),
                ("Settings", "open-settings-app", "⚙️", "#a78bfa"),
                ("Clipboard", "clipboard-settings", "📋", "#2b9348"),
            ]
            for index, item in enumerate(defaults):
                tile = Tile.create(item[0], item[1], item[2], item[3], index)
                self.add_tile(tile)

    def _compact_order(self):
        tiles = self.get_tiles()
        for index, tile in enumerate(tiles):
            if tile.order != index:
                self.conn.execute("UPDATE tiles SET tile_order = ? WHERE id = ?", (index, tile.id))
        self.conn.commit()
