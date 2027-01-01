// The sounds Finn had ChatGPT make (2026-12-26; sounds/made/, cut and levelled by tools/make_made.py): the lists, fetching them, and playing the ones
// that go on. sound.js plays the short ones (made) and where each place is heard is worked out in earshot.js. Nothing is fetched until it is wanted: a
// short one that is not here yet answers null, and the sound the game made itself before stands in; a place comes up a moment late.
// Every file is at one loudness, so the numbers here are how loud each is meant to be. All of them were measured (tools/soundlevels.mjs, docs/sound.md "One loudness"), none has been heard.
import { fed } from './soundwake.js';

// Once: [how many takes there are, how loud].
export const ONCE = {
  ken_cup: [10, 0.19], ken_spike: [10, 0.21], ken_string: [1, 0.12], can: [1, 0.18], pour_beer: [1, 0.1], pour_coffee: [1, 0.05], kettle: [1, 0.058], zip: [4, 0.08], door: [3, 0.16],
  cat_meow: [1, 0.066], dog: [3, 0.1], splash_big: [3, 0.16], arrow: [1, 0.3], lift_tower: [1, 0.1], thunder_near: [2, 0.25], thunder_far: [2, 0.07], train_pass: [1, 0.3], cheer_small: [3, 0.061],
  ice_groan: [3, 0.14], cow: [4, 0.08], sheep: [4, 0.07], hen: [2, 0.07], horse_breath: [2, 0.1], horse_whinny: [1, 0.051], hoof: [8, 0.22], board_slide: [5, 0.09],
};
// The bike's own (Finn's second and third lots, 2026-12-28): the same, played through sound.js's `out`, which takes the edge off.
Object.assign(ONCE, {
  trigger_pull: [5, 0.3], trigger_release: [5, 0.42], trigger_front_pull: [4, 0.25], trigger_front_release: [4, 0.29], trigger_modern_pull: [4, 0.27], trigger_modern_release: [4, 0.4],
  thumbie_pull: [5, 0.35], thumbie_release: [5, 0.32], thumbie_front: [4, 0.32], grip_pull: [4, 0.27], grip_release: [4, 0.26], barend_click: [5, 0.2], downtube_click: [4, 0.25],
  ratchet_pull: [5, 0.32], ratchet_release: [5, 0.28], friction_lever: [5, 0.32],
  rear_wait_pull: [5, 0.1], rear_wait_release: [5, 0.1], front_wait_pull: [4, 0.1], front_wait_release: [4, 0.1],
  climb_ramped: [5, 0.17], drop_ramped: [5, 0.27], climb_old: [5, 0.16], drop_old: [4, 0.21], climb_wide: [5, 0.1], front_climb: [5, 0.15], front_drop: [5, 0.2], shift_under_load: [4, 0.16],
  pedal_after_one: [5, 0.15], pedal_after_many: [4, 0.13], pedal_after_both: [3, 0.12], chain_off: [2, 0.14], chain_back_on: [2, 0.2], chain_slap: [5, 0.1], hub_catch: [3, 0.15],
  skid_dirt_start: [1, 0.08], skid_gravel_start: [3, 0.17], skid_pavement_start: [3, 0.068], skid_dirt_end: [3, 0.1], skid_gravel_end: [3, 0.1], skid_dirt_flick: [3, 0.1],
  brake_rim_grab: [3, 0.06], brake_disc_grab: [3, 0.06], brake_lever_pull: [3, 0.06], brake_lever_release: [3, 0.062], brake_rim_squeal: [3, 0.05], brake_stop: [3, 0.053],
  land_soft: [5, 0.31], land_mid: [5, 0.35], land_big: [5, 0.42], land_road: [5, 0.35], land_wood: [5, 0.28], land_snow: [4, 0.25], hop_up: [5, 0.08], root_bump: [5, 0.2], stone_ping: [5, 0.03],
  rim_ding: [4, 0.2], pedal_tap: [5, 0.3], ring_on_log: [4, 0.21], clip_in: [4, 0.22], clip_out: [4, 0.2],
  bell_brass: [2, 0.11], bell_copper: [2, 0.092], bell_small: [2, 0.16], bell_ping: [2, 0.16], bell_band: [2, 0.1],
  kick_down: [4, 0.2], kick_up: [4, 0.3], kick_double: [3, 0.15], bike_lean: [4, 0.2], bike_lay: [4, 0.2], bike_pick_up: [4, 0.25],
  allen_turn: [5, 0.32], torque_click: [4, 0.18], barrel_adjust: [5, 0.15], cassette_on: [2, 0.33], quick_link: [2, 0.36], crank_on: [2, 0.21], stem_set: [2, 0.18], seatpost_slide: [2, 0.16], grip_slide: [2, 0.28],
  bar_tape: [2, 0.29], skewer_close: [2, 0.22], headset_press: [2, 0.17], stand_clamp: [2, 0.29], wheel_true: [2, 0.43], tire_on: [2, 0.12], cable_cut: [2, 0.68], housing_cut: [2, 0.49], cable_clamp: [2, 0.49],
  pump_stroke: [5, 0.15], pedal_thread: [2, 0.64],
});
// A shifter's [back pulled, back let go, front pulled, front let go], by tune.js `clicks`.
export const LEVER_TAKES = {
  trigger: ['trigger_pull', 'trigger_release', 'trigger_front_pull', 'trigger_front_release'], modern: ['trigger_modern_pull', 'trigger_modern_release', 'trigger_front_pull', 'trigger_front_release'],
  thumb: ['thumbie_pull', 'thumbie_release', 'thumbie_front', 'thumbie_front'], grip: ['grip_pull', 'grip_release', 'grip_pull', 'grip_release'],
  barend: ['barend_click', 'barend_click', 'friction_lever', 'friction_lever'], downtube: ['downtube_click', 'downtube_click', 'friction_lever', 'friction_lever'],
  ratchet: ['ratchet_pull', 'ratchet_release', 'ratchet_pull', 'ratchet_release'], friction: ['friction_lever', 'friction_lever', 'friction_lever', 'friction_lever'],
};
// A locked tyre on each ground, and how it starts and stops. Ice and water keep the skid the game makes itself.
export const SKIDS = { dirt: 'skid_dirt', gravel: 'skid_gravel', grass: 'skid_loam', mud: 'skid_mud', sand: 'skid_sand', wetsand: 'skid_sand', rock: 'skid_rock', road: 'skid_pavement' };
export const BELLS = { 'crane-suzu-riten': 'bell_brass', 'crane-karen': 'bell_copper', 'crane-e-ne': 'bell_ping', 'spurcycle-bell': 'bell_small', 'knog-oi': 'bell_band' };
// What fitting a part sounds like in the workshop, by its slot; anything else is a hex key.
export const FITTING = { tyres: 'tire_on', rims: 'wheel_true', spokes: 'wheel_true', nipples: 'wheel_true', hubs: 'skewer_close', skewers: 'skewer_close', cassette: 'cassette_on', chain: 'quick_link', cranks: 'crank_on', pedals: 'pedal_thread',
  stem: 'stem_set', adapter: 'stem_set', grips: 'grip_slide', headset: 'headset_press', post: 'seatpost_slide', rearMech: 'cable_clamp', frontMech: 'cable_clamp', brakes: 'cable_clamp', shiftHousing: 'housing_cut', brakeHousing: 'housing_cut',
  ferrules: 'cable_cut', frame: 'stand_clamp' };
