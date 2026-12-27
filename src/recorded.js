// The sounds Finn had ChatGPT make (2026-12-26; sounds/made/, cut and levelled by tools/make_made.py): the lists, fetching them, and playing the ones
// that go on. sound.js plays the short ones (made) and where each place is heard is worked out in earshot.js. Nothing is fetched until it is wanted: a
// short one that is not here yet answers null, and the sound the game made itself before stands in; a place comes up a moment late.
// Every file is at one loudness, so the numbers here are how loud each is meant to be. All of them were measured, none has been heard (2026-12-27).
import { fed } from './soundwake.js';

// Once: [how many takes there are, how loud].
export const ONCE = {
  ken_cup: [10, 0.24], ken_spike: [10, 0.4], ken_string: [1, 0.12], can: [1, 0.2], pour_beer: [1, 0.1], pour_coffee: [1, 0.05], kettle: [1, 0.04], zip: [4, 0.08], door: [3, 0.16],
  cat_meow: [1, 0.11], dog: [3, 0.2], splash_big: [3, 0.24], arrow: [1, 0.3], lift_tower: [1, 0.1], thunder_near: [2, 0.25], thunder_far: [2, 0.07], train_pass: [1, 0.2], cheer_small: [3, 0.1],
  ice_groan: [3, 0.2], cow: [4, 0.08], sheep: [4, 0.07], hen: [2, 0.07], horse_breath: [2, 0.1], horse_whinny: [1, 0.07], hoof: [8, 0.22], board_slide: [5, 0.14],
};
// Those in your own hands, fetched soon after the start, so the first one is already the real one.
const SOON = ['ken_cup', 'ken_spike', 'ken_string', 'can', 'pour_coffee', 'cat_meow', 'dog', 'splash_big', 'zip', 'door'];
// Going on: [how loud with all of it there, whether it draws back while you ride fast, as birds and brooks do].
export const PLACES = {
  lift_ride: [0.11], lift_station: [0.12, true], train_ride: [0.12], market_night: [0.16, true], room_bar: [0.15, true], room_cafe: [0.14, true], room_shop: [0.12], street_day: [0.12, true], street_square: [0.13, true],
  dock: [0.14, true], fire_camp: [0.15, true], rain_roof: [0.18], rain_tent: [0.24], tub: [0.15, true], falls_near: [0.16, true], park_skate: [0.11, true], cat_purr: [0.24], board_roll: [0.3], reel: [0.09],
};
const LAP = 1.5, EDGE = 0.06, KEEP = 60;                 // s: the end lapped into the start; what an mp3 may add at each end; how long a silent one is held on to

const get = async (ctx, name) => ctx.decodeAudioData(await (await fetch(`sounds/made/${name}.mp3`)).arrayBuffer());
const takes = new Map(), last = {};                      // kind -> its buffers, shared by every sound on the page
export function fetchTakes(ctx, kind) {
  if (takes.has(kind)) return;
  const list = [], n = ONCE[kind][0]; takes.set(kind, list);
  for (let i = 1; i <= n; i++) get(ctx, n > 1 ? `${kind}_${String(i).padStart(2, '0')}` : kind).then(b => list.push({ buffer: b, from: begins(b) })).catch(e => console.warn('No sound', kind, e.message));
}
// Where a take begins: past the silence an mp3 has at its head, so a knock is on time.
function begins(b) { const x = b.getChannelData(0); let i = 0; while (i < x.length && Math.abs(x[i]) < 0.01) i++; return Math.max(0, i / b.sampleRate - 0.002); }
// One of them, never the same twice running, or null while there is none.
export function take(ctx, kind) {
  fetchTakes(ctx, kind);
  const list = takes.get(kind); if (!list.length) return null;
  let i = Math.floor(Math.random() * list.length); if (list.length > 1 && i === last[kind]) i = (i + 1) % list.length;
  last[kind] = i; return list[i];
}
export function fetchSoon(ctx) { if (!(ctx instanceof OfflineAudioContext)) setTimeout(() => SOON.forEach(k => fetchTakes(ctx, k)), 5000); }

// The samples of one that goes on, its end lapped into its start at equal power, so it comes round without a seam. Pure: check.mjs tries it.
export function lapped(x, rate, lap = LAP, edge = EDGE) {
  const e = Math.round(edge * rate), f = Math.round(lap * rate), n = x.length - 2 * e - f, out = x.slice(e, e + n);
  for (let i = 0; i < f; i++) { const a = i / f * Math.PI / 2; out[i] = x[e + i] * Math.sin(a) + x[e + n + i] * Math.cos(a); }
  return out;
}
export async function fetchLoop(ctx, name) {
  const b = await get(ctx, name), lap = Math.min(LAP, b.duration / 6), parts = Array.from({ length: b.numberOfChannels }, (_, c) => lapped(b.getChannelData(c), b.sampleRate, lap));
  const out = ctx.createBuffer(parts.length, parts[0].length, b.sampleRate); parts.forEach((x, c) => out.copyToChannel(x, c)); return out;
}

// The places as one sound plays them. ask(name, k, rate) every frame it is wanted, k 0 to 1 how much of it there is; nothing asked, it fades out by itself
// (`fed`). True once it is there to be heard. step(now): the silent ones stopped, and after a minute let go of.
export function createPlaces(ctx, to) {
  const on = {};
  return {
    ask(name, k, { rate = 1, soft = 1, ease = 0.4 } = {}) {
      let p = on[name];
      if (!p) {
        if (k < 0.02) return false;
        p = on[name] = { gain: null }; fetchLoop(ctx, name).then(b => { p.buffer = b; }).catch(e => console.warn('No sound', name, e.message));
      }
      if (!p.buffer) return false;
      const now = ctx.currentTime;
      if (!p.gain) { p.gain = ctx.createGain(); p.gain.gain.value = 0; p.gain.connect(to); }
      if (!p.src && k > 0.01) { p.src = ctx.createBufferSource(); p.src.buffer = p.buffer; p.src.loop = true; p.src.connect(p.gain); p.src.start(0, Math.random() * p.buffer.duration); }
      if (k > 0.01) p.idle = now;
      if (!p.src) return true;
      fed(p.gain.gain, PLACES[name][0] * k * soft, now, ease, 0.7, 0.16);
      if (rate !== p.rate) p.src.playbackRate.setTargetAtTime(p.rate = rate, now, 0.1);
      return true;
    },
    step(now) {
      for (const name in on) {
        const p = on[name], idle = now - (p.idle ?? now); p.idle ??= now;
        if (p.src && idle > 4) { p.src.stop(); p.src = null; }
        if (p.buffer && idle > KEEP) { p.gain?.disconnect(); delete on[name]; }
      }
    },
    draws: name => PLACES[name][1],
    end() { for (const p of Object.values(on)) p.src?.stop(ctx.currentTime + 0.15); },
  };
}
