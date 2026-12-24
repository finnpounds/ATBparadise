"""Makes the tyre recordings the game rolls on (sounds/roll_dirt.mp3, roll_gravel.mp3, roll_road.mp3) and the chain it
pedals with (chain_slow.mp3, chain_quick.mp3) out of free field recordings. sounds/SOURCES.md says whose they are, where each came from and its licence (all public domain, CC0).

  python3 tools/make_rolls.py FOLDER     FOLDER holds the downloads, named as in TAKES (names after it: only those); needs ffmpeg, numpy and scipy

Each recording's good stretches are brought to one tone (so a piece of one can follow a piece of another), evened out (a rider
speeding up or slowing down would be heard as a swell: the game does its own), rid of the steady rush under the ground's own
sounds (`still`), its loudest pops held down, and joined.
src/tyres.js never plays a file from end to end: it picks pieces out of it.
"""
import pathlib, subprocess, sys
import numpy as np
from scipy.ndimage import maximum_filter1d, median_filter, uniform_filter1d
from scipy.signal import istft, stft, welch

SR, OUT = 44100, pathlib.Path(__file__).resolve().parent.parent / 'sounds'
OCTAVES = np.array([63, 125, 250, 500, 1000, 2000, 4000, 8000, 14000])
# What goes in each: (file, from, to) in seconds; and the tone it is brought to, dB in each octave above.
TAKES = {
    'roll_dirt': ([('1283.flac', 2.2, 29.8)], [-24, -15, -8.5, -7, -6.5, -6, -9, -15.5, -23]),
    'roll_gravel': ([('1284.flac', 0.9, 16.6), ('1285.flac', 0.9, 8.1), ('1285.flac', 8.8, 16.4)], [-28, -18, -9.5, -8, -7, -8, -8.5, -7.5, -15]),
    'roll_road': ([('1282.flac', 14, 30)], [-26, -16, -7, -5.5, -6.5, -9, -12, -18, -26]),
    # A real chain turned by hand: about 28 links a second go over the teeth in the first, 50 in the second (sound.js CHAIN). Its fizz over 6 kHz is taken off.
    'chain_slow': ([('877131.mp3', 9, 21.5)], [-40, -34, -26, -16, -9, -4.5, -4, -11, -22]),
    'chain_quick': ([('877131.mp3', 26.5, 38.5)], [-40, -34, -26, -16, -9, -4.5, -4, -11, -22]),
}
HUSH, OVER = 20, 7      # dB: how far the steady rush is turned down, and how far over it a sound must stand to be left alone
JOIN, LOUD, POP = 0.35, 0.06, 10     # seconds two stretches overlap; how loud it ends up (RMS); a pop's peak, at most, over the RMS round it


def load(path):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(path), '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).astype(float)


def octaves(x):
    f, p = welch(x, SR, nperseg=8192)
    db = np.array([10 * np.log10(p[(f >= c / 2 ** .5) & (f < c * 2 ** .5)].sum()) for c in OCTAVES])
    return db - 10 * np.log10((10 ** (db / 10)).sum())


def tone(x, want):
    """A smooth EQ from the tone it has to the one wanted, 14 dB either way at most."""
    gain = np.clip(np.array(want) - octaves(x), -14, 14)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    db = np.interp(np.log2(np.maximum(f, 1)), np.log2(OCTAVES), gain)
    db -= 24 * np.clip(np.log2(70 / np.maximum(f, 1)), 0, 4)          # and nothing under the tyres: that is wind and handling
    return np.fft.irfft(np.fft.rfft(x) * 10 ** (db / 20), len(x))


def still(x):
    """Takes the steady rush out and leaves the pebbles and knobs. What never lets up, in the recording and in the air past its
    microphone, is heard as wind; the ground is what stands out of it. So each third of an octave is turned down, by up to
    HUSH dB, whenever it is no louder than it usually is round about."""
    f, _, z = stft(x, SR, nperseg=512, noverlap=384)
    centre = np.maximum(np.arange(len(f)), 1)
    near = np.exp(-0.5 * (np.log2(centre[:, None] / centre[None]) / 0.17) ** 2)
    power = near / near.sum(1, keepdims=True) @ np.abs(z) ** 2
    usual = uniform_filter1d(median_filter(power, (1, 345), mode='nearest'), 345, axis=1, mode='nearest')      # over a second
    over = 10 * np.log10(np.maximum(power, 1e-20) / np.maximum(usual, 1e-20))
    db = -HUSH * np.clip((OVER - over) / OVER, 0, 1)
    db = uniform_filter1d(maximum_filter1d(db, 3, axis=1), 5, axis=1)                                         # opens just ahead of a crack, no flutter
    return istft(z * 10 ** (db / 20), SR, nperseg=512, noverlap=384)[1][:len(x)]


def even(x):
    """The same loudness from one second to the next (its lumps and gaps within one are what sounds like ground), then the peaks held to POP times it."""
    rms = lambda s: np.sqrt(uniform_filter1d(x * x, int(s * SR), mode='nearest'))
    x = still(x / rms(2.5) * LOUD)
    peak = maximum_filter1d(np.abs(x), int(0.004 * SR))
    hold = np.minimum(1, POP * LOUD / np.maximum(peak, 1e-9))
    return x * uniform_filter1d(hold, int(0.004 * SR), mode='nearest')


def join(parts):
    n = int(JOIN * SR)
    up = np.sin(np.linspace(0, np.pi / 2, n))
    x = parts[0]
    for y in parts[1:]:
        x = np.concatenate([x[:-n], x[-n:] * up[::-1] + y[:n] * up, y[n:]])
    return x


if __name__ == '__main__':
    src = pathlib.Path(sys.argv[1])
    for name, (cuts, want) in TAKES.items():
        if sys.argv[2:] and name not in sys.argv[2:]:
            continue
        x = join([even(tone(load(src / f)[int(a * SR):int(z * SR)], want)) for f, a, z in cuts])
        out = OUT / f'{name}.mp3'
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-map_metadata', '-1', '-c:a', 'libmp3lame', '-b:a', '96k', str(out)],
                       input=x.astype(np.float32).tobytes(), check=True)
        print(f'{name}: {len(x) / SR:.1f} s, {out.stat().st_size // 1024} KB, peak {np.abs(x).max():.2f}, octaves', ' '.join(f'{v:.0f}' for v in octaves(x)))