// Small moments of riding (Finn's fourth lot, 2026-12-29).
Object.assign(ONCE, { push_off: [6, 0.032], roll_stop: [6, 0.032], pebble_pop: [6, 0.07], twig_snap: [6, 0.07], puddle_through: [6, 0.067], stream_cross: [6, 0.077], berm_load: [6, 0.055], drift_gravel: [6, 0.071], grip_back: [6, 0.063] });
// A bottle cap dropped and settling, which Finn recorded (2027-01-01): caps coming in (sound.js `caps`).
Object.assign(ONCE, { cap_get: [1, 0.42] });
// Tyres rolling: how loud. Each is two files, slow and fast, which tyres.js plays in pieces.
// The field recordings (sounds/roll_*.mp3) play till these are here, and still do for rock, wet sand and ice.
export const GROUNDS = { dirt_packed: 1.2, gravel_loose: 1, pavement: 0.5, pine_needles: 1.3, grass: 0.85, mud: 0.9, sand: 0.88, snow_fresh: 1.05, snow_packed: 1.15, boardwalk: 1.6, leaves: 1.3 };
const rolling = new Map();
// A ground's two buffers, or null until they are here.
export function ground(ctx, name) {
  let g = rolling.get(name);
  if (!g) { rolling.set(name, g = {}); for (const v of ['slow', 'fast']) get(ctx, `${name}_${v}`).then(b => { g[v] = b; }).catch(e => console.warn('No sound', name, e.message)); }
  return g.slow && g.fast ? g : null;
}
// Those of any ride, and those of a hand on this bike, fetched before they are wanted.
const RIDING = ['land_soft', 'land_mid', 'hop_up', 'root_bump', 'chain_slap', 'climb_ramped', 'drop_ramped', 'front_climb', 'front_drop', 'hub_catch', 'rear_wait_pull', 'rear_wait_release', 'front_wait_pull', 'front_wait_release', 'pedal_after_one', 'pedal_after_both',
  'brake_lever_pull', 'brake_lever_release', 'brake_stop', 'skid_dirt_start', 'skid_gravel_start', 'skid_pavement_start', 'skid_dirt_end'];
