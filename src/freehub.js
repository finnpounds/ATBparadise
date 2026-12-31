// The freehub: the clicks of a wheel turning while you don't pedal. Single clicks Finn had ChatGPT make, three kinds of hub
// (sounds/hub_*.wav, cut by tools/make_drive.py), laid round the hub's own
// ratchet. Each tooth keeps its click, its loudness and its place, never quite even, so a slow wheel ticks a pattern that comes
// round with every turn, and a fine-toothed hub at speed runs together into its buzz by itself: it is still the same clicks.
//  - basic hubs (Shimano and the like) are a small round tick, well back in the mix; a screwed-on freewheel is thinner and drier; loud hubs (`loud` 0.9 and up) snap
//  - `points`: clicks a turn; `pitch`: how high and bright; `loud`: how loud. 0 is a silent hub (Onyx).
// The clicks are mixed here into short pieces, one audio node each: a node for every click would be hundreds a second.
export const FAMILIES = ['classic', 'freewheel', 'loud'];
const SLOT = 0.06;                         // seconds each click has in its file (make_drive.py)
const RING = { classic: 3300, freewheel: 3300, loud: 4400, made: 4200 };   // the `pitch` in the catalogue of the hub each was made to be: that one plays it as it came
const SOFTER = { classic: 0.77, freewheel: 0.75, loud: 0.83, made: 1 };   // they carry lower than the real clicks before them, where the ear hears more of it: as loud as those were, by measuring
const PIECE = 0.06, AHEAD = 0.1;           // s: how long a piece is, and how far ahead they are lined up if sound.js doesn't say (`reach` there)
const LOUD = 0.0043, STEEP = 1.25, QUICKER = 0.45;  // the whole of it, set by measuring against the dirt (docs/sound.md); how much more a loud hub stands out than its `loud` alone would make it; how much louder with speed
const CLICKS = 24;                         // different clicks a hub has
const ROUND = 2.1;                         // m: the wheel, once round

export const family = hub => hub.threaded ? 'freewheel' : hub.loud < 0.9 ? 'classic' : 'loud';
// A hub with hundreds of points has six pawls taking turns: the ear hears each tooth of the ring go by, not each pawl. (A guess from Industry Nine's 115 teeth x 6.)
export const teeth = hub => hub.points > 150 ? Math.round(hub.points / 6) : hub.points;
// How loud one click is: a busier hub's are each quieter, so `loud` alone says how loud a hub is; a little louder the faster you go.
export const clickGain = (hub, speed) => LOUD * Math.pow(hub.loud, STEEP) * Math.pow(Math.max(1, speed) / 4, QUICKER) / Math.sqrt(Math.max(20, speed / ROUND * teeth(hub)));

// A file's clicks, apart again.
export function split(x, sr) {
  const n = Math.round(SLOT * sr), out = [];
  for (let i = 0; i + n <= x.length + 2; i += n) out.push(x.slice(i, i + n));
  return out;
}

// One click, played `rate` times as fast, dulled above `bright` Hz, always with the same energy.
export function voiced(x, sr, rate, bright) {
  const n = Math.floor((x.length - 1) / rate), y = new Float32Array(n);
  const w = 2 * Math.PI * Math.min(bright, sr * 0.45) / sr, a = Math.sin(w) / 1.414, c = Math.cos(w), a0 = 1 + a, b = (1 - c) / 2 / a0;
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0, sum = 0;
  for (let i = 0; i < n; i++) {
    const at = i * rate, k = Math.floor(at), v = x[k] + (x[k + 1] - x[k]) * (at - k);
    const o = b * (v + 2 * x1 + x2) + 2 * c / a0 * y1 - (1 - a) / a0 * y2;
    x2 = x1; x1 = v; y2 = y1; y1 = o; y[i] = o; sum += o * o;
  }
  const k = 1 / Math.sqrt(sum / sr || 1);
  for (let i = 0; i < n; i++) y[i] *= k;
  return y;
}

// A basic hub's made-up click, till the real ones are here: softer at the front, and a faint ring of the shell, cogs and spokes after it. Each click rings a little
// off the last, and at any speed one is still ringing when the next lands, so together they shimmer instead of holding a note.
// The ring's pitches and length are guesses; `share` is how much of the click's energy is ring.
export function shimmer(y, sr, pitch, share = 0.4, random = Math.random) {
  const lead = Math.round(0.002 * sr), n = lead + Math.round(0.07 * sr), ring = new Float32Array(n), out = new Float32Array(n);
  for (const [times, last, loud] of [[1.2, 0.016, 1], [1.63, 0.013, 0.7], [2.13, 0.010, 0.45]]) {
    const w = 2 * Math.PI * pitch * times * (0.96 + 0.08 * random()) / sr, from = random() * 6.28, a = loud * (0.6 + 0.8 * random());
    const turn = 2 * Math.cos(w), fall = Math.exp(-1 / (last * sr));      // the sine and its fall-off step by step: Math.sin for each would hold up a frame
    let was = Math.sin(from - w), is = Math.sin(from), e = a;
    for (let i = lead; i < n; i++) {
      ring[i] += e * is * Math.min(1, (i - lead) / (0.0015 * sr), (n - i) / (0.01 * sr));
      const next = turn * is - was; was = is; is = next; e *= fall;
    }
  }
  let top = 0, hit = 0, rung = 0, all = 0;
  for (const v of y) top = Math.max(top, Math.abs(v));
  const m = Math.min(n, y.length), soft = i => i < m ? Math.tanh(1.6 * y[i] / (top || 1)) : 0;
  for (let i = 0; i < n; i++) { hit += soft(i) ** 2; rung += ring[i] ** 2; }
  const h = Math.sqrt((1 - share) / (hit || 1)), g = Math.sqrt(share / (rung || 1));
  for (let i = 0; i < n; i++) { out[i] = h * soft(i) + g * ring[i]; all += out[i] ** 2; }
  const k = 1 / Math.sqrt(all / sr || 1);
  for (let i = 0; i < n; i++) out[i] *= k;
  return out;
}

