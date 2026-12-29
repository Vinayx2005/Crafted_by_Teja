"""Starts Penguin and keeps it running (double-click, or the Windows Startup shortcut made by `python launch.pyw --install`).
Already running: just opens the app window, so there is never a second copy listening on the microphone.
Otherwise it opens Penguin and stays in the background: if Penguin crashes or is killed it is started again. Only "Quit Penguin" in the button's right-click menu (exit code 0) stops it.
`python launch.pyw --uninstall` removes the Startup shortcut. Restarts and crash details go to penguin.log."""
import ctypes, os, subprocess, sys, time, urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
PYW = os.path.join(os.path.dirname(sys.executable), "pythonw.exe")

def running_url():
    for port in range(8765, 8776):
        try:
            if b"<title>Penguin" in urllib.request.urlopen(f"http://127.0.0.1:{port}/", timeout=0.6).read(4000): return f"http://127.0.0.1:{port}"
        except Exception: pass

def show(url):
    sys.path.insert(0, HERE); import ui; ui._url = url; ui.show_window()

def shortcut(install):
    """Add or remove Penguin in the user's Startup folder (paths go through the environment, so quotes or spaces in them are safe)."""
    ps = "$p = Join-Path ([Environment]::GetFolderPath('Startup')) 'Penguin.lnk'; "
    ps += ("$s = (New-Object -ComObject WScript.Shell).CreateShortcut($p); $s.TargetPath = $env:P_EXE; $s.Arguments = '\"' + $env:P_APP + '\"'; "
           "$s.WorkingDirectory = $env:P_DIR; $s.IconLocation = $env:P_ICO; $s.Save(); $p") if install else "Remove-Item -LiteralPath $p -ErrorAction SilentlyContinue"
    env = {**os.environ, "P_EXE": PYW, "P_APP": os.path.abspath(__file__), "P_DIR": HERE, "P_ICO": os.path.join(HERE, "ui", "penguin.ico")}
    subprocess.run(["powershell", "-NoProfile", "-Command", ps], env=env, check=True)

def supervise():
    env = {**os.environ, "PYTHONFAULTHANDLER": "1", "PYTHONUNBUFFERED": "1", "PYTHONIOENCODING": "utf-8:replace"}      # faulthandler: crashes inside native code (audio, Whisper) leave a trace too
    wait, args = 3, ["--window"]
    with open(os.path.join(HERE, "penguin.log"), "a", buffering=1, encoding="utf-8") as log:
        while True:
            t0 = time.time(); log.write(time.strftime("[%Y-%m-%d %H:%M:%S] starting Penguin\n"))
            code = subprocess.Popen([PYW, os.path.join(HERE, "penguin.py"), *args], cwd=HERE, env=env, stdin=subprocess.DEVNULL, stdout=log, stderr=log).wait()
            log.write(time.strftime("[%Y-%m-%d %H:%M:%S] ") + f"Penguin stopped (exit code {code})\n")
            if code == 0: return                                    # Quit Penguin
            wait = 3 if time.time() - t0 > 120 else min(wait * 2, 60)          # keeps failing at start-up: retry more and more slowly
            args = []; time.sleep(wait)                             # a window that is still open reconnects by itself

if __name__ == "__main__":
    if "--install" in sys.argv: shortcut(True)
    elif "--uninstall" in sys.argv: shortcut(False)
    elif url := running_url(): show(url)
    else:
        k = ctypes.WinDLL("kernel32", use_last_error=True); _mutex = k.CreateMutexW(None, False, "Local\\PenguinLauncher")
        if ctypes.get_last_error() != 183: supervise()              # 183 = ERROR_ALREADY_EXISTS: another launcher is already (re)starting Penguin
        else:
            for _ in range(90):
                if url := running_url(): show(url); break
                time.sleep(1)
