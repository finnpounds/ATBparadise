// Tyres rolling over the ground, from field recordings (sounds/roll_*.mp3, made by tools/make_rolls.py; whose they are and
// their licences: sounds/SOURCES.md), without ever looping one. A loop is heard as one: the same twig snaps every three
// seconds. So each tyre plays its own string of short pieces, picked anywhere in the recording, each melting into the next
// (front and back wheel, a little left and right), and the same stretch isn't picked again until others have been.
// pops() cuts the sharpest single cracks out of a recording, to be scattered by the metre and put under feet and skids.
export const TAKES = ['dirt', 'gravel', 'road'];
const WHEELS = [[-0.15, 1], [0.3, 0.55]];                 // [left or right, loudness]: the front tyre and, behind you and quieter, the back one: two as loud blur into a hiss
const FADE = 0.3, AHEAD = 0.5, SHORT = 0.9, LONG = 1.9;   // s: how long two pieces overlap, how far ahead they are lined up (a slow frame must not leave a gap), how long one is
const APART = 1.1, REMEMBER = 8;                          // a piece starts this far (s) at least from where the last few did
const UP = Float32Array.from({ length: 33 }, (_, i) => Math.sin(i / 32 * Math.PI / 2)), DOWN = UP.slice().reverse();
const SOFT = Float32Array.from({ length: 1025 }, (_, i) => 0.13 * Math.tanh((i / 512 - 1) / 0.13));   // holds the recording's sharp cracks down to little more than the hum between them
const rnd = (lo, hi) => lo + Math.random() * (hi - lo);

// Where in a recording `long` seconds the next piece, `need` seconds of it, starts: as far from the `recent` starts as it finds in a few tries.
export function pickStart(long, need, recent, random = Math.random) {
  let best = 0, room = -1;
  for (let i = 0; i < 12 && room < APART; i++) {
    const at = random() * Math.max(0, long - need), d = Math.min(Infinity, ...recent.map(r => Math.abs(r - at)));
    if (d > room) { best = at; room = d; }
  }
  return best;
}

// The n sharpest cracks in x (samples at sr), each cut out from just before it and dying away over about `len` seconds, its peak at 1.
export function pops(x, sr, n, len = 0.14) {
  const step = Math.floor(sr * 0.005), peaks = [];
  for (let i = 0; i + step <= x.length; i += step) { let p = 0; for (let k = i; k < i + step; k++) p = Math.max(p, Math.abs(x[k])); peaks.push(p); }
  const w = 30, sum = [0]; for (const p of peaks) sum.push(sum.at(-1) + p);
  const sharp = peaks.map((p, i) => [p * (2 * w + 1) / (sum[i + w + 1] - sum[i - w] || Infinity), i]).slice(w, -w - 1).sort((a, b) => b[0] - a[0]);
  const at = [], many = Math.floor(len * sr), lead = Math.floor(0.004 * sr);
  for (const [, i] of sharp) { if (at.length === n) break; if (at.every(j => Math.abs(j - i) * step > sr * 0.12)) at.push(i); }
  return at.map(i => {
    const from = Math.max(0, i * step - lead), y = x.slice(from, from + many);
    let p = 0;
    for (let k = 0; k < y.length; k++) { y[k] *= Math.min(1, k / lead) * Math.exp(-Math.max(0, k - 2 * lead) / (len * 0.28 * sr)) * Math.min(1, (y.length - k) / lead); p = Math.max(p, Math.abs(y[k])); }
    for (let k = 0; k < y.length; k++) y[k] /= p || 1;
    return y;
  });
}

// strings: how many go at once. The chain (sound.js) is one string of its own recordings, played the same way.
export function createRoller(ctx, out, strings = WHEELS) {
  const takes = {}, buses = {};
  function bus(key) {
    const filter = ctx.createBiquadFilter(), gain = ctx.createGain(), soft = ctx.createWaveShaper();
    soft.curve = SOFT; soft.connect(filter);
    filter.type = 'lowpass'; filter.Q.value = 0.5; gain.gain.value = 0;
    filter.connect(gain).connect(out);
    const lanes = strings.map(([v, k]) => {
      const p = ctx.createStereoPanner(), g = ctx.createGain();
      p.pan.value = v; g.gain.value = k; g.connect(p).connect(soft);
      return { to: g, next: 0 };
    });
    return buses[key] = { filter, gain, lanes, recent: [], vol: 0 };
  }
  // One piece of a recording on a lane, from t.
  function piece(b, lane, buffer, t, rate) {
    const long = rnd(SHORT, LONG), src = ctx.createBufferSource(), g = ctx.createGain();
    rate *= rnd(0.96, 1.04);
    const at = pickStart(buffer.duration, long * rate + 0.05, b.recent);
    b.recent.push(at); if (b.recent.length > REMEMBER) b.recent.shift();
    src.buffer = buffer; src.playbackRate.value = rate;
    g.gain.value = 0;
    g.gain.setValueCurveAtTime(UP, t, FADE); g.gain.setValueCurveAtTime(DOWN, t + long - FADE, FADE);
    src.connect(g).connect(lane.to);
    src.start(t, at); src.stop(t + long);
    lane.next = t + long - FADE;
  }
  const hush = (b, quick) => { if (b.vol) { b.vol = 0; b.gain.gain.setTargetAtTime(0, ctx.currentTime, quick); } };
  return {
    takes,
    // Every frame: what is rolling now, as [name of its own, recording, speed it is played at, brightness in Hz, loudness]; anything else fades.
    roll(list) {
      const now = ctx.currentTime;
      for (const key in buses) if (!list.some(l => l[0] === key && l[4] > 0.001)) hush(buses[key], 0.08);
      for (const [key, take, rate, bright, vol] of list) {
        const buffer = takes[take];
        if (!buffer || vol <= 0.001) continue;
        const b = buses[key] ?? bus(key);
        b.gain.gain.setTargetAtTime(b.vol = vol, now, 0.08);
        b.filter.frequency.setTargetAtTime(bright, now, 0.12);
        b.lanes.forEach((lane, i) => {
          if (lane.next < now) lane.next = now + i * 0.35;                       // setting off: the two wheels' pieces never change at once
          while (lane.next < now + AHEAD) piece(b, lane, buffer, lane.next, rate);
        });
      }
    },
    quiet() { for (const key in buses) hush(buses[key], 0.08); },
  };
}
