"""Cuts the freehub's clicks (sounds/hub_tick.wav, sounds/hub_ratchet.wav) out of a free recording of a real freewheel.
sounds/SOURCES.md says whose they are, where it came from and its licence (public domain, CC0).

  python3 tools/make_clicks.py FOLDER     FOLDER holds the downloads, named as in TAKES; needs ffmpeg, numpy and scipy

Each file is single clicks (COUNT at most: only those with nothing else near), one every SLOT seconds, all with the same energy. src/freehub.js takes them apart again
and lays them round a hub's ratchet. WAV, not mp3: an mp3 starts a little late, and by a different amount in each browser.
"""
import pathlib, subprocess, sys, wave
import numpy as np
from scipy.signal import butter, find_peaks, sosfiltfilt

SR, OUT = 44100, pathlib.Path(__file__).resolve().parent.parent / 'sounds'
COUNT, SLOT, LEAD = 24, 0.024, 0.0025      # how many, seconds each, and how much of that comes before the click's loudest moment
# file, from, to (seconds): the wheel heard from a little way off, and close by, where its ring is left in. ALONE: no other click this near (seconds).
TAKES = {'hub_tick': ('161966.mp3', 180, 300), 'hub_ratchet': ('161966.mp3', 156, 176)}
ALONE = 0.024


def cut(path, a, b):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(a), '-t', str(b - a), '-i', str(path), '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    x = sosfiltfilt(butter(2, 600, 'hp', fs=SR, output='sos'), np.frombuffer(raw, np.float32).astype(float))      # no rumble of the stand or the room
    env = np.sqrt(np.convolve(x ** 2, np.ones(44) / 44, 'same'))
    at, _ = find_peaks(env, height=np.median(env) * 6, distance=int(0.004 * SR))
    n, lead = int(SLOT * SR), int(LEAD * SR)
    found = []
    for i, p in enumerate(at):
        near = min([abs(p - q) for q in at[max(0, i - 1):i + 2] if q != p] or [n])
        if near < ALONE * SR or p < lead or p + n > len(x):
            continue
        y = x[p - lead:p - lead + n].copy()
        found.append((env[p], np.sqrt((y[-n // 4:] ** 2).mean()) / env[p], y))
    mid = np.median([f[0] for f in found])
    found = [f for f in found if mid / 3 < f[0] < mid * 3]                 # the usual ones, not the freak ones
    found = sorted(found, key=lambda f: f[1])[:COUNT]                            # those with the least noise after them
    fade = np.minimum(1, np.arange(n) / (0.0008 * SR)) * np.minimum(1, (n - 1 - np.arange(n)) / (0.010 * SR))
    print(path.name, len(at), 'clicks,', len(found), 'kept')
    out = np.concatenate([f[2] * fade / np.sqrt((f[2] ** 2).sum()) for f in found])
    return out / np.abs(out).max() * 0.9


if __name__ == '__main__':
    for name, (file, a, b) in TAKES.items():
        x = cut(pathlib.Path(sys.argv[1]) / file, a, b)
        with wave.open(str(OUT / f'{name}.wav'), 'wb') as w:
            w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
            w.writeframes((x * 32767).astype('<i2').tobytes())
