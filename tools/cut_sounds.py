"""Cuts the game's sound samples out of ride footage and tidies them up.

Run from the game folder:  /usr/bin/python3 tools/cut_sounds.py
It only reads the footage. Each entry in CUTS is (name, kind, clip number, start second, length[, top frequency to keep]).
One-shots get a fast fade in and a fade out; loops get their ends cross-faded so they repeat
without a click, the wind rumble below 180 Hz taken off, and the hiss above about 4.5 kHz. Everything is set to the same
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
    # Sharp mechanical clicks: the best guesses at shifts. Kind 'shift' is used by the game; kind
    # 'shift_try' is only on the listening page, waiting for Finn to say yes. Change the word to
    # promote one. Finn kept shift_5 on 2026-12-16 and asked for more like it; shift_6 onwards are all from the trailside repair in clip 069, with hands on
    # the bike, so they are bike noises but may be brake levers or a quick release, not shifts.
    ('shift_5', 'shift', '069', 232.64, 0.30),
    ('shift_6', 'shift_try', '069', 303.39, 0.28),
    ('shift_7', 'shift_try', '069', 548.29, 0.28),
    ('shift_8', 'shift_try', '069', 720.09, 0.28),
    ('shift_9', 'shift_try', '069', 621.84, 0.28),
    ('shift_10', 'shift_try', '069', 233.18, 0.28),
    ('shift_11', 'shift_try', '069', 568.29, 0.28),
    ('shift_12', 'shift_try', '069', 719.48, 0.28),
    ('shift_13', 'shift_try', '069', 613.99, 0.28),
    ('shift_14', 'shift_try', '069', 611.63, 0.28),
    ('shift_15', 'shift_try', '069', 609.07, 0.28),
    # Not used: clip 082 has the cleanest clicks of all, but it is a kendama being played.
    # Rolling: tyres on the ground. The last number takes the highs off above that many Hz, which is
    # where the wind hiss sits. A pavement loop was tried (084 at 203 s) and dropped: it was all wind.
    ('roll_trail_1', 'roll', '069', 120.5, 3.4, 4500),   # leaf litter and dirt
    ('roll_trail_2', 'roll', '069', 161.0, 3.6, 4500),
    ('roll_coast', 'roll', '071', 63.5, 3.6, 5000),      # coasting, with a regular tick
]

ffmpeg = imageio_ffmpeg.get_ffmpeg_exe()
manifest = {}
for name, kind, clip, start, length, *top in CUTS:
    src = glob.glob(f'{FOOTAGE}/*_{clip}.mp4')[0]
    raw = subprocess.run([ffmpeg, '-loglevel', 'error', '-ss', str(start), '-t', str(length), '-i', src, '-vn', '-ac', '1', '-ar', str(SR),
                          '-f', 's16le', '-'], capture_output=True, check=True).stdout
    x = np.frombuffer(raw, np.int16).astype(np.float64) / 32768
    x = sosfiltfilt(butter(4, 180 if kind == 'roll' else 250, 'highpass', fs=SR, output='sos'), x)
    if top: x = sosfiltfilt(butter(4, top[0], 'lowpass', fs=SR, output='sos'), x)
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
