@echo off
python -m venv venv
call venv\Scripts\activate.bat
pip install --upgrade pip
pip install PyQt6 pywin32 pycaw comtypes wmi keyboard pillow pystray win10toast
