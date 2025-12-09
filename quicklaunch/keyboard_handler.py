import keyboard
from typing import Callable, Dict


class KeyboardHandler:
    def __init__(self):
        self.shortcuts: Dict[str, Callable] = {}

    def register(self, hotkey: str, callback: Callable):
        if hotkey in self.shortcuts:
            keyboard.remove_hotkey(hotkey)
        keyboard.add_hotkey(hotkey, callback, suppress=True)
        self.shortcuts[hotkey] = callback

    def unregister(self, hotkey: str):
        if hotkey in self.shortcuts:
            keyboard.remove_hotkey(hotkey)
            self.shortcuts.pop(hotkey)

    def clear(self):
        for hotkey in list(self.shortcuts.keys()):
            keyboard.remove_hotkey(hotkey)
        self.shortcuts.clear()
