#!/usr/bin/env python3
"""What people sound like when they talk: a made-up language, spoken by a dozen made-up people (src/voices.js plays it).

The words are nonsense, put together here from syllables; the people are voices of Kokoro-82M, a speech model that is free to
use for anything (Apache 2.0), its own stock ones, copied from nobody we know, and fed the sounds of the nonsense directly.
Needs onnxruntime, numpy and ffmpeg, and three things that are not in the repository (all on npm or PyPI, Apache 2.0 or MIT):
  python3 tools/make_voices.py MODEL.onnx VOCAB.json VOICES_DIR [only,these]
MODEL: kokoro-q8-shards on npm, its parts joined.  VOCAB: "vocab" in config.json of kokoro-onnx on PyPI.  VOICES_DIR: voices/ in kokoro-js on npm.
Writes sounds/voices/<id>.mp3 and sounds/voices/voices.json (where each phrase starts and ends, and how many syllables it has).
"""
import json, os, random, subprocess, sys
import numpy as np

SR, GAP = 24000, 0.25                     # Hz; seconds of nothing between phrases
OUT = os.path.join(os.path.dirname(__file__), '..', 'sounds', 'voices')

# id: (Kokoro's voice, how fast, pitch: played this much higher or lower, which changes the size of the person too)
PEOPLE = {
    'warm': ('af_heart', 1.0, 1.0), 'bright': ('af_bella', 1.12, 1.08), 'soft': ('af_nicole', 1.05, 1.0), 'dry': ('af_kore', 1.0, 0.94),
    'plummy': ('bf_emma', 1.0, 0.98), 'old': ('bf_isabella', 0.85, 0.88), 'easy': ('am_michael', 1.0, 1.0), 'keen': ('am_puck', 1.15, 1.07),
    'gruff': ('am_fenrir', 0.95, 0.88), 'deep': ('am_onyx', 0.92, 0.94), 'grand': ('bm_george', 0.92, 0.92), 'mild': ('bm_fable', 1.0, 1.04),
}
# A syllable: how it starts, its vowel, and now and then how it ends. Round, front-of-the-mouth sounds, with few hisses.
ONSET = ['b', 'd', 'm', 'n', 'l', 'w', 'v', 'j', 'ɡ', 'bl', 'fl', 'z', 'h', 'ʃ', 'p', 't', 'k', 'ɹ', 'gɹ'.replace('g', 'ɡ'), 'sw', 'dɹ', 'pl', '']
VOWEL = ['ɑ', 'æ', 'ɛ', 'ɪ', 'i', 'O', 'u', 'A', 'I', 'W', 'ɔ', 'ʌ', 'ʊ']   # O, A, I, W: Kokoro's go, day, my, now
CODA = ['', '', '', '', 'n', 'm', 'l', 'b', 'ɡ', 'v', 'ʃ', 'p', 't']
# Never these, across the joins either: what would be heard as a rude or hurtful word, and the plainest real ones.
NEVER = ['fʌk', 'fʌɡ', 'ʃɪt', 'ʃit', 'kʌnt', 'kʌn', 'kʌm', 'dɪk', 'kɑk', 'kɔk', 'pɪs', 'æs', 'tɪt', 'nɪɡ', 'niɡ', 'nɛɡ', 'fæɡ', 'bɪʧ', 'bɪʃ', 'hO', 'slʌt', 'ʤu', 'ɡuk', 'spɪk', 'wɑp', 'kun', 'dæɡO', 'ɹAp', 'pun', 'puf', 'dAk', 'hɔɹ', 'dæm', 'hɛl', 'ɡɑd', 'twæt', 'wæŋ', 'pɛn', 'bub', 'pu', 'pi', 'ɡA', 'dI', 'kɪl', 'nu', 'nO', 'jɛs', 'ɡO', 'mi', 'ju', 'wi', 'hi', 'ʃi', 'bɔl', 'bʌm', 'nʌt', 'hæm', 'pɪɡ', 'bʌɡ']
# How the phrases go: the syllables of each word, and how it ends. One bank for everyone, each in their own words.
SHAPES = [([1], '.'), ([2], '.'), ([1], '!'), ([2], '?'), ([1, 1], '.'), ([2, 1], '.'), ([1, 2], '!'), ([1, 2, 1], '.'), ([2, 2], '?'), ([1, 1, 2], '.'),
          ([2, 1, 2], '.'), ([1, 3, 1], '.'), ([1, 2, 1, 1], '?'), ([2, 1, 1, 2], '.'), ([1, 2, 2, 1], '!'), ([1, 1, 2, 1, 2], '.'), ([2, 1, 3, 1, 1], '.'),
          ([1, 2, 1, 2, 1, 2], '.'), ([1, 1, 2, 1, 2, 1], '?'), ([2, 1, 1, 3, 1, 2], '.')]


