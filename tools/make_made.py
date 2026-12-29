"""Makes the game's copies of the sounds Finn had ChatGPT make (sounds/made/*.mp3) from the folder of WAVs: python3 tools/make_made.py <folder> [name ...]
(a name is one file or all the takes of a sound; the ones the game plays are listed in src/recorded.js)
The folder itself (gpt-sounds/) stays out of git. src/recorded.js plays what this writes and says how loud; every file here is brought to one loudness, so
the numbers there mean the same for each. A sound that goes on: rumble cut, stereo, about -23 dB of loudness with its peaks held to 11 dB over that.
Its ends are not joined here, as an mp3 grows a little silence at each end: recorded.js laps them. A sound that happens once: mono, cut close, its peak at -3 dB.
Needs numpy, scipy and ffmpeg."""
import os, re, subprocess, sys
import numpy as np
from scipy.io import wavfile
from scipy.ndimage import maximum_filter1d, uniform_filter1d
from scipy.signal import butter, sosfilt, sosfiltfilt

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'sounds', 'made')
LOOPS = {'lift_ride', 'lift_station', 'train_ride', 'market_night', 'room_bar', 'room_cafe', 'street_day', 'street_square', 'dock', 'fire_camp',
         'rain_roof', 'rain_tent', 'tub', 'falls_near', 'park_skate', 'cat_purr', 'board_roll', 'reel',
         'skid_dirt', 'skid_dirt_soft', 'skid_dirt_hard', 'skid_gravel', 'skid_loam', 'skid_mud', 'skid_sand', 'skid_rock', 'skid_pavement', 'skid_wet_pavement', 'skid_wood', 'skid_snow',
         'brake_rim', 'brake_rim_hard', 'brake_rim_wet', 'brake_disc', 'brake_disc_hard', 'brake_disc_wet', 'brake_coaster'}
# Tyres rolling: a slow and a fast one of each ground, nothing in them over 6 kHz (recorded.js GROUNDS).
TYRES = {f'{k}_{v}' for k in ('dirt_packed', 'gravel_loose', 'pavement', 'pine_needles', 'grass', 'mud', 'sand', 'snow_fresh', 'snow_packed', 'boardwalk', 'leaves') for v in ('slow', 'fast')}
LOOPS |= TYRES
STEREO = {'train_pass', 'thunder_near', 'thunder_far'}          # once, but wide
# Below this (Hz) is a boom on small speakers and nothing else; and the tops of the hissy ones.
LOW = {'lift_ride': 80, 'train_ride': 70, 'train_pass': 60, 'street_square': 80, 'street_day': 70, 'tub': 70, 'cat_purr': 40, 'thunder_far': 35, 'thunder_near': 35, 'ice_groan': 40,
       'land_soft': 45, 'land_mid': 45, 'land_big': 45, 'land_road': 45, 'land_wood': 45, 'land_snow': 45, 'chain_slap': 60, 'bike_lay': 60, 'wheel_true': 150, 'seatpost_slide': 110}
TOP = {'reel': 4500, 'can': 9000, 'room_cafe': 8000, 'falls_near': 7000, 'pour_coffee': 9000, 'rain_tent': 9000, 'rain_roof': 8000,
       'ratchet_pull': 4000, 'barrel_adjust': 5000, 'allen_turn': 6000, 'clip_in': 6000, 'clip_out': 5000, 'rear_wait_pull': 6000, 'rear_wait_release': 6000, 'front_wait_release': 6000, 'pedal_thread': 6000,
       'pedal_after_one': 7000, 'pedal_after_many': 7000, 'pedal_after_both': 7000, 'drop_old': 7000, 'drop_ramped': 7000, 'cassette_on': 7000, 'quick_link': 6000, 'chain_back_on': 6000}
db = lambda v: 10 ** (v / 20)


def held(x, sr, top):
    """Peaks brought down to `top`, looking 10 ms ahead, so no crack stands far out of a quiet bed."""
    peak = maximum_filter1d(np.abs(x).max(axis=1), int(0.02 * sr))
    return x * uniform_filter1d(np.minimum(1, top / np.maximum(peak, 1e-9)), int(0.02 * sr))[:, None]


def kept(name):
    """What a file is called here: his takes come as _1, _01 or _a, and some loops say so."""
    m = re.fullmatch(r'(.+)_(\d+|[a-c])', name.removesuffix('_loop'))
    return f"{m[1]}_{int(m[2]) if m[2].isdigit() else ord(m[2]) - 96:02}" if m else name.removesuffix('_loop')


def make(path, name):
    sr, x = wavfile.read(path)
    x = (x / 32768.0).reshape(len(x), -1)
    kind = name.rstrip('0123456789').rstrip('_')
    x = sosfiltfilt(butter(2, LOW.get(kind, 30), 'high', fs=sr, output='sos'), x, axis=0)
    if kind in TOP:
        x = sosfilt(butter(1, TOP[kind], 'low', fs=sr, output='sos'), x, axis=0)
    if name in LOOPS:
        loud = -32 if name in TYRES else -23                     # tyres.js holds down what is over -18 dB: these are even already, and should keep their grains
        for _ in range(4):                                       # loudness up, peaks held: a few rounds settle it
            x = held(x * db(loud) / np.sqrt((x ** 2).mean()), sr, db(-12))
        rate, chans = ('80k', 2) if x.shape[1] == 2 else ('48k' if name in TYRES else '56k', 1)
    else:
        if kind not in STEREO:
            x = x.mean(axis=1, keepdims=True)
        level = maximum_filter1d(np.abs(x).max(axis=1), int(0.004 * sr))
        top = level.max()
        a = max(0, int(np.argmax(level > top * db(-34))) - int(0.003 * sr))
        b = len(level) - int(np.argmax(level[::-1] > top * db(-46)))
        x = x[a:min(len(x), b + int(0.03 * sr))] * db(-3) / top
        up, down = int(0.002 * sr), min(len(x) // 3, int(0.03 * sr if len(x) < sr else 0.25 * sr))
        x[:up] *= np.linspace(0, 1, up)[:, None]
        x[-down:] *= np.linspace(1, 0, down)[:, None] ** 2
        rate, chans = ('96k', 2) if x.shape[1] == 2 else ('64k', 1)
    raw = (np.clip(x, -1, 1) * 32767).astype('<i2').tobytes()
    to = os.path.join(OUT, name + '.mp3')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 's16le', '-ar', str(sr), '-ac', str(x.shape[1]), '-i', '-', '-map_metadata', '-1', '-ar', '44100', '-ac', str(chans), '-b:a', rate, to], input=raw, check=True)
    rms = 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9)
    print(f'{name:16} {len(x) / sr:6.2f} s  loudness {rms:6.1f}  peak {20 * np.log10(np.abs(x).max()):6.1f}  {os.path.getsize(to) // 1024} KB')


if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    only = set(sys.argv[2:])
    for folder, _, files in sorted(os.walk(sys.argv[1])):
        for f in sorted(files):
            name = kept(f[:-4])
            if f.endswith('.wav') and (not only or name in only or re.sub(r'_\d\d$', '', name) in only):
                make(os.path.join(folder, f), name)
