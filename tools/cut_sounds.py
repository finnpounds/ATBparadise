"""Cuts the game's sound samples out of ride footage and tidies them up.

Run from the game folder:  /usr/bin/python3 tools/cut_sounds.py
It only reads the footage. Each entry in CUTS is (name, kind, clip number, start second, length).
One-shots get a fast fade in and a fade out; loops get their ends cross-faded so they repeat
without a click, and the wind rumble below 120 Hz taken off. Everything is set to the same
loudness. Needs numpy, scipy and the ffmpeg that comes with imageio_ffmpeg.

The cuts were chosen from spectrograms, not by ear: listen to sounds/index.html and delete or
re-time anything that is wrong (a voice, a stick, not a shift at all).
"""
import glob, json, os, subprocess
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfiltfilt
import imageio_ffmpeg

# The small proxy copies of the footage: the cut times below were found in their sound.
# Nothing in that folder is changed.
FOOTAGE = '../../AutoEdit/proxies/newengland_ride'
SR = 44100
CUTS = [
    # sharp mechanical clicks: the best guesses at shifts
    ('shift_1', 'shift', '069', 610.22, 1.15),   # a click, two smaller ones, then a rattle
    ('shift_2', 'shift', '084', 15.40, 0.95),    # three clicks dying away
    ('shift_3', 'shift', '069', 322.29, 0.32),   # one hard click with a ring to it
    ('shift_4', 'shift', '069', 302.69, 0.32),   # a click with a metallic ring
    ('shift_5', 'shift', '069', 232.64, 0.30),   # a single clean click
    # Two more candidates (069 at 501.2 s and 620.4 s) were dropped: on the spectrogram one is a
    # thump and the other runs into a voice.
    # rolling: tyres on the ground, a few seconds each
    ('roll_trail_1', 'roll', '069', 120.5, 3.4),  # leaf litter and dirt
    ('roll_trail_2', 'roll', '069', 161.0, 3.6),
    ('roll_coast', 'roll', '071', 63.5, 3.6),     # coasting, with a regular tick
    ('roll_road', 'roll', '084', 203.0, 3.6),     # pavement at speed
]

ffmpeg = imageio_ffmpeg.get_ffmpeg_exe()
manifest = {}
for name, kind, clip, start, length in CUTS:
    src = glob.glob(f'{FOOTAGE}/*_{clip}.mp4')[0]
    raw = subprocess.run([ffmpeg, '-loglevel', 'error', '-ss', str(start), '-t', str(length), '-i', src, '-vn', '-ac', '1', '-ar', str(SR),
                          '-f', 's16le', '-'], capture_output=True, check=True).stdout
    x = np.frombuffer(raw, np.int16).astype(np.float64) / 32768
    x = sosfiltfilt(butter(4, 120 if kind == 'roll' else 250, 'highpass', fs=SR, output='sos'), x)
    if kind == 'roll':                         # cross-fade the tail into the head so the loop has no seam
        n = int(0.3 * SR); ramp = np.linspace(0, 1, n)
        x = np.concatenate([x[n:-n], x[-n:] * (1 - ramp) + x[:n] * ramp])
        x *= 0.07 / np.sqrt(np.mean(x ** 2))   # same loudness for every loop...
        x = np.tanh(x * 1.5) / 1.5              # ...with the loudest crackles rounded off instead of clipped
    else:
        fade_in, fade_out = int(0.002 * SR), int(0.04 * SR)
        x[:fade_in] *= np.linspace(0, 1, fade_in); x[-fade_out:] *= np.linspace(1, 0, fade_out)
        x *= 0.7 / np.abs(x).max()
    wavfile.write(f'sounds/{name}.wav', SR, (np.clip(x, -1, 1) * 32767).astype(np.int16))
    manifest.setdefault(kind, []).append(name)
    print(f'{name:14s} {len(x) / SR:5.2f} s  peak {np.abs(x).max():.2f} at {np.abs(x).argmax() / SR:.3f} s  rms {np.sqrt(np.mean(x ** 2)):.3f}')

json.dump(manifest, open('sounds/manifest.json', 'w'), indent=1)
rows = ''.join(f'<p><b>{n}</b> ({k})<br><audio controls {"loop" if k == "roll" else ""} src="{n}.wav"></audio></p>' for k, v in manifest.items() for n in v)
open('sounds/index.html', 'w').write('<!DOCTYPE html><meta charset="utf-8"><title>AltBike sounds</title><body style="font:15px sans-serif;max-width:560px;margin:30px auto">'
    '<h2>AltBike sound samples</h2><p>Cut from the ride footage by tools/cut_sounds.py. Listen to each; anything that is wrong can be deleted from the list in that file.</p>' + rows)
print('wrote', sum(len(v) for v in manifest.values()), 'samples,', sum(os.path.getsize(f) for f in glob.glob('sounds/*.wav')) // 1024, 'KB')
