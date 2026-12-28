"""Makes the chain and the freehub's clicks (sounds/chain_*.mp3, sounds/hub_*.wav) from the folder of sounds Finn had ChatGPT make.

  python3 tools/make_drive.py FOLDER     needs ffmpeg, numpy and scipy

Each hub's file there is single clicks half a second apart. Here they come one every SLOT seconds, each cut from just before it and all with the same
energy; src/freehub.js takes them apart again and lays them round the hub's ratchet. A chain is only brought to one loudness, its peaks held."""
import pathlib, subprocess, sys
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfiltfilt

from make_made import db, held

SR, OUT = 44100, pathlib.Path(__file__).resolve().parent.parent / 'sounds'
CHAINS = ['chain_easy', 'chain_firm', 'chain_dry']
HUBS = ['hub_classic', 'hub_freewheel', 'hub_loud']
EVERY, SLOT, LEAD = 0.5, 0.06, 0.002        # s: between two clicks in ChatGPT's files; what each gets here (src/freehub.js SLOT); kept before its peak


def load(path):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(path), '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).astype(float)


def clicks(x):
    x = sosfiltfilt(butter(2, 200, 'high', fs=SR, output='sos'), x)        # the thud under a click hums once there are hundreds a second
    step, n, lead, out = int(EVERY * SR), int(SLOT * SR), int(LEAD * SR), []
    for i in range(0, len(x) - step // 2, step):
        at = max(0, i + int(np.abs(x[i:i + step]).argmax()) - lead)
        c = x[at:at + n].copy()
        if len(c) < n or np.abs(c).max() < 0.01:
            continue
        c[:lead // 2] *= np.linspace(0, 1, lead // 2)
        c[-n // 3:] *= np.linspace(1, 0, len(c[-n // 3:])) ** 2
        out.append(c / np.sqrt((c ** 2).sum()))
    return out


if __name__ == '__main__':
    files = {p.stem: p for p in pathlib.Path(sys.argv[1]).rglob('*.wav')}
    for name in HUBS:
        got = clicks(load(files[name + '_1']))
        x = np.concatenate(got)
        wavfile.write(OUT / f'{name}.wav', SR, (x / np.abs(x).max() * 0.9 * 32767).astype('<i2'))
        print(name, len(got), 'clicks')
    for name in CHAINS:
        x = sosfiltfilt(butter(2, 120, 'high', fs=SR, output='sos'), load(files[name]))[:, None]
        for _ in range(4):
            x = held(x * db(-27) / np.sqrt((x ** 2).mean()), SR, db(-13))
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 's16le', '-ar', str(SR), '-ac', '1', '-i', '-', '-map_metadata', '-1', '-b:a', '80k', str(OUT / f'{name}.mp3')],
                       input=(np.clip(x, -1, 1) * 32767).astype('<i2').tobytes(), check=True)
        print(name, f'{len(x) / SR:.1f} s')