// Is the wheel going round under the pawls? Down to a crawl, so the clicks slow with the wheel and stop when it does (0.15 m/s is a click or two a second).
// At a crawl only forwards: pushed backwards, the wheel turns the cranks and nothing clicks.
export const wheelGoes = b => Math.hypot(b.vx, b.vz) > 1 || b.vx * Math.sin(b.heading || 0) + b.vz * Math.cos(b.heading || 0) > 0.15;

// The ratchet ring: for each tooth, which click it makes, how loud, and how far off its even place (in teeth).
export function ringOf(hub, clicks, random = Math.random) {
  return Array.from({ length: teeth(hub) }, () => [Math.floor(random() * clicks), 0.7 + 0.6 * random(), 0.08 * (random() - 0.5)]);
}

export function createFreehub(ctx, out, verb) {
  const takes = {}, gain = ctx.createGain(), pan = ctx.createStereoPanner(), wet = ctx.createGain(), sr = ctx.sampleRate;
  gain.gain.value = 0; pan.pan.value = 0.05; wet.gain.value = 0.04;
  gain.connect(pan).connect(out); pan.connect(wet).connect(verb);
  let key = '', clicks = [], ring = [], place = 0, next = 0;      // place: how many teeth have gone by

  function fit(hub) {
    const kind = takes[family(hub)] ? family(hub) : 'made', k = [kind, hub.points, hub.pitch].join(), from = takes[kind];
    if (!from) return;
    if (k !== key) { key = k; clicks = []; ring = ringOf(hub, CLICKS); }
    if (clicks.length === CLICKS) return;                          // one a frame: all at once would hold a frame up
    const rate = Math.sqrt(hub.pitch / RING[kind]);               // half way to the hub's own pitch: all the way slows a real click till it stops sounding like one
    const y = voiced(from[clicks.length % from.length], sr, rate * (0.95 + 0.1 * Math.random()), hub.pitch * (kind === 'made' ? 1.25 : 2.2));   // no two quite one note: together they would whistle
    for (let i = 0; i < y.length; i++) y[i] *= SOFTER[kind];
    clicks.push(kind === 'made' && hub.loud < 0.9 ? shimmer(y, sr, hub.pitch) : y);
  }
  const start = (x, at, vol) => {
    const src = ctx.createBufferSource(), buffer = ctx.createBuffer(1, x.length, sr);
    buffer.getChannelData(0).set(x); src.buffer = buffer;
    if (vol === undefined) src.connect(gain);
    else { const g = ctx.createGain(); g.gain.value = vol; src.connect(g).connect(pan); }
    src.start(at);
  };
  return {
    takes,                                                         // each family's clicks once they are loaded; made: made-up ones till then
    // Every frame: the wheel turning at `speed` m/s with the pawls clicking.
    roll(hub, speed, ahead = AHEAD) {
      if (!hub.loud || !hub.points) return this.quiet();
      fit(hub);
      if (!clicks.length) return;
      const now = ctx.currentTime, per = speed / ROUND * ring.length;   // clicks a second
      if (next < now) { next = now + 0.005; gain.gain.cancelScheduledValues(now); gain.gain.setTargetAtTime(1, now, 0.004); }
      const vol = clickGain(hub, speed), tail = Math.max(...clicks.map(c => c.length));
      while (next < now + ahead) {
        const to = place + per * PIECE;
        let x = null;
        for (let i = Math.ceil(place); i < to; i++) {
          const [which, loud, off] = ring[i % ring.length], y = clicks[which % clicks.length], v = vol * loud * (0.9 + 0.2 * Math.random());
          x ??= new Float32Array(Math.ceil((PIECE + 0.07 / per) * sr) + tail + 8);
          const at = Math.max(0, Math.round((i - place + off) / per * sr));
          for (let k = 0, m = Math.min(y.length, x.length - at); k < m; k++) x[at + k] += v * y[k];
        }
        if (x) start(x, next);
        place = to % ring.length; next += PIECE;
      }
    },
    // Pedalling again, or stopped: what is lined up is let go of at once.
    quiet() {
      if (!next) return;
      next = 0;
      gain.gain.cancelScheduledValues(ctx.currentTime); gain.gain.setTargetAtTime(0, ctx.currentTime, 0.006);
    },
    // The pawls catching as you pedal again: one lower, fuller click.
    catch(hub) {
      if (!hub.loud || !hub.points) return;
      fit(hub);
      if (clicks.length) start(voiced(clicks[0], sr, 0.8, hub.pitch), ctx.currentTime, LOUD * Math.pow(hub.loud, STEEP) * 0.35);
    },
  };
}