export function forBike(ctx, clicks, cogs) {      // this bike's shifter first, then a kind at a time, so nothing waits behind them
  if (ctx instanceof OfflineAudioContext) return;
  [...new Set([...(LEVER_TAKES[clicks] ?? []), `climb_${cogs}`, cogs === 'old' ? 'drop_old' : 'drop_ramped', ...RIDING])].forEach((k, i) => setTimeout(() => fetchTakes(ctx, k), i * 150));
}
// Those in your own hands, fetched soon after the start, so the first one is already the real one.
const SOON = ['cap_get', 'ken_cup', 'ken_spike', 'ken_string', 'can', 'pour_coffee', 'cat_meow', 'dog', 'splash_big', 'zip', 'door'];
// Going on: [how loud with all of it there, whether it draws back while you ride fast, as birds and brooks do].
export const PLACES = {
  lift_ride: [0.19], lift_station: [0.12, true], train_ride: [0.25], market_night: [0.19, true], room_bar: [0.15, true], room_cafe: [0.13, true], street_day: [0.12, true], street_square: [0.17, true],
  dock: [0.14, true], fire_camp: [0.15, true], rain_roof: [0.13], rain_tent: [0.21], tub: [0.15, true], falls_near: [0.16, true], park_skate: [0.16, true], cat_purr: [0.24], board_roll: [0.17], reel: [0.09],
  skid_dirt: [0.17], skid_dirt_soft: [0.17], skid_dirt_hard: [0.17], skid_gravel: [0.17], skid_loam: [0.17], skid_mud: [0.17], skid_sand: [0.17], skid_rock: [0.14], skid_pavement: [0.14], skid_wet_pavement: [0.14], skid_wood: [0.15], skid_snow: [0.17],
  brake_rim: [0.1], brake_rim_hard: [0.1], brake_rim_wet: [0.1], brake_disc: [0.07], brake_disc_hard: [0.07], brake_disc_wet: [0.07], brake_coaster: [0.1],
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
export function fetchSoon(ctx) { if (!(ctx instanceof OfflineAudioContext)) setTimeout(() => SOON.forEach(k => fetchTakes(ctx, k)), 5000), setTimeout(() => ['dirt_packed', 'gravel_loose', 'pavement'].forEach(k => ground(ctx, k)), 1000); }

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
// keep: how long a silent one is held on to (a skid can't be late, so the bike's are kept).
export function createPlaces(ctx, to, keep = KEEP) {
  const on = {};
  const load = name => { const p = on[name] ??= { gain: null }; return p.coming ??= fetchLoop(ctx, name).then(b => { p.buffer = b; }).catch(e => console.warn('No sound', name, e.message)); };
  return {
    load,
    ask(name, k, { rate = 1, soft = 1, ease = 0.4 } = {}) {
      let p = on[name];
      if (!p) {
        if (k < 0.02) return false;
        load(name); p = on[name];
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
        if (p.buffer && idle > keep) { p.gain?.disconnect(); delete on[name]; }
      }
    },
    draws: name => PLACES[name][1],
    end() { for (const p of Object.values(on)) p.src?.stop(ctx.currentTime + 0.15); },
  };
}