def words(rnd, shape):
    while True:
        out = []
        for n in shape:
            stress, w = (0 if n < 3 else 1), ''
            for k in range(n):
                on, last = rnd.choice(ONSET[:-1] if k or not out else ONSET), k == n - 1
                v = rnd.choice(VOWEL) if k == stress else rnd.choice(['ə', 'ə', 'ɪ', 'i', 'O'])
                w += on + ('ˈ' if k == stress else '') + v + (rnd.choice(CODA) if last and v not in 'OAIW' else '')
            out.append(w)
        plain = ''.join(out).replace('ˈ', '')
        if not any(bad in plain for bad in NEVER):
            return ' '.join(out)


def loud(x):                              # how loud a voice is while it speaks: the louder half of it
    f = x[:len(x) // 480 * 480].reshape(-1, 480)
    r = np.sort(np.sqrt((f ** 2).mean(1)))
    return r[len(r) // 2:].mean()


def trim(x):
    r = np.sqrt(np.convolve(x ** 2, np.ones(240) / 240, 'same'))
    on = np.flatnonzero(r > 0.03 * r.max())
    x = x[max(0, on[0] - 240):on[-1] + 960].copy()
    x[:120] *= np.linspace(0, 1, 120); x[-720:] *= np.linspace(1, 0, 720) ** 2
    return x


def main():
    import onnxruntime as ort
    model, vocab, voices = sys.argv[1:4]
    only = sys.argv[4].split(',') if len(sys.argv) > 4 else PEOPLE
    vocab, run = json.load(open(vocab)), ort.InferenceSession(model)
    os.makedirs(OUT, exist_ok=True)
    where = os.path.join(OUT, 'voices.json')
    index = json.load(open(where)) if os.path.exists(where) else {}
    for i, (who, (kokoro, speed, pitch)) in enumerate(PEOPLE.items()):
        if who not in only: continue
        rnd, style = random.Random(500 + i), np.fromfile(os.path.join(voices, kokoro + '.bin'), np.float32).reshape(-1, 256)
        parts, marks, at = [np.zeros(int(0.1 * SR))], [], 0.1
        for shape, end in SHAPES:
            text = words(rnd, shape) + end
            ids = [vocab[c] for c in text]
            x = run.run(None, {'input_ids': [[0, *ids, 0]], 'style': style[len(ids)][None], 'speed': np.array([speed / pitch], np.float32)})[0][0]
            x = trim(x)
            x = np.interp(np.arange(0, len(x) - 1, pitch), np.arange(len(x)), x)     # bigger and lower, or smaller and higher
            x *= 0.09 / loud(x)
            secs = len(x) / SR
            marks.append([round(at, 3), round(at + secs, 3), sum(shape), end])
            parts += [x, np.zeros(int(GAP * SR))]; at += secs + GAP
            if '-v' in sys.argv: print(who, text, round(secs, 2))
        x = np.concatenate(parts)
        x = np.tanh(x / 0.8) * 0.8
        pcm = (np.clip(x, -1, 1) * 32767).astype('<i2').tobytes()
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 's16le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-b:a', '40k', os.path.join(OUT, who + '.mp3')], input=pcm, check=True)
        index[who] = marks
        print(who, kokoro, f'{at:.1f} s', os.path.getsize(os.path.join(OUT, who + '.mp3')) // 1024, 'KB')
    with open(where, 'w') as f:
        f.write('{\n' + ',\n'.join(f'"{k}": {json.dumps(index[k])}' for k in PEOPLE if k in index) + '\n}\n')


if __name__ == '__main__': main()
