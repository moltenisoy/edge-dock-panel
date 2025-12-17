import ctypes
import os
import shutil
import subprocess
import time
from ctypes import POINTER, cast
from pathlib import Path
from typing import Callable, Dict

import wmi
from comtypes import CLSCTX_ALL
from PIL import ImageGrab
from pycaw.pycaw import AudioUtilities, IAudioEndpointVolume
from tile_manager import Tile
from win10toast import ToastNotifier
import win32api
import win32con
from windows_api import set_animations_enabled


class ActionExecutor:
    def __init__(self, preferred_terminal: str = "auto"):
        devices = AudioUtilities.GetSpeakers()
        interface = devices.Activate(IAudioEndpointVolume._iid_, CLSCTX_ALL, None)
        self.volume = cast(interface, POINTER(IAudioEndpointVolume))
        self.wmi = wmi.WMI()
        self.toaster = ToastNotifier()
        self.preferred_terminal = preferred_terminal.lower()

    def execute(self, tile: Tile):
        actions: Dict[str, Callable] = {
            "volume-up": self.volume_up,
            "volume-down": self.volume_down,
            "mute-toggle": self.mute_toggle,
            "airplane-mode": self.toggle_airplane_mode,
            "wifi-toggle": self.toggle_wifi,
            "bluetooth-toggle": self.toggle_bluetooth,
            "disable-animations": self.toggle_system_animations,
            "brightness-up": self.brightness_up,
            "brightness-down": self.brightness_down,
            "night-light": self.toggle_night_light,
            "screenshot": self.take_screenshot,
            "lock-screen": self.lock_screen,
            "open-file": lambda: self.open_file(tile.file_path),
            "open-folder": lambda: self.open_folder(tile.file_path),
            "custom-script": lambda: self.execute_custom_script(tile.custom_script or ""),
            "task-manager": self.open_task_manager,
            "open-notepad": self.open_notepad,
            "open-terminal": self.open_terminal,
            "open-settings-app": self.open_settings_app,
            "clipboard-settings": self.open_clipboard_settings,
            "folder": lambda: None,
        }
        action = actions.get(tile.action_type)
        if action:
            action()

    def volume_up(self):
        current = self.volume.GetMasterVolumeLevelScalar()
        self.volume.SetMasterVolumeLevelScalar(min(1.0, current + 0.1), None)
        self._notify("Volume increased")

    def volume_down(self):
        current = self.volume.GetMasterVolumeLevelScalar()
        self.volume.SetMasterVolumeLevelScalar(max(0.0, current - 0.1), None)
        self._notify("Volume decreased")

    def mute_toggle(self):
        muted = self.volume.GetMute()
        self.volume.SetMute(not muted, None)
        self._notify("Mute toggled")

    def toggle_airplane_mode(self):
        script = """
        $path = 'HKLM:\\SYSTEM\\CurrentControlSet\\Control\\RadioManagement\\SystemRadioState'
        $value = (Get-ItemProperty -Path $path).'(default)'
        $target = if ($value -eq 1) { 0 } else { 1 }
        Set-ItemProperty -Path $path -Name '(default)' -Value $target
        """
        try:
            result = subprocess.run(["powershell", "-Command", script], shell=False, capture_output=True)
            if result.returncode == 0:
                self._notify("Airplane mode toggled")
            else:
                self._notify("Airplane mode change requires administrator access")
        except Exception:
            self._notify("Airplane mode change failed")

    def toggle_wifi(self):
        adapters = self.wmi.Win32_NetworkAdapter(NetEnabled=True)
        for adapter in adapters:
            name = adapter.Name.lower()
            if "wi-fi" in name or "wireless" in name:
                if adapter.NetEnabled:
                    adapter.Disable()
                else:
                    adapter.Enable()
                self._notify("WiFi toggled")
                break

    def toggle_bluetooth(self):
        script = "Get-PnpDevice -Class Bluetooth | ForEach-Object { if ($_.Status -eq 'OK') { Disable-PnpDevice -InstanceId $_.InstanceId -Confirm:$false } else { Enable-PnpDevice -InstanceId $_.InstanceId -Confirm:$false } }"
        subprocess.run(["powershell", "-Command", script], shell=False)
        self._notify("Bluetooth toggled")

    def brightness_up(self):
        try:
            wmi_obj = wmi.WMI(namespace="wmi")
            levels = wmi_obj.WmiMonitorBrightness()
            methods = wmi_obj.WmiMonitorBrightnessMethods()
            for monitor in levels:
                value = min(100, monitor.CurrentBrightness + 10)
                methods[0].WmiSetBrightness(value, 0)
            self._notify("Brightness increased")
        except Exception:
            self._notify("Brightness control unavailable")

    def brightness_down(self):
        try:
            wmi_obj = wmi.WMI(namespace="wmi")
            levels = wmi_obj.WmiMonitorBrightness()
            methods = wmi_obj.WmiMonitorBrightnessMethods()
            for monitor in levels:
                value = max(0, monitor.CurrentBrightness - 10)
                methods[0].WmiSetBrightness(value, 0)
            self._notify("Brightness decreased")
        except Exception:
            self._notify("Brightness control unavailable")

    def toggle_night_light(self):
        script = """
        $path = 'HKCU:\\Software\\Microsoft\\Windows\\CurrentVersion\\CloudStore\\Store\\Cache\\DefaultAccount\\$$windows.data.bluelightreduction.bluelightreductionstate\\Current'
        $data = (Get-ItemProperty -Path $path).Data
        $bytes = [byte[]]$data
        if ($bytes.Length -ge 20) {
            $bytes[19] = if ($bytes[19] -eq 1) { 0 } else { 1 }
            Set-ItemProperty -Path $path -Name Data -Value ([byte[]]$bytes)
        }
        """
        subprocess.run(["powershell", "-Command", script], shell=False)
        self._notify("Night light toggled")

    def take_screenshot(self):
        timestamp = time.strftime("%Y%m%d_%H%M%S")
        filename = f"screenshot_{timestamp}.png"
        folder = os.path.join(os.path.expanduser("~"), "Pictures")
        os.makedirs(folder, exist_ok=True)
        path = os.path.join(folder, filename)
        image = ImageGrab.grab()
        image.save(path)
        self._notify(f"Screenshot saved to {path}")

    def lock_screen(self):
        ctypes.windll.user32.LockWorkStation()

    def open_file(self, path: str):
        if self._valid_path(path) and os.path.exists(path):
            os.startfile(path)

    def open_folder(self, path: str):
        if self._valid_path(path) and os.path.isdir(path):
            os.startfile(path)

    def execute_custom_script(self, script: str):
        if not script:
            return
        path = Path(script).expanduser()
        if not self._valid_path(str(path)) or not path.exists():
            return
        mode = "batch" if path.suffix.lower() == ".bat" else "powershell"
        executed = False
        if mode == "powershell":
            subprocess.run(["powershell", "-NoProfile", "-ExecutionPolicy", "RemoteSigned", "-File", str(path)], shell=False)
            executed = True
        elif mode == "batch":
            subprocess.run(["cmd", "/c", str(path)], shell=False)
            executed = True
        if executed:
            self._notify("Script executed")

    def open_task_manager(self):
        try:
            os.startfile("taskmgr.exe")
            self._notify("Task Manager opened")
        except OSError:
            self._notify("Task Manager unavailable")

    def open_notepad(self):
        try:
            os.startfile("notepad.exe")
            self._notify("Notepad opened")
        except OSError:
            self._notify("Notepad unavailable")

    def open_terminal(self):
        try:
            terminal = shutil.which("wt.exe")
            if self.preferred_terminal == "wt" and terminal:
                os.startfile(terminal)
            elif self.preferred_terminal == "cmd":
                os.startfile("cmd.exe")
            elif terminal:
                os.startfile(terminal)
            else:
                os.startfile("cmd.exe")
            self._notify("Terminal opened")
        except OSError:
            self._notify("Terminal unavailable")

    def open_settings_app(self):
        try:
            os.startfile("ms-settings:")
            self._notify("Settings opened")
        except OSError:
            self._notify("Settings unavailable")

    def open_clipboard_settings(self):
        try:
            os.startfile("ms-settings:clipboard")
            self._notify("Clipboard settings opened")
        except OSError:
            self._notify("Clipboard settings unavailable")

    def toggle_system_animations(self):
        try:
            key = win32api.RegOpenKeyEx(win32con.HKEY_CURRENT_USER, r"Control Panel\\Desktop", 0, win32con.KEY_READ)
            current, _ = win32api.RegQueryValueEx(key, "MinAnimate")
            win32api.RegCloseKey(key)
            target = "0" if str(current) == "1" else "1"
            set_animations_enabled(target == "1")
            self._notify("Animations toggled")
        except Exception:
            set_animations_enabled(False)
            self._notify("Animations disabled")

    def _notify(self, message: str):
        try:
            self.toaster.show_toast("QuickLaunch", message, duration=3, threaded=True)
        except Exception:
            return

    def _valid_path(self, path: str) -> bool:
        if not path:
            return False
        resolved = Path(path).expanduser().resolve()
        return resolved.is_absolute() and resolved.exists()
