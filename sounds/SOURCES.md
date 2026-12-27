# Where the sounds come from

Tyres (`roll_dirt.mp3`, `roll_gravel.mp3`, `roll_road.mp3`), put together by `tools/make_rolls.py` (evened out, brought to one tone).
Each page said CC0 1.0 (public domain) when it was read, on 2026-12-22: free for any use, no credit needed. Credited all the same:

| File | Recording | By | Page |
|---|---|---|---|
| `roll_dirt.mp3` | Bike on Path (MTB), #1283 | Joseph Sardin, BigSoundBank | https://bigsoundbank.com/bike-on-path-mtb-s1283.html |
| `roll_gravel.mp3` | Bike on gravel (MTB) #1, #1284 | Joseph Sardin, BigSoundBank | https://bigsoundbank.com/bike-on-gravel-mtb-1-s1284.html |
| `roll_gravel.mp3` | Bike on gravel (MTB) #2, #1285 | Joseph Sardin, BigSoundBank | https://bigsoundbank.com/detail-1285-bike-on-gravel-mtb-2.html |
| `roll_road.mp3` | Bike on a road (MTB), #1282 | Joseph Sardin, BigSoundBank | https://bigsoundbank.com/bike-on-a-road-mtb-s1282.html |

The chain while pedalling (`chain_slow.mp3`, `chain_quick.mp3`), made by the same tool from the page's preview file. The page said CC0 1.0 when it was read, on 2026-12-24:

| File | Recording | By | Page |
|---|---|---|---|
| `chain_slow.mp3`, `chain_quick.mp3` | Bike Wheel Chain, #877131 | adamdavidsmith, Freesound | https://freesound.org/people/adamdavidsmith/sounds/877131/ |

The freehub (`hub_tick.wav`, `hub_ratchet.wav`), single clicks cut out by `tools/make_clicks.py` from the page's preview file. The page said CC0 1.0 when it was read, on 2026-12-24:

| File | Recording | By | Page |
|---|---|---|---|
| `hub_tick.wav`, `hub_ratchet.wav` | Bike freewheel 1, #161966 | donkpow, Freesound | https://freesound.org/people/donkpow/sounds/161966/ |

The voices (`voices/*.mp3`): nonsense made by `tools/make_voices.py` with Kokoro-82M (https://huggingface.co/hexgrad/Kokoro-82M, Apache 2.0), its stock voices, some made lower or higher. No words, no recording of anybody by us, and the model itself is not in the game:

| Files | Stock voice |
|---|---|
| `warm`, `bright`, `soft`, `dry` | af_heart, af_bella, af_nicole, af_kore |
| `plummy`, `old` | bf_emma, bf_isabella |
| `easy`, `keen`, `gruff`, `deep` | am_michael, am_puck, am_fenrir, am_onyx |
| `grand`, `mild` | bm_george, bm_fable |

Clicks (`shift_*.wav`): cut from our own ride footage by `tools/cut_sounds.py`.

Everything else in the game is made by its own code (`src/soundkit.js`, `src/foley.js`, `src/sound.js`).
