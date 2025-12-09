import ctypes
import os
import sys
import win32api
import win32con
import win32event
import win32gui


class AccentPolicy(ctypes.Structure):
    _fields_ = [
        ("AccentState", ctypes.c_int),
        ("AccentFlags", ctypes.c_int),
        ("GradientColor", ctypes.c_int),
        ("AnimationId", ctypes.c_int),
    ]


class WindowCompositionAttributeData(ctypes.Structure):
    _fields_ = [
        ("Attribute", ctypes.c_int),
        ("Data", ctypes.c_void_p),
        ("SizeOfData", ctypes.c_size_t),
    ]


def apply_acrylic(hwnd: int, opacity: float):
    accent = AccentPolicy()
    accent.AccentState = 4
    accent.GradientColor = (int(opacity * 255) << 24) | 0x202020
    data = WindowCompositionAttributeData()
    data.Attribute = 19
    data.Data = ctypes.addressof(accent)
    data.SizeOfData = ctypes.sizeof(accent)
    ctypes.windll.user32.SetWindowCompositionAttribute(hwnd, ctypes.byref(data))


def ensure_single_instance(name: str = "QuickLaunchInstance") -> bool:
    handle = win32event.CreateMutex(None, False, name)
    if win32api.GetLastError() == win32con.ERROR_ALREADY_EXISTS:
        return False
    return True


def set_run_on_startup(executable_path: str):
    try:
        key = win32api.RegOpenKeyEx(win32con.HKEY_CURRENT_USER, r"Software\\Microsoft\\Windows\\CurrentVersion\\Run", 0, win32con.KEY_SET_VALUE)
        win32api.RegSetValueEx(key, "QuickLaunch", 0, win32con.REG_SZ, executable_path)
        win32api.RegCloseKey(key)
    except Exception:
        return


def set_animations_enabled(enabled: bool):
    try:
        key = win32api.RegOpenKeyEx(win32con.HKEY_CURRENT_USER, r"Control Panel\\Desktop\\WindowMetrics", 0, win32con.KEY_SET_VALUE)
        win32api.RegSetValueEx(key, "MinAnimate", 0, win32con.REG_SZ, "1" if enabled else "0")
        win32api.RegCloseKey(key)
    except Exception:
        return
