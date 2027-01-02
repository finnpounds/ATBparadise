// The game's sound, on the Web Audio API. Tyres on the ground are real recordings (sounds/roll_*.mp3), and like the chain
// (chain_*.mp3) never looped: tyres.js plays them in pieces picked at random. The stand-in shift click is cut from ride footage (tools/cut_sounds.py).
// Everything else is made on the spot, the way a sound designer would build a bike from parts:
//  - small metal sounds (freewheel pawls, the chain slapping the frame, the chain landing on a cog)
//    are "modal": a handful of decaying tones at a metal part's own frequencies plus a tick of
//    noise, rendered once into a few short variants and never played the same way twice;
//  - textures (gravel crunch, splashes, footsteps) are grains: tiny bursts of filtered noise
//    scheduled ahead on the audio clock, so their timing does not depend on the frame rate;
//  - continuous things (wind, knobby tyres humming on tarmac, brake rub) are
//    filtered beds whose loudness and colour follow the ride;
//  - the world round you (leaves, pines, water, rain, crickets, peepers) is soundkit.js's ambient loops, mixed by
//    ambience.js and played by ambient(), whatever you are doing.
// One-shots and the world go through a short, dark reverb (woods, not a hall); the whole mix goes
// through a gentle compressor so a big landing never clips.
// Since 2026-12-20 the textures and hits are made in src/soundkit.js, the way the real thing makes its noise (many tiny
// impacts for gravel, stick-slip for skids and brake pads), rendered into
// buffers a few at a time after start() and played back varied. Until each is ready the older made-up sound stands in.
// Since 2026-12-27 the kendama, animals, pours, thunder, and what places sound like are recordings Finn had ChatGPT make (recorded.js, sounds/made/), and
// since 2026-12-28 so are the shifting, skids, brakes, landings, bells, workshop, chain and freehub. The tyres are still the real ones above.
// If the recordings are missing the game falls back to made-up tyre noise and shift clicks.
// Browsers only allow sound after a key press or click, so nothing happens until start() is called.
import * as kit from './soundkit.js';
import { context, awake, fed, speakers } from './soundwake.js';
import { TAKES, createRoller, pops } from './tyres.js';
import { PROPS, make as makeProp } from './foley.js';
import { createAir } from './airsound.js';
import { FAMILIES, createFreehub, split, wheelGoes } from './freehub.js';
import { ONCE, GROUNDS, ground, LEVER_TAKES, SKIDS, BELLS, FITTING, take, fetchTakes, fetchSoon, forBike, createPlaces } from './recorded.js';

// Made-up tyre noise by surface, for when there are no recordings: [pitch of the rumble in Hz, loudness].
const TYRE = { road: [1400, 0.05], gravel: [750, 0.17], dirt: [450, 0.1], grass: [300, 0.07], mud: [220, 0.1], water: [600, 0.15], rock: [1100, 0.08], sand: [350, 0.09], wetsand: [420, 0.07] };
// Which recording (tyres.js TAKES) rolls on each surface: [recording, speed it is played at, brightness in Hz, loudness].
// Low and warm on purpose: a hum to have under your own music (Finn, 2026-12-22: "not grating at all"). Brighter is hiss.
const ROLL = {
  dirt: ['dirt', 0.88, 3000, 1.1], gravel: ['gravel', 0.82, 3200, 1.05], road: ['road', 0.9, 1800, 0.5], rock: ['road', 1, 2200, 0.55],
  grass: ['dirt', 0.7, 1300, 1.05], mud: ['dirt', 0.6, 700, 1.2], water: ['gravel', 0.6, 700, 1.2],
  sand: ['gravel', 0.65, 1500, 0.9], wetsand: ['dirt', 0.8, 1000, 0.7],   // softer where it is wet and firm
  ice: ['road', 0.8, 1300, 0.2],
};
// Ground that has a recording of its own (recorded.js GROUNDS).
const OWN = { dirt: 'dirt_packed', gravel: 'gravel_loose', road: 'pavement', grass: 'grass', mud: 'mud', sand: 'sand' };
// The chain while pedalling: turned easily and pushed hard, each made for about this many links a second going over the teeth, and
// played a little faster or slower to match yours. LOUD keeps it well under the freewheel, new or worn (Finn, 2026-12-24: "less loud than freehub ... by a decent amount").
const CHAIN = { easy: 44, firm: 35, LOUD: 0.02 };
// Which crunch bank plays on each surface, and how many crunches a metre (each one holds several tiny impacts).
const CRUNCHES = { gravel: 0.5, dirt: 0.22, rock: 0.2, grass: 0.1, mud: 0.3, ice: 0.15 };
// Grains laid over the tyre bed, by surface: [grains per metre ridden, lowest and highest pitch in Hz,
// grain length in s, loudness]. Gravel crunches, dirt pops the odd twig, slickrock grits.
const GRIT = {
  gravel: [5, 1800, 6500, 0.025, 0.035], dirt: [1.2, 700, 2600, 0.03, 0.03], rock: [1.5, 2500, 7000, 0.012, 0.018],
  grass: [0.6, 1200, 3500, 0.04, 0.015], sand: [3, 1500, 4500, 0.05, 0.012], mud: [1.5, 250, 900, 0.06, 0.035],
};
// How much the ground shakes the bike, by surface: drives the chain slapping the chainstay and the
// bike rattling. 90s bikes have no clutch derailleur, so the chain bounces freely.
const ROUGH = { road: 0.05, rock: 0.5, gravel: 0.8, dirt: 0.55, grass: 0.35, mud: 0.25, water: 0.2, sand: 0.2, wetsand: 0.15 };
// All that comes off the ground (tyres, their crunches, skids, feet) against the rest of the bike (Finn, 2026-12-22: "mostly just the dirt sounds ... much quieter").
const GROUND = 0.45;
// All that goes on for as long as you ride (tyres, chain, hub, wind) against the rest: 2.5 dB back since the whole game was lifted 10 (soundwake.js LIFT), so it stays under things.
const RIDE = 0.75;
// What the volume setting comes to: squared, as ears hear it, so the low end of the slider is really quiet.
export const loudness = v => v * v;
const rnd = (lo, hi) => lo + Math.random() * (hi - lo);
const clamp01 = x => Math.max(0, Math.min(1, x));

// How loud each ambient loop is when it is all there (ambience.js's mix at 1). Set by tools/soundride.mjs so the world sits well
// under the bike and none of it is ever the loudest thing: about -36 to -42 dBFS.
const AMB_VOL = { leaves: 0.038, pines: 0.035, lap: 0.14, brook: 0.075, surf: 0.11, rain: 0.068, rainwater: 0.047, crickets: 0.04, katydids: 0.032, peepers: 0.042 };
const NEAR_KIT = { frog_green: (sr, i) => ['frogCall', 'green', sr, 1600 + i], frog_bull: (sr, i) => ['frogCall', 'bull', sr, 1610 + i], plip: (sr, i) => ['splash', sr, 1620 + i, 0.05], splashBig: (sr, i) => ['splash', sr, 1630 + i, 1],
  swish: (sr, i) => ['rodSwish', sr, 1640 + i], gulp: (sr, i) => ['gulp', sr, 1650 + i], pawl: (sr, i) => ['reelPawl', sr, 1660 + i, true], crank: (sr, i) => ['reelPawl', sr, 1670 + i, false], fishy: (sr, i) => ['splash', sr, 1680 + i, 0.3] };   // soundkit's maker, and what it is given

// foley.js makes each sound to the same peak, and a long ringing one is far louder for that than a dry knock: held back by this much.
const TRIM = { mallet: 0.55, gong: 0.4, cup: 0.4, tock: 0.47, clank: 0.6, snap: 0.75, clack: 0.72, chirrup: 0.6, meow: 0.5, stone: 0.85 };

export function createSound() {
  let ctx, out, world, master, probe, verb, hiss, tyre, wind, skid, scrub, squeal, squealGain;
  let hum, humTone, humGain, lastShift = -1, drift = 0, gust = 0, rolled = 0;
  let gritNext = 0, snowNext = 0, slapNext = 0, slapCool = 0, splashNext = 0, stepNext = 0, birdNext = 0, ambNext = 0, lastVy = 0, lastCrank = 0, coastFor = 0, trying = null;
  let wasWading = false, lastSurface = '', bare = 1, clear = 1,   // how much of the ground plays the older recordings; how much isn't boards or snow
     momentAt = 0, slid = 0, drifted = 0, splashAt = 0, railed = false, crept = 0, patch = 0, patchTo = 0, patchAt = 0, whip = 0, whipAt = 0, env = { open: 0 };
  const amb = {};                     // the ambient loops made so far (ambience.js decides, ambient() below plays): { gain, pans, srcs } by name, or 'coming'
  const shifts = [];                  // decoded shift recordings
  const bank = {};                    // rendered one-shot variants by kind
  const going = [];                   // what plays for as long as there is a sound at all, for end()
  let ended = false;
  const asleep = () => ctx.state !== 'running' && !(ctx instanceof OfflineAudioContext);
  const todo = [];                    // soundkit renders still to make, one a frame, so starting the sound never stalls a frame
  let grindRasp, grindRing, skidLoose, skidHard, padRim, padDisc, buffet, rotor, rotorGain, flute, fluteGain, wasGrounded = true, wasWet = 0;
  let roller, chainRun, freehub;      // the tyres on the ground, the chain going round (tyres.js), and the wheel clicking round without it (freehub.js)
  let volume = 0.6, partyAt = 0, partyStep = 0, partyBus = null, partyEcho = null, partyOn = false, hullBed, hullAt = 0, rotorBed = null, wingAir = null, places = null, passing = null, pouring = null, purrs = 0, pausedNow = false, rubs = null, bikeIs = null, load = 0, snowed = false, woody = false, skidNow = null, skidFrom = 0, skidCool = 0, skidSide = 0, pullFrom = 0, pulled = 0, pullTop = 0, pullCool = 0, squealAt = 0, covered = false, fitted = null, pumpAt = 0; const engines = {};

  // How far ahead of the clock grains, slaps and hub clicks are lined up (s). A frame that takes longer than this leaves a hole in them, and in Safari
  // some take half a second (docs/sound.md). So it is short while the frames are, to follow the riding closely, and grows with the longest one lately.
  const SOON = 0.08, FAR = 0.5;
  let ride = null, ridden = false, idle = 0;   // ride: all that goes on for as long as you ride, through one volume that update() keeps open (`fed`)
  let slack = 0, frameAt = -9, grit = null;   // grit: where the ground's grains go, shut when the tyres leave it, whatever is still lined up
  function reach(now) {
    const gap = now - frameAt; frameAt = now;
    if (gap < 2) slack = Math.min(FAR, Math.max(gap * 1.1, slack * Math.exp(-gap / 25)));   // longer is a pause, not a slow frame
    return Math.max(SOON, Math.min(FAR, slack + 0.05));
  }

  // ---- Rendering small metal sounds once, into buffers ----
  // partials: [[Hz, decay seconds, loudness]]; tick: [decay seconds, loudness] of a noise click at the start.
  function render(len, partials, tick = [0, 0]) {
    const sr = ctx.sampleRate, n = Math.ceil(len * sr), buf = ctx.createBuffer(1, n, sr), x = buf.getChannelData(0);
    for (const [f, d, a] of partials) {
      const w = 2 * Math.PI * f / sr, k = Math.exp(-1 / (d * sr)), ph = Math.random() * 6.28;
      let e = a;
      for (let i = 0; i < n; i++, e *= k) x[i] += e * Math.sin(w * i + ph);
    }
    if (tick[1]) { const k = Math.exp(-1 / (tick[0] * sr)); let e = tick[1], prev = 0; for (let i = 0; i < n; i++, e *= k) { const v = Math.random() * 2 - 1; x[i] += e * (v - prev); prev = v; } }
    const att = Math.ceil(0.0004 * sr); for (let i = 0; i < att && i < n; i++) x[i] *= i / att;   // no click from a hard start
    let peak = 0; for (let i = 0; i < n; i++) peak = Math.max(peak, Math.abs(x[i]));
    for (let i = 0; i < n; i++) x[i] /= peak || 1;
    return buf;
  }
  const vary = (base, spread = 0.06) => base * rnd(1 - spread, 1 + spread);
  function renderBank() {
    // The chain slapping the chainstay: a dull metallic "tchk", with the frame tube's low knock under it.
    bank.slap = Array.from({ length: 10 }, () => render(0.12,
      [[vary(170, 0.15), 0.02, 0.5], [vary(900, 0.2), rnd(0.01, 0.02), 0.8], [vary(2300, 0.15), rnd(0.006, 0.012), 0.55], [vary(4300, 0.15), 0.004, 0.35]],
      [0.002, 0.7]));
    // The chain dropping onto a new cog: a bright "tick-clack" with a little ring from the cassette.
    bank.cog = Array.from({ length: 6 }, () => render(0.15,
      [[vary(1250), rnd(0.015, 0.03), 0.8], [vary(2750), 0.018, 0.6], [vary(4400), 0.01, 0.4], [vary(620), 0.03, 0.35]], [0.0015, 0.6]));
    // ...and onto a chainring: heavier, a lower "clunk" with the crank arm's thud.
    bank.ring = Array.from({ length: 6 }, () => render(0.25,
      [[vary(140), 0.04, 0.6], [vary(390), 0.05, 0.8], [vary(960), 0.035, 0.6], [vary(1950), 0.02, 0.45], [vary(3300), 0.01, 0.3]], [0.003, 0.6]));
    // Little loose things on the bike (cable housing on the top tube, a bottle in its cage).
    bank.rattle = Array.from({ length: 8 }, () => render(0.05,
      [[vary(2100, 0.3), 0.006, 0.8], [vary(3900, 0.3), 0.004, 0.6], [vary(800, 0.3), 0.01, 0.4]], [0.001, 0.4]));
    // A freewheel pawl snapping into the ratchet: what freehub.js clicks with until the real ones have loaded.
    freehub.takes.made = Array.from({ length: 10 }, () => render(0.02,
      [[vary(4200), rnd(0.0015, 0.003), 1], [vary(6170), rnd(0.001, 0.0025), 0.7], [vary(8780), 0.0012, 0.45], [vary(2310), 0.004, 0.25]],
      [0.0005, 0.5]).getChannelData(0));
  }

  // ---- Players ----
  // A buffer played once at ctx time t, with its own rate, loudness, place left-right and reverb send.
  function play(buffer, t, { rate = 1, vol = 0.2, pan = 0, wet = 0.12, filter, to = out, from = 0 } = {}) {
    const src = ctx.createBufferSource(), gain = ctx.createGain();
    src.buffer = buffer; src.playbackRate.value = rate;
    gain.gain.value = vol;
    let node = src;
    if (filter) { const f = ctx.createBiquadFilter(); f.type = filter[0]; f.frequency.value = filter[1]; f.Q.value = filter[2] ?? 0.7; node.connect(f); node = f; }
    let tail = node.connect(gain);
    if (pan) { const p = ctx.createStereoPanner(); p.pan.value = pan; tail = tail.connect(p); }
    tail.connect(to);
    if (wet) { const s = ctx.createGain(); s.gain.value = wet; tail.connect(s).connect(verb); }
    src.start(Math.max(t, ctx.currentTime), from);
    return gain;
  }
  const pick = kind => bank[kind][Math.floor(Math.random() * bank[kind].length)];
  const has = kind => bank[kind]?.length > 0;
  const toBuffer = x => { const b = ctx.createBuffer(1, x.length, ctx.sampleRate); b.getChannelData(0).set(x); return b; };
  // What soundkit.js makes, queued in the order it is needed most. Each loop becomes a silent bed until update() turns it up.
  function queueKit() {
    const sr = ctx.sampleRate, many = (kind, n, make) => { bank[kind] = []; for (let i = 0; i < n; i++) todo.push(() => bank[kind].push(toBuffer(make(i)))); };
    many('crunch_gravel', 8, i => kit.crunch('gravel', sr, 100 + i));
    many('crunch_dirt', 6, i => kit.crunch('dirt', sr, 200 + i));
    todo.push(() => { skidLoose = bed(toBuffer(kit.skidLoop('loose', sr)), 'lowpass', 9000, 0.5); });
    todo.push(() => { skidHard = bed(toBuffer(kit.skidLoop('hard', sr)), 'lowpass', 9000, 0.5); });
    todo.push(() => { padRim = bed(toBuffer(kit.padLoop('rim', sr)), 'lowpass', 7000, 0.5); });
    todo.push(() => { padDisc = bed(toBuffer(kit.padLoop('disc', sr)), 'lowpass', 11000, 0.5); });
    many('land', 6, i => kit.landing(sr, 300 + i, i / 5));
    many('knock', 6, i => kit.knock(sr, 400 + i));
    many('hop', 4, i => kit.hopPop(sr, 500 + i));
    many('crunch_rock', 6, i => kit.crunch('rock', sr, 600 + i));
    many('crunch_grass', 5, i => kit.crunch('grass', sr, 700 + i));
    many('crunch_mud', 5, i => kit.crunch('mud', sr, 800 + i));
    many('crunch_snow', 6, i => kit.crunch('snow', sr, 900 + i));
    many('crunch_ice', 3, i => kit.crunch('ice', sr, 1000 + i));
    many('rimStrike', 3, i => kit.rimStrike(sr, 1100 + i));
    many('pedalStrike', 3, i => kit.pedalStrike(sr, 1200 + i));
    for (const [key, climb, front, seed] of [['chainUp', true, false, 1300], ['chainDown', false, false, 1310], ['ringUp', true, true, 1320], ['ringDown', false, true, 1330]])
      many(key, 4, i => kit.chainOn(sr, seed + i, climb, front));
    many('paddleCatch', 4, i => kit.paddleCatch(sr, 1500 + i, 0.36));
    many('paddleLift', 4, i => kit.paddleLift(sr, 1510 + i));
    for (const [kind, [, n]] of Object.entries(PROPS)) many('prop_' + kind, n, i => makeProp(kind, sr, 2000 + 20 * Object.keys(PROPS).indexOf(kind) + i));
    todo.push(() => { hullBed = bed(toBuffer(kit.hullLoop(sr)), 'lowpass', 900, 0.5, out); });
  }
  // The shifter's own clicks (soundkit.js shifter), made when the bike's shifter changes: three of each way, each hand,
  // one a frame (the queue), so a new shifter never stalls a frame; until they are made the recorded click stands in.
  let leverKind;
  function levers(kind) {
    leverKind = kind;
    for (const key of ['pushR', 'letR', 'pushF', 'letF']) bank['lever_' + key] = [];
    if (!kind) return;
    const sr = ctx.sampleRate, seed = 1400 + 40 * kit.LEVERS.indexOf(kind);
    for (const [key, push, front] of [['pushR', true, false], ['letR', false, false], ['pushF', true, true], ['letF', false, true]])
      for (let i = 0; i < 3; i++) todo.push(() => { if (leverKind === kind) bank['lever_' + key].push(toBuffer(kit.shifter(kind, sr, seed + 4 * i + key.length + (front ? 2 : 0), push, front))); });
  }
  // One of foley.js's small sounds, never quite the same twice. False if it is not made yet (the first second or two): the plain tones after it stand in.
  function prop(kind, vol, { rate = 1, at = 0, pan = 0, wet = 0.1, spread = 0.04 } = {}) {
    if (!ctx || !has('prop_' + kind)) return false;
    play(pick('prop_' + kind), ctx.currentTime + at, { rate: rate * rnd(1 - spread, 1 + spread), vol: vol * (TRIM[kind] ?? 1) * rnd(0.88, 1.06), pan, wet });
    return true;
  }
  let capAt = -1;
  const mallet = (freq, vol, at = 0, wet = 0.15) => prop('mallet', vol, { rate: freq / 880, at, wet, spread: 0 });
  // One of the made recordings (recorded.js), out in the world with its own brightness. False while there is none: what comes after it stands in.
  // dist, in metres, makes it softer, duller and more of an echo.
  function made(kind, vol = 1, { rate = 1, spread = 0.03, at = 0, pan = 0, dist = 0, wet = 0.08, skip = 0, to = world } = {}) {
    const t = ctx && take(ctx, kind); if (!t) return false;
    const far = Math.min(1, 9 / (dist + 9));
    return play(t.buffer, ctx.currentTime + at, { from: t.from + skip, rate: rate * rnd(1 - spread, 1 + spread), vol: ONCE[kind][1] * vol * far * rnd(0.9, 1.05), pan, wet: Math.min(0.6, wet + dist / 120),
      filter: dist > 4 && ['lowpass', Math.max(1200, 14000 * 20 / (dist + 20)), 0.5], to });
  }
  // One of the bike's own recordings, close to and with the edge off.
  const near = (kind, vol = 1, o = {}) => !!made(kind, vol, { to: out, wet: 0.05, spread: 0.04, ...o });
  // The shifter moved: push is the cable pulled, else let go. True if this bike's shifter has its recording here.
  const lever = (front, push) => { const k = LEVER_TAKES[bikeIs?.clicks ?? bikeIs?.lever]; return !!k && near(k[(front ? 2 : 0) + (push ? 0 : 1)], 1, { pan: front ? -0.12 : 0.12 }); };
  // A crunch from a surface's bank, if it is made yet.
  function crunchAt(t, kind, vol, wet = 0.05, to = out) {
    if (!has('crunch_' + kind)) return false;
    play(pick('crunch_' + kind), t, { rate: rnd(0.7, 1), vol: vol * 0.9 * GROUND, pan: rnd(-0.25, 0.25), wet, filter: ['lowpass', 2600], to });
    return true;
  }
  // A foot or a tyre coming down on loose ground: n of its cracks at once, thinning out. False if there are none for that ground.
  function scatter(t, kind, n, vol) {
    if (!has('crunch_' + kind)) return false;
    for (let i = 0, at = t; i < n; i++, at += rnd(0.006, 0.022)) crunchAt(at, kind, vol * rnd(0.5, 1) * (1 - 0.7 * i / n));
    return true;
  }
  // A grain: a short burst of noise through a band, the building block of crunch, splash and steps.
  function grain(t, lo, hi, len, vol, { q = 1.2, pan = rnd(-0.25, 0.25), wet = 0.05, to = out } = {}) {
    const src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), p = ctx.createStereoPanner();
    src.buffer = hiss; f.type = 'bandpass'; f.frequency.value = rnd(lo, hi); f.Q.value = q; p.pan.value = pan;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.002); g.gain.exponentialRampToValueAtTime(0.0005, t + len);
    src.connect(f).connect(g).connect(p).connect(to);
    if (wet) { const s = ctx.createGain(); s.gain.value = wet; p.connect(s).connect(verb); }
    src.start(t, Math.random() * 1.5); src.stop(t + len + 0.02);
  }

  // A looping sound through a filter, with its own volume: the bed for tyres, wind, skids and brakes.
  function bed(buffer, type, freq, q, to = ride) {
    const src = ctx.createBufferSource(), filter = ctx.createBiquadFilter(), gain = ctx.createGain();
    src.buffer = buffer; src.loop = true;
    filter.type = type; filter.frequency.value = freq; filter.Q.value = q;
    gain.gain.value = 0;
    src.connect(filter).connect(gain).connect(to);
    src.start(0, Math.random() * buffer.duration);
    going.push(src);
    return { src, filter, gain };
  }

  // Something of soundkit.js's first wanted mid-ride, made in a worker so no frame waits for it, then handed to done. With no
  // worker to be had (or rendering offline, tools/soundride.mjs) it is made here, one a frame.
  let maker = null, jobs = new Map(), jobN = 0;
  const here = ([name, args, done]) => todo.push(() => done(kit[name](...args)));
  const noMaker = () => { maker = false; jobs.forEach(here); jobs.clear(); };
  function offThread([name, ...args], done) {
    if (maker === null) {
      if (typeof Worker === 'undefined' || !(ctx instanceof AudioContext)) maker = false;
      else try {
        maker = new Worker(new URL('./soundworker.js', import.meta.url), { type: 'module' });
        maker.onmessage = ({ data: { id, x } }) => { const job = jobs.get(id); jobs.delete(id); job?.[2](x); };
        maker.onerror = noMaker;
      } catch { maker = false; }
    }
    const job = [name, args, done];
    if (!maker) return here(job);
    jobs.set(++jobN, job); maker.postMessage({ id: jobN, name, args });
  }
  // An ambient loop (soundkit.js ambientLoop) round your head: the same loop twice, half its length apart, left and right.
  function around(kind, x) {
    const sr = kit.AMBIENT[kind][1], buffer = ctx.createBuffer(1, x.length, sr), gain = ctx.createGain();
    buffer.getChannelData(0).set(x);
    gain.gain.value = 0; gain.connect(world);
    const pans = [-0.65, 0.65].map(v => { const p = ctx.createStereoPanner(); p.pan.value = v; p.connect(gain); return p; });
    const l = { gain, pans, srcs: null, idle: ctx.currentTime, start() {
      const at = Math.random() * buffer.duration;
      l.srcs = pans.map((p, i) => { const s = ctx.createBufferSource(); s.buffer = buffer; s.loop = true; s.connect(p); s.start(0, (at + i * 0.47 * buffer.duration) % buffer.duration); return s; });
    } };
    return l;
  }
  // A one-shot from the bank out in the world: which side and how far (m), dulled and echoed with distance.
  const makeNear = kind => { if (!ctx || bank[kind]) return; bank[kind] = []; const make = NEAR_KIT[kind]; for (let i = 0; i < 3; i++) offThread(make(ctx.sampleRate, i), x => bank[kind].push(toBuffer(x))); };
  function nearSound(kind, pan, dist, vol) {
    if (!ctx) return;
    if (!has(kind)) return makeNear(kind);   // made the first time it is wanted, a moment late
    const v = vol * Math.min(1, 5 / (dist + 2)) * (0.4 + 0.6 * hushNow);
    if (v > 0.001) play(pick(kind), ctx.currentTime, { rate: rnd(0.93, 1.07), vol: v, pan, wet: Math.min(0.7, 0.15 + dist / 60), filter: ['lowpass', Math.max(900, 9000 * 15 / (dist + 15))] });
  }

  // A short burst that fades out: a tone sliding from freq to `to`, or air: noise from freq up to a few times that, darker as it dies, and moving to `to`.
  // Until 2026-12-27 the noise was everything above freq, up to where only dogs hear it, started at full: every cloth, pour and door was the same hard "tsh".
  // A long one now comes up over a moment; hard: it starts at full all the same (a shot, a crash). soft: s a tone takes to come up, for what is far off.
  function blip({ at = 0, freq, to, type = 'square', len = 0.04, vol = 0.2, noise = false, hard = false, wet = 0, soft = 0, via = out, echo = verb }) {
    if (!ctx) return;
    if (noise && !soft && !hard && len > 0.1) soft = Math.min(0.09, len * 0.22);
    const t = ctx.currentTime + at, gain = ctx.createGain();
    gain.gain.setValueAtTime(soft ? 0.0001 : vol, t);
    if (soft) gain.gain.linearRampToValueAtTime(vol, t + soft);
    gain.gain.exponentialRampToValueAtTime(0.001, t + len);
    gain.connect(via);
    if (wet) { const s = ctx.createGain(); s.gain.value = wet; gain.connect(s).connect(echo); }
    if (noise) {
      const src = ctx.createBufferSource(), filter = ctx.createBiquadFilter(), top = ctx.createBiquadFilter(), f = freq * rnd(0.92, 1.08), end = to ? to * f / freq : f, lid = v => Math.min(11000, 1200 + v * 2.6);
      src.buffer = hiss; filter.type = 'highpass'; filter.frequency.setValueAtTime(f * 0.8, t);
      top.type = 'lowpass'; top.Q.value = 0.5; top.frequency.setValueAtTime(lid(f), t); top.frequency.exponentialRampToValueAtTime(Math.max(300, lid(end) * 0.6), t + len);
      if (to) filter.frequency.exponentialRampToValueAtTime(end * 0.8, t + len);
      src.connect(filter).connect(top).connect(gain);
      src.start(t, Math.random());
      src.stop(t + len + 0.02);
    } else {
      const osc = ctx.createOscillator();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, t);
      if (to) osc.frequency.exponentialRampToValueAtTime(to, t + len);
      osc.connect(gain);
      osc.start(t);
      osc.stop(t + len + 0.02);
    }
  }

  // One of the recorded clicks, never the same one twice running, at its own pitch and loudness.
  function click(rate, vol, at = 0) {
    let i = Math.floor(Math.random() * shifts.length);
    if (i === lastShift) i = (i + 1) % shifts.length;
    lastShift = i;
    const src = ctx.createBufferSource(), gain = ctx.createGain(), tone = ctx.createBiquadFilter();
    src.buffer = shifts[i];
    src.playbackRate.value = rate * rnd(0.92, 1.1);
    tone.type = 'highshelf'; tone.frequency.value = 3000; tone.gain.value = rnd(-5, 4);   // brighter or duller each time
    gain.gain.value = vol * rnd(0.75, 1.1);
    src.connect(tone).connect(gain).connect(out);
    src.start(ctx.currentTime + at);
  }

  // The chain hitting the frame, sometimes followed by a bounce or two and a rattle of loose bits.
  function slap(t, hard, to = out) {
    const real = take(ctx, 'chain_slap');
    if (real) play(real.buffer, t, { from: real.from, rate: rnd(0.9, 1.12), vol: ONCE.chain_slap[1] * (0.3 + 0.7 * hard) * rnd(0.7, 1), pan: rnd(-0.1, 0.15), wet: 0.08, to });
    else play(pick('slap'), t, { rate: rnd(0.85, 1.15), vol: (0.04 + 0.1 * hard) * rnd(0.7, 1), pan: rnd(-0.1, 0.15), wet: 0.1, to });
    for (let k = 1, at = t; !real && k <= 2 && Math.random() < 0.3 + 0.4 * hard; k++) { at += rnd(0.03, 0.07); play(pick('slap'), at, { rate: rnd(1, 1.3), vol: (0.03 + 0.06 * hard) / k, wet: 0.08, to }); }
    if (Math.random() < 0.35 + 0.5 * hard) for (let k = 0, at = t + rnd(0.005, 0.02); k < 2 + 4 * hard; k++, at += rnd(0.012, 0.03)) play(pick('rattle'), at, { rate: rnd(0.8, 1.3), vol: 0.02 * rnd(0.5, 1) * (0.5 + hard), wet: 0, to });
  }

  // A reverb made on the spot: a second of noise dying away fast and getting darker as it goes, the way
  // sound dies in woods. Kept low in the mix; it puts the bike in a place rather than in a box.
  function impulse(seconds) {
    const sr = ctx.sampleRate, n = Math.floor(seconds * sr), buf = ctx.createBuffer(2, n, sr);
    for (let c = 0; c < 2; c++) {
      const x = buf.getChannelData(c); let lp = 0;
      for (let i = 0; i < n; i++) {
        const t = i / n, a = 1 - 0.85 * t;               // the filter closes as the tail goes on
        lp = lp + a * ((Math.random() * 2 - 1) - lp);
        x[i] = lp * Math.pow(1 - t, 3.2) * (i < sr * 0.008 ? i / (sr * 0.008) : 1);
      }
    }
    return buf;
  }

  async function loadRecordings() {
    const get = async file => ctx.decodeAudioData(await (await fetch(`sounds/${file}`)).arrayBuffer());
    try {
      for (const name of TAKES) {
        const buffer = roller.takes[name] = await get(`roll_${name}.mp3`);
        // The real cracks of dirt and stones take the place of soundkit's crunches.
        if (name !== 'road') todo.push(() => { bank['crunch_' + name] = pops(buffer.getChannelData(0), buffer.sampleRate, 24).map(toBuffer); });
      }
      for (const name of ['easy', 'firm']) chainRun.takes[name] = await get(`chain_${name}.mp3`);
      for (const name of FAMILIES) { const b = await get(`hub_${name}.wav`); freehub.takes[name] = split(b.getChannelData(0), b.sampleRate); }
      const names = await (await fetch('sounds/manifest.json')).json();
      for (const name of names.shift || []) shifts.push(await get(`${name}.wav`));
    } catch (e) { if (!ended) console.warn('No sound recordings, using made-up sounds:', e.message); }
  }

  // ---- Birds: each kind's own song (birds.js), from oscillators: whistles, slurs, trills and buzzes, placed left or right ----
  // A song goes through one gain, a low-pass that dulls it with distance, and a panner; its notes are oscillators.
  // note(at, pts, opts): pts are [seconds from at, Hz] through the note; type, vibrato [Hz, share], am (a buzz or a trill, Hz), v.
  let hushNow = 1, hushTo = 1;
  function voice(pan, dist, vol) {
    const g = ctx.createGain(), f = ctx.createBiquadFilter(), p = ctx.createStereoPanner(), s = ctx.createGain();
    g.gain.value = vol; f.type = 'lowpass'; f.frequency.value = Math.max(2500, 16000 * 25 / (dist + 25)); p.pan.value = pan;
    s.gain.value = Math.min(0.9, 0.25 + dist / 80);   // farther birds are more of the woods' echo
    g.connect(f).connect(p).connect(world); p.connect(s).connect(verb);
    return g;
  }
  function note(dest, at, pts, { type = 'sine', vib, am, v = 1, attack = 0.012 } = {}) {
    const o = ctx.createOscillator(), g = ctx.createGain(), len = pts.at(-1)[0];
    o.type = type;
    o.frequency.setValueAtTime(pts[0][1], at);
    for (const [t, f] of pts.slice(1)) o.frequency.linearRampToValueAtTime(f, at + t);
    const stops = [o];
    if (vib) { const l = ctx.createOscillator(), lg = ctx.createGain(); l.frequency.value = vib[0]; lg.gain.value = pts[0][1] * vib[1]; l.connect(lg).connect(o.frequency); stops.push(l); }
    g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(v, at + Math.min(attack, len / 3)); g.gain.setValueAtTime(v, at + len * 0.7); g.gain.linearRampToValueAtTime(0, at + len);
    let last = g;
    if (am) {   // amplitude pulses: a buzz (fast) or a trill (slower)
      const tr = ctx.createGain(), l = ctx.createOscillator(), lg = ctx.createGain();
      tr.gain.value = 0.5; l.frequency.value = am; lg.gain.value = 0.5; l.connect(lg).connect(tr.gain); stops.push(l);
      g.connect(tr); last = tr;
    }
    o.connect(g); last.connect(dest);
    for (const n of stops) { n.start(at); n.stop(at + len + 0.03); }
  }
  // Each kind's song or call, from t. dest: the voice. Times in seconds, pitches in Hz, after recordings and field guides.
  const SONGS = {
    chickadee(d, t) {
      if (Math.random() < 0.6) { const k = rnd(0.95, 1.05); note(d, t, [[0, 4000 * k], [0.3, 3950 * k]]); note(d, t + 0.42, [[0, 3500 * k], [0.12, 3420 * k], [0.16, 3500 * k], [0.34, 3400 * k]], { v: 0.85 }); }   // fee-bee
      else {                                                    // chick-a-dee-dee-dee
        note(d, t, [[0, 7000], [0.05, 4200]], { v: 0.7 }); note(d, t + 0.07, [[0, 5200], [0.04, 4000]], { v: 0.6 });
        for (let i = 0, n = 2 + Math.floor(rnd(1, 4)); i < n; i++) note(d, t + 0.16 + i * 0.17, [[0, 3700], [0.13, 3500]], { type: 'triangle', am: 75, v: 0.6 });
      }
    },
    titmouse(d, t) { const k = rnd(0.95, 1.05); for (let i = 0, n = 3 + Math.floor(rnd(0, 3)); i < n; i++) { note(d, t + i * 0.33, [[0, 3500 * k], [0.1, 3300 * k]]); note(d, t + i * 0.33 + 0.13, [[0, 2700 * k], [0.13, 2400 * k]], { v: 0.9 }); } },
    robin(d, t) {
      for (let i = 0, at = t, n = 3 + Math.floor(rnd(0, 4)); i < n; i++) {
        const lo = rnd(2000, 2500), hi = rnd(2800, 3400), len = rnd(0.22, 0.38);
        note(d, at, Math.random() < 0.5 ? [[0, lo], [len * 0.4, hi], [len, lo * 1.1]] : [[0, hi], [len * 0.5, lo], [len * 0.8, hi * 0.95], [len, lo]], { vib: [28, 0.015] });
        at += len + rnd(0.08, 0.2);
      }
    },
    cardinal(d, t) {
      if (Math.random() < 0.6) for (let i = 0, n = 3 + Math.floor(rnd(0, 3)); i < n; i++) note(d, t + i * 0.36, [[0, 4200], [0.26, 1800]]);   // cheer cheer cheer
      else for (let i = 0, n = 4 + Math.floor(rnd(0, 4)); i < n; i++) note(d, t + i * 0.16, [[0, 2100], [0.05, 4000], [0.12, 2600]], { v: 0.9 });   // birdie birdie
    },
    bluejay(d, t) { for (let i = 0, n = 2 + Math.floor(rnd(0, 2)); i < n; i++) note(d, t + i * 0.4, [[0, 1650], [0.08, 1500], [0.3, 1150]], { type: 'sawtooth', v: 0.95, attack: 0.02 }); },
    goldfinch(d, t) { for (let i = 0; i < 4; i++) note(d, t + i * 0.11, [[0, 2900], [0.06, 3700]], { v: i === 1 ? 0.7 : 1 }); },
    songsparrow(d, t) {
      for (let i = 0; i < 3; i++) note(d, t + i * 0.16, [[0, 2700], [0.09, 2650]]);
      note(d, t + 0.52, [[0, 4600], [0.35, 4300]], { type: 'triangle', am: 65, v: 0.55 });
      for (let i = 0; i < 7; i++) note(d, t + 0.95 + i * 0.065, [[0, 3600 - i * 90], [0.045, 3200 - i * 90]], { v: 0.7 });
    },
    redwing(d, t) {
      note(d, t, [[0, 1400], [0.08, 2300]], { v: 0.7 }); note(d, t + 0.1, [[0, 2700], [0.1, 2500]], { v: 0.8 });
      note(d, t + 0.24, [[0, 3300], [0.8, 3000]], { type: 'triangle', am: 42, vib: [11, 0.04], v: 0.8 });   // the trill: la-reeee
    },
    woodthrush(d, t) {
      const pick = [[1700, 1900], [2300, 2200], [2900, 3100]].sort(() => Math.random() - 0.5);
      pick.forEach(([a, b], i) => note(d, t + i * 0.18, [[0, a], [0.15, b]], { vib: [7, 0.01] }));
      note(d, t + 0.58, [[0, 4400], [0.35, 5600]], { am: 48, v: 0.45 });
      note(d, t + 0.58, [[0, 3300], [0.35, 4000]], { am: 31, v: 0.3 });   // the thrush's second voice, at once
    },
    downy(d, t) {
      if (Math.random() < 0.5) { note(d, t, [[0, 4800], [0.04, 3200]], { v: 0.8 }); return; }   // pik
      for (let i = 0; i < 16; i++) note(d, t + i * 0.062, [[0, 1100], [0.016, 650]], { type: 'triangle', v: 0.9, attack: 0.002 });   // drumming on a dead limb
    },
    junco(d, t) { const f = rnd(4200, 5200); for (let i = 0, n = 14 + Math.floor(rnd(0, 8)); i < n; i++) note(d, t + i * 0.075, [[0, f], [0.05, f * 0.82]], { v: 0.75 }); },
    phoebe(d, t) { note(d, t, [[0, 4100], [0.22, 3700]], { am: 95, v: 1.1 }); note(d, t + 0.32, [[0, 4300], [0.08, 3500], [0.3, 3700]], { am: 130, v: 1 }); },
    dove(d, t) {
      const v = { vib: [5, 0.01], v: 1.3, attack: 0.05 };
      note(d, t, [[0, 520], [0.25, 580]], v); note(d, t + 0.3, [[0, 610], [0.45, 540]], v); note(d, t + 0.8, [[0, 520], [0.35, 480]], v);
      note(d, t + 1.45, [[0, 490], [0.45, 470]], v); note(d, t + 2.05, [[0, 480], [0.45, 460]], v);
    },
    bluebird(d, t) { for (let i = 0, n = 2 + Math.floor(rnd(0, 2)); i < n; i++) { note(d, t + i * 0.5, [[0, 1800], [0.15, 2500]], { v: 0.7, vib: [20, 0.02] }); note(d, t + i * 0.5 + 0.18, [[0, 2900], [0.2, 2200]], { v: 0.7 }); } },
    gull(d, t) { for (let i = 0, n = 3 + Math.floor(rnd(0, 4)); i < n; i++) note(d, t + i * rnd(0.2, 0.28), [[0, 1250], [0.05, 1300], [0.18, 760]], { type: 'sawtooth', v: 0.85, attack: 0.02 }); },
    raven(d, t) { for (let i = 0, n = 1 + Math.floor(rnd(0, 3)); i < n; i++) note(d, t + i * 0.6, [[0, 340], [0.32, 280]], { type: 'sawtooth', am: 26, v: 0.9, attack: 0.03 }); },
    owl(d, t) {
      const h = { vib: [4, 0.008], v: 1.7, attack: 0.04 };
      for (const [at, pts] of [[0, [[0, 380], [0.25, 420]]], [0.32, [[0, 430], [0.18, 420]]], [0.56, [[0, 400], [0.18, 395]]], [0.82, [[0, 440], [0.2, 430], [0.5, 330]]],
        [2, [[0, 380], [0.25, 420]]], [2.32, [[0, 430], [0.18, 420]]], [2.56, [[0, 400], [0.18, 395]]], [2.82, [[0, 440], [0.25, 430], [0.85, 300]]]]) note(d, t + at, pts, h);
    },
    // The islands' own birds (birds.js LOCALS), one on each.
    puffin(d, t) { note(d, t, [[0, 190], [0.5, 260], [1.1, 180]], { type: 'sawtooth', am: 17, v: 0.7, attack: 0.08 }); },
    roadrunner(d, t) { for (let i = 0; i < 6; i++) note(d, t + i * 0.55, [[0, 640 - i * 38], [0.34, 560 - i * 38]], { v: 1.2, attack: 0.05 }); },
    steller(d, t) { for (let i = 0, n = 4 + Math.floor(rnd(0, 4)); i < n; i++) note(d, t + i * 0.13, [[0, 2300], [0.09, 1700]], { type: 'sawtooth', am: 90, v: 0.8 }); },
    hoopoe(d, t) { for (let i = 0; i < 3; i++) note(d, t + i * 0.24, [[0, 540], [0.13, 500]], { v: 1.6, attack: 0.025 }); },
    crane(d, t) { for (let i = 0, n = 2 + Math.floor(rnd(0, 2)); i < n; i++) note(d, t + i * 0.75, [[0, 700], [0.12, 880], [0.6, 780]], { type: 'sawtooth', am: 24, v: 0.8, attack: 0.03 }); },
    heron(d, t) { note(d, t, [[0, 330], [0.12, 390], [0.5, 240]], { type: 'sawtooth', am: 38, v: 1 }); },
    iiwi(d, t) { note(d, t, [[0, 2600], [0.12, 3500]], { v: 0.8 }); note(d, t + 0.2, [[0, 1500], [0.3, 1900]], { type: 'triangle', am: 48, v: 0.8 }); note(d, t + 0.6, [[0, 3800], [0.1, 2500], [0.2, 3300]], { v: 0.7 }); note(d, t + 0.9, [[0, 1300], [0.25, 1150]], { type: 'triangle', am: 60, v: 0.8 }); },
    chough(d, t) { for (let i = 0, n = 1 + Math.floor(rnd(0, 3)); i < n; i++) note(d, t + i * 0.45, [[0, 3300], [0.08, 3700], [0.28, 2600]], { am: 55, v: 0.9 }); },
    mtbluebird(d, t) { for (let i = 0; i < 3; i++) note(d, t + i * 0.42, [[0, 2000], [0.12, 2300], [0.24, 1800]], { v: 0.6, vib: [18, 0.02] }); },
    tanager(d, t) { for (let i = 0, at = t; i < 5; i++) { const lo = rnd(2100, 2500), hi = rnd(2800, 3300); note(d, at, [[0, lo], [0.12, hi], [0.28, lo]], { type: 'triangle', am: 85, v: 0.8 }); at += 0.38; } },
    oriole(d, t) { for (let i = 0, at = t, n = 4 + Math.floor(rnd(0, 3)); i < n; i++) { const f = [1700, 2100, 2500, 1900][Math.floor(rnd(0, 4))], l = rnd(0.12, 0.24); note(d, at, [[0, f], [l, f * rnd(0.85, 1.15)]], { v: 1 }); at += l + rnd(0.05, 0.12); } },
    kingfisher(d, t) { for (let i = 0; i < 24; i++) note(d, t + i * 0.055, [[0, 2900 + 300 * Math.sin(i / 5)], [0.03, 2100]], { type: 'triangle', v: 0.8, attack: 0.004 }); },
    towhee(d, t) { note(d, t, [[0, 2300], [0.16, 2700]]); note(d, t + 0.28, [[0, 1900], [0.16, 1750]]); note(d, t + 0.52, [[0, 3600], [0.65, 3500]], { am: 26, v: 0.8 }); },
    plover(d, t) { note(d, t, [[0, 2500], [0.18, 2650]], { v: 0.9 }); note(d, t + 0.24, [[0, 2300], [0.28, 2050]], { v: 0.9 }); },
    hawk(d, t) { note(d, t, [[0, 2300], [0.12, 2900], [1.5, 1700]], { type: 'sawtooth', am: 70, v: 0.6, attack: 0.05 }); },
    killdeer(d, t) { for (let i = 0; i < 3; i++) { note(d, t + i * 0.55, [[0, 2600], [0.12, 3300]], { v: 0.8 }); note(d, t + i * 0.55 + 0.16, [[0, 3300], [0.25, 2500]], { v: 0.9 }); } },
    pigeon(d, t) { note(d, t, [[0, 300], [0.3, 380]], { am: 21, v: 1.5, attack: 0.05 }); note(d, t + 0.4, [[0, 420], [0.3, 330], [0.7, 300]], { am: 18, v: 1.5, attack: 0.05 }); },
  };
  // More birds (birds.js MORE), written from memory of the real ones as the ones above.
  Object.assign(SONGS, {
    mallard(d, t) { for (let i = 0, n = 3 + Math.floor(rnd(0, 4)); i < n; i++) note(d, t + i * 0.24, [[0, 520 - i * 18], [0.05, 560 - i * 18], [0.17, 400 - i * 14]], { type: 'sawtooth', am: 34, v: 0.95 - i * 0.1, attack: 0.02 }); },
    loon(d, t) { const f = rnd(0.95, 1.05); note(d, t, [[0, 560 * f], [0.45, 600 * f], [0.7, 900 * f], [1.6, 880 * f], [1.9, 640 * f], [2.5, 600 * f]], { v: 1.5, attack: 0.12, vib: [5, 0.006] }); },
    eider(d, t) { note(d, t, [[0, 330], [0.2, 480], [0.75, 340]], { v: 1.4, attack: 0.06, vib: [6, 0.01] }); },
    swallow(d, t) { let at = t; for (let i = 0; i < 9; i++) { const lo = rnd(2600, 3400), hi = rnd(3600, 5200); note(d, at, [[0, lo], [0.05, hi], [0.09, lo]], { v: 0.6 }); at += rnd(0.09, 0.14); } note(d, at, [[0, 3000], [0.3, 2700]], { type: 'triangle', am: 60, v: 0.5 }); },
    osprey(d, t) { for (let i = 0, n = 5 + Math.floor(rnd(0, 4)); i < n; i++) note(d, t + i * 0.2, [[0, 2700], [0.05, 3300 + 60 * i], [0.13, 2600]], { v: 0.75 }); },
    pelican(d, t) { note(d, t, [[0, 210], [0.25, 170]], { type: 'sawtooth', am: 30, v: 0.6, attack: 0.04 }); },
    goldeneagle(d, t) { for (let i = 0; i < 3; i++) note(d, t + i * 0.38, [[0, 1500], [0.06, 2000], [0.2, 1500]], { type: 'triangle', v: 0.7 }); },
    frigatebird(d, t) { for (let i = 0; i < 9; i++) note(d, t + i * 0.07, [[0, 620], [0.03, 480]], { type: 'triangle', v: 0.7, attack: 0.004 }); },
    tropicbird(d, t) { for (let i = 0, n = 3 + Math.floor(rnd(0, 3)); i < n; i++) note(d, t + i * 0.17, [[0, 2500], [0.09, 1900]], { type: 'sawtooth', am: 80, v: 0.6 }); },
    whippoorwill(d, t) { for (let i = 0, n = 4 + Math.floor(rnd(0, 4)); i < n; i++) { const at = t + i * 1.05; note(d, at, [[0, 1500], [0.14, 1250]], { v: 0.9 }); note(d, at + 0.22, [[0, 1350], [0.12, 1600]], { v: 0.7 }); note(d, at + 0.4, [[0, 1600], [0.12, 2300], [0.3, 1900]], { v: 1.1 }); } },
    nightingale(d, t) {
      for (let i = 0; i < 5; i++) note(d, t + i * 0.42, [[0, 1900], [0.3, 1960 + i * 30]], { v: 0.35 + i * 0.16, attack: 0.06 });   // the slow ones, louder and louder
      for (let i = 0; i < 12; i++) note(d, t + 2.2 + i * 0.075, [[0, 3200], [0.05, 1800]], { v: 0.8 });
      for (let i = 0; i < 4; i++) note(d, t + 3.3 + i * 0.19, [[0, rnd(2200, 2800)], [0.08, rnd(3400, 4600)], [0.15, rnd(2000, 2600)]], { v: 0.8 });
    },
    hornedowl(d, t) { for (const [at, l] of [[0, 0.32], [0.5, 0.12], [0.7, 0.12], [1.15, 0.38], [1.85, 0.4]]) note(d, t + at, [[0, 300], [l * 0.4, 318], [l, 290]], { v: 1.8, attack: 0.04, vib: [4, 0.008] }); },
    turkey(d, t) { for (let i = 0; i < 11; i++) note(d, t + i * 0.085, [[0, 900 - i * 30], [0.03, 1200 - i * 45], [0.075, 700 - i * 25]], { type: 'sawtooth', v: 0.75 - i * 0.03, attack: 0.006 }); },
    quail(d, t) { for (let i = 0; i < 2; i++) { const at = t + i * 0.95; note(d, at, [[0, 1000], [0.13, 1150]], { type: 'triangle', v: 0.8 }); note(d, at + 0.18, [[0, 1300], [0.1, 1900], [0.27, 1500]], { type: 'triangle', v: 1.1 }); note(d, at + 0.5, [[0, 1150], [0.18, 850]], { type: 'triangle', v: 0.8 }); } },
    hummingbird(d, t) { note(d, t, [[0, 105], [0.7, 118]], { type: 'triangle', v: 1.1, attack: 0.1 }); for (let i = 0; i < 4; i++) note(d, t + 0.2 + i * 0.1, [[0, 6800], [0.03, 5600]], { v: 0.4 }); },
    waxwing(d, t) { for (let i = 0, n = 2 + Math.floor(rnd(0, 2)); i < n; i++) note(d, t + i * 0.7, [[0, 7100], [0.5, 6700]], { am: 38, v: 0.35, attack: 0.08 }); },
    snowbunting(d, t) { note(d, t, [[0, 3600], [0.22, 2500]], { v: 0.8 }); for (let i = 0; i < 7; i++) note(d, t + 0.4 + i * 0.05, [[0, 3300], [0.03, 2500]], { v: 0.6 }); },
    sanderling(d, t) { for (let i = 0, n = 1 + Math.floor(rnd(0, 3)); i < n; i++) note(d, t + i * 0.28, [[0, 3000], [0.05, 3500], [0.1, 2900]], { v: 0.6 }); },
    curlew(d, t) {
      for (let i = 0; i < 2; i++) note(d, t + i * 0.7, [[0, 1100], [0.3, 1250], [0.5, 2000]], { v: 1.1, attack: 0.05 });
      for (let i = 0; i < 14; i++) note(d, t + 1.5 + i * 0.1, [[0, 1500 + 30 * i], [0.05, 2000 + 30 * i], [0.09, 1500 + 30 * i]], { v: 0.9 * Math.min(1, (15 - i) / 6) });
    },
    redbreast(d, t) { let at = t; for (let i = 0; i < 7; i++) { const l = rnd(0.07, 0.3), f = rnd(2800, 6200); note(d, at, [[0, f], [l * 0.5, f * rnd(0.75, 1.2)], [l, f * rnd(0.7, 1.05)]], { v: 0.5, vib: [30, 0.02] }); at += l + rnd(0.02, 0.1); } },
    nene(d, t) { note(d, t, [[0, 330], [0.12, 420], [0.3, 310]], { type: 'sawtooth', am: 28, v: 0.8, attack: 0.03 }); note(d, t + 0.42, [[0, 320], [0.12, 390], [0.38, 270]], { type: 'sawtooth', am: 28, v: 0.7, attack: 0.03 }); },
  });
  // After dark every bird about is one that calls at night (birds.js `night`), so they take turns: seconds from one hoot to the next, whichever it is.
  const NIGHT = new Set(['owl', 'hornedowl', 'whippoorwill', 'nightingale']);
  const HOOTS = [40, 90];
  let hootNext = 0;
  // A song from a bird you can see: pan -1 left to 1 right, dist in metres. False if it is a night bird keeping quiet.
  function song(id, pan, dist, near = 1) {
    if (!ctx || !SONGS[id]) return;
    const vol = 0.035 * Math.min(1.2, 10 / (dist + 5)) * near;
    if (vol < 0.0015) return;
    if (NIGHT.has(id)) {
      if (ctx.currentTime < hootNext) return false;
      hootNext = ctx.currentTime + rnd(...HOOTS);
    }
    SONGS[id](voice(pan, dist, vol), ctx.currentTime + 0.03 + dist / 343);
  }
  // Somewhere off in the trees, out of sight: one of the kinds about here (env.birds, from birds.js).
  function bird(t, near) {
    const list = env.birds?.length ? env.birds : [['chickadee', 1]];
    let r = Math.random() * list.reduce((n, [, w]) => n + w, 0), id = list[0][0];
    for (const [k, w] of list) if ((r -= w) <= 0) { id = k; break; }
    song(id, rnd(-0.9, 0.9), rnd(60, 140), near * 1.6);
  }

  const api = {
    desk: () => ctx && !asleep() && { ctx, out, world, verb, hiss },   // for what makes its own sounds in a file of its own (cozySound.js)
    start() {
      if (ctx || ended) return;
      ctx = context();                                   // the page's one (soundwake.js), never one of its own
      master = ctx.createGain(); master.gain.value = loudness(volume) * hushTo;
      const comp = ctx.createDynamicsCompressor();          // glue: lifts nothing, catches the peaks
      comp.threshold.value = -16; comp.knee.value = 8; comp.ratio.value = 3.5; comp.attack.value = 0.004; comp.release.value = 0.2;
      const lowCut = ctx.createBiquadFilter(); lowCut.type = 'highpass'; lowCut.frequency.value = 35;
      world = ctx.createGain(); world.gain.value = 0.36; // the birds and the woods. The compressor adds its own make-up gain; this takes it back off
      out = ctx.createGain(); out.gain.value = 0.32;     // the bike and you: quieter, and with the edge off, to sit under music
      const mellow = ctx.createBiquadFilter(); mellow.type = 'highshelf'; mellow.frequency.value = 2000; mellow.gain.value = -9;
      probe = ctx.createAnalyser();
      out.connect(mellow).connect(lowCut); world.connect(lowCut);
      lowCut.connect(comp).connect(master).connect(probe).connect(speakers());
      verb = ctx.createConvolver(); verb.buffer = impulse(1.1);
      const verbOut = ctx.createGain(); verbOut.gain.value = 0.5; verb.connect(verbOut).connect(lowCut);
      hiss = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
      const samples = hiss.getChannelData(0);
      for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
      ride = ctx.createGain(); ride.gain.value = 0; ride.connect(out);
      freehub = createFreehub(ctx, ride, verb);
      grit = ctx.createGain(); grit.connect(ride);
      partyBus = ctx.createGain(); partyBus.gain.value = 0; partyBus.connect(out);
      partyEcho = ctx.createGain(); partyEcho.gain.value = 0; partyEcho.connect(verb);
      renderBank();
      tyre = bed(hiss, 'bandpass', 800, 0.8);
      wind = bed(hiss, 'lowpass', 500, 0.5);
      skid = bed(hiss, 'bandpass', 1500, 2.5);
      scrub = bed(hiss, 'bandpass', 3200, 1.2);          // pads rubbing the rim
      squeal = [1, 1.012].map(detune => {                 // two slightly different tones beat against each other
        const osc = ctx.createOscillator();
        osc.type = 'sawtooth';
        osc.detune.value = (detune - 1) * 1731;
        return osc;
      });
      squealGain = ctx.createGain(); squealGain.gain.value = 0;
      for (const osc of squeal) { osc.connect(squealGain); osc.start(); going.push(osc); }
      squealGain.connect(ride);
      // Knobby tyres on tarmac hum: each knob slaps the road, so the hum's pitch is speed / knob spacing.
      hum = ctx.createOscillator(); hum.type = 'sawtooth';
      humTone = ctx.createBiquadFilter(); humTone.type = 'lowpass'; humTone.frequency.value = 900; humTone.Q.value = 1.5;
      humGain = ctx.createGain(); humGain.gain.value = 0;
      hum.connect(humTone).connect(humGain).connect(ride); hum.start(); going.push(hum);
      // Wind buffeting the ears at speed: a low, lumpy rumble under the wind's hiss.
      buffet = bed(hiss, 'lowpass', 140, 0.9);
      // A disc brake's rotor: its holes passing the pads buzz faintly, at holes x wheel turns a second.
      rotor = ctx.createOscillator(); rotor.type = 'sawtooth';
      const rotorTone = ctx.createBiquadFilter(); rotorTone.type = 'bandpass'; rotorTone.frequency.value = 900; rotorTone.Q.value = 0.8;
      rotorGain = ctx.createGain(); rotorGain.gain.value = 0;
      rotor.connect(rotorTone).connect(rotorGain).connect(ride); rotor.start(); going.push(rotor);
      // A bike drilled all over: air across the holes, a breathy note and its fifth.
      flute = [1, 1.5].map(k => { const osc = ctx.createOscillator(), g = ctx.createGain(); g.gain.value = k === 1 ? 1 : 0.35; osc.frequency.value = 900 * k; osc.connect(g); osc.start(); going.push(osc); return { osc, g, k }; });
      fluteGain = ctx.createGain(); fluteGain.gain.value = 0;
      for (const { g } of flute) g.connect(fluteGain);
      fluteGain.connect(ride);
      roller = createRoller(ctx, ride);
      chainRun = createRoller(ctx, ride, [[0.08, 1]]);
      queueKit();
      loadRecordings();
      places = createPlaces(ctx, world); rubs = createPlaces(ctx, out, Infinity); fetchSoon(ctx);
    },

    // Called every frame with the bike, the controls (pedal and brake run from 0 to 1) and the bike's tune.
    update(b, input, tune, dt) {
      if (!ctx) return;
      dt = Math.max(dt, 0.001);
      const now = ctx.currentTime, speed = Math.hypot(b.vx, b.vz), moving = b.grounded ? Math.min(1, speed / 7) : 0;
      const [pitch, loud] = TYRE[b.surface] || TYRE.dirt, [take, rate, bright, vol] = ROLL[b.surface] || ROLL.dirt;
      const hub = tune.hub || { points: 18, pitch: 4200, loud: 1 };
      const turning = wheelGoes(b), coasting = !input.pedal && turning;
      ridden = true; fed(ride.gain, RIDE, now, 0.015);
      const far = reach(now), ahead = now + far, soon = now + SOON;   // grains and clicks are scheduled this far ahead on the audio clock
      if (hullBed) hullBed.gain.gain.setTargetAtTime(0, now, 0.3);    // ashore: no water along a hull
      tyre.filter.frequency.setTargetAtTime(pitch, now, 0.1);
      tyre.gain.gain.setTargetAtTime(roller.takes[take] ? 0 : loud * moving * GROUND, now, 0.05);
      // The tyres: a dull murmur at a walk, opening up and quickening with speed. They bite harder, louder and brighter, leaning
      // into a corner, sliding, braking and pressed into a dip, and go light over a crest.
      const press = Math.max(0.3, Math.min(1.7, b.load ?? 1)), quick = Math.min(1, speed / 10), skidOn = (b.skid || b.scuff) && b.grounded;
      const bite = clamp01(0.5 * Math.min(1, Math.abs(b.lean || 0) / 0.6) + Math.min(1, Math.abs(b.slide || 0) * 2) + 0.4 * Math.max(input.brake || 0, input.front || 0, input.rear || 0)) * Math.min(1, speed / 4);
      const rollVol = b.grounded && speed > 0.2 ? vol * GROUND * (1 - Math.exp(-speed / 4.5)) * (0.65 + 0.35 * press) * (1 + 0.35 * bite) : 0, rough = ROUGH[b.surface] ?? 0.4;
      // No trail is the same for long: every few metres it is a little looser or smoother than the last (patch, -1 to 1). Loudness only: a rush that
      // brightens and dulls is what wind does.
      if (rolled > patchAt) { patchTo = rnd(-1, 1); patchAt = rolled + rnd(1.5, 7); }
      patch += (patchTo - patch) * Math.min(1, speed * dt / 0.8);
      const loose = skidOn && !['road', 'rock', 'ice', 'water'].includes(b.surface);
      // Ground with a recording of its own (recorded.js GROUNDS) rolls on that, slow into fast, for as much of it as there is; the rest stays what it was.
      const snowOn = clamp01(((b.snow || 0) - 0.08) * 4), onto = [], earthy = b.surface === 'dirt' || b.surface === 'grass';
      if (rollVol > 0.001) {
        let left = 1;
        const lay = (name, k) => {
          const g = k * left > 0.02 && ground(ctx, name); if (!g) return;
          roller.takes[`${name}_slow`] = g.slow; roller.takes[`${name}_fast`] = g.fast;
          const v = rollVol / vol * GROUNDS[name] * Math.sqrt(k * left) * (1 + 0.2 * rough * patch), fast = clamp01((speed - 2.7) / 6.2);
          left *= 1 - k;
          for (const [n, f] of [['slow', Math.sqrt(1 - fast)], ['fast', Math.sqrt(fast)]]) onto.push([`${name}_${n}`, `${name}_${n}`, 0.94 + 0.12 * quick, 2600 + 900 * bite, v * f]);
        };
        if (woody && b.surface !== 'water') lay('boardwalk', 1);
        if (b.surface !== 'ice' && b.surface !== 'water') lay(b.kept === 'trail' ? 'snow_packed' : 'snow_fresh', snowOn);
        clear = left;
        if (earthy) { lay('leaves', 0.6 * clamp01(env.litter ?? 0)); lay('pine_needles', 0.6 * clamp01(env.needles ?? 0)); }
        if (OWN[b.surface]) lay(OWN[b.surface], 1);
        bare = left;
      }
      roller.roll([
        ...onto,
        [b.surface, take, rate * (0.8 + 0.35 * quick), bright * (0.4 + 0.45 * quick + 0.15 * bite) , rollVol * Math.sqrt(bare) * (1 + 0.3 * rough * patch)],
        // A locked tyre ploughing loose ground throws up a spray of it.
        ['skid', b.surface === 'gravel' ? 'gravel' : 'dirt', 1, 2600, loose && !skidNow ? 1.1 * GROUND * Math.min(1, 0.3 + speed / 7) : 0],
      ]);

      // Wind: none at all on a still day, however fast you go (Finn, 2026-12-22: "still too much like wind kind of noise"). When it
      // blows, or you ride into it, it whips past the ears, faintly: swells a fraction of a second long, never two alike.
      const air = Math.hypot(b.vx - (b.wind?.[0] || 0), b.vz - (b.wind?.[1] || 0)), blowing = Math.hypot(b.wind?.[0] || 0, b.wind?.[1] || 0);
      const whips = clamp01((Math.max(air - speed, 0.4 * Math.min(blowing, air)) - 1) / 5);
      gust = Math.max(-1, Math.min(1, gust + rnd(-1, 1) * dt * 1.5 - gust * dt * 0.3));
      if (now > whipAt) { whip = Math.random() ** 1.6; whipAt = now + rnd(0.12, 0.55); }
      wind.gain.gain.setTargetAtTime(whips * 0.05 * whip, now, 0.09);
      wind.filter.frequency.setTargetAtTime(300 + air * 25 + gust * 60 + whips * 650 * whip, now, 0.09);
      // Drilled all over (tune.js whistle), it sings from about 18 mph: higher the faster you go, coming and going like somebody whistling as they ride. Never heard by anybody.
      const sing = (tune.whistle ?? 0) * clamp01((air - 8) / 5);
      if (flute) {
        fluteGain.gain.setTargetAtTime(sing * 0.011 * (0.55 + 0.45 * Math.sin(now * 1.7) * Math.sin(now * 0.61)), now, 0.12);
        for (const { osc, k } of flute) osc.frequency.setTargetAtTime(k * (620 + air * 38 + 14 * Math.sin(now * 5.2)), now, 0.1);
      }
      // And buffets the ears: a lumpy low rumble under it.
      buffet.gain.gain.setTargetAtTime(whips * Math.min(0.03, Math.max(0, air - 6) ** 2 / 4000) * (0.6 + 0.4 * Math.abs(gust)) * (0.7 + 0.3 * Math.random()), now, 0.08);

      // Skids: the locked tyre's stick-slip, ploughing loose ground or scrubbing hard ground. It gets rougher and
      // louder with speed. Until soundkit's loops are made the old band of noise stands in.
      const hardSkid = b.surface === 'road' || b.surface === 'rock' || b.surface === 'ice';
      const skidVol = skidOn ? GROUND * Math.min(1, 0.35 + speed / 7) : 0;
      snowed = (b.snow || 0) > 0.3; load = input.pedal > 0.7 && b.pitch > 0.07 ? 1 : 0;
      const skidKind = !skidOn || b.surface === 'ice' || b.surface === 'water' ? null : snowed ? 'skid_snow' : woody && b.surface === 'dirt' ? 'skid_wood' : b.surface === 'road' && (b.wet || 0) > 0.3 ? 'skid_wet_pavement' : SKIDS[b.surface] ?? null;
      if (!skidOn) rubs.load(SKIDS[b.surface] ?? 'skid_dirt');    // here before it is wanted
      if (skidKind && skidNow?.on !== skidKind) {                 // a skid begins, or slides on to other ground. A dirt one is as hard as the speed it began at
        const hard = b.surface === 'road' || b.surface === 'rock' || skidKind === 'skid_wood';
        if (!skidNow && now > skidCool) { near(hard ? 'skid_pavement_start' : b.surface === 'gravel' ? 'skid_gravel_start' : 'skid_dirt_start', 0.5 + 0.5 * Math.min(1, speed / 7)); skidFrom = now; skidSide = 0; }
        skidNow = { on: skidKind, loop: skidKind === 'skid_dirt' ? speed > 7 ? 'skid_dirt_hard' : speed < 3 ? 'skid_dirt_soft' : skidKind : skidKind, hard };
      } else if (!skidKind && skidNow) {                          // and it stops: what it threw up settles
        if (!skidNow.hard && now - skidFrom > 0.2 && now > skidCool && b.grounded && !snowed) near(skidSide > 0.35 ? 'skid_dirt_flick' : skidNow.on === 'skid_gravel' ? 'skid_gravel_end' : 'skid_dirt_end', 0.8);
        skidNow = null; skidCool = now + 0.35;
      }
      if (skidNow) skidSide = Math.max(skidSide, Math.abs(b.slide || 0));
      const skidReal = skidNow && rubs.ask(skidNow.loop, Math.min(1, 0.3 + speed / 8), { rate: 0.85 + 0.3 * Math.min(1, speed / 10), ease: 0.03 });
      if (skidReal) for (const l of [skidLoose, skidHard, skid]) l?.gain.gain.setTargetAtTime(0, now, 0.03);
      else if (skidLoose && skidHard) {
        skidLoose.gain.gain.setTargetAtTime(!hardSkid ? 0.09 * skidVol : 0, now, 0.03);
        skidHard.gain.gain.setTargetAtTime(hardSkid ? (b.surface === 'ice' ? 0.05 : 0.17) * skidVol : 0, now, 0.03);
        for (const l of [skidLoose, skidHard]) l.src.playbackRate.setTargetAtTime(0.75 + 0.45 * Math.min(1, speed / 9), now, 0.1);
        skidHard.filter.frequency.setTargetAtTime(b.surface === 'rock' ? 6000 : 9000, now, 0.1);
        skid.gain.gain.setTargetAtTime(0, now, 0.03);
      } else {
        skid.gain.gain.setTargetAtTime(skidOn ? 0.18 * GROUND : 0, now, 0.03);
        skid.filter.frequency.setTargetAtTime(b.surface === 'road' ? 1700 : 900, now, 0.05);
      }

      // Grit: crunch grains laid over the tyre loop, as many per metre as the surface has stones.
      // A skid sprays far more of them.
      const stones = bare > 0.5 ? GRIT[b.surface] : null, snowy = (b.snow || 0) > (b.kept === 'trail' ? 0.08 : 0.15), rolling = b.grounded && speed > 0.6;
      grit.gain.setTargetAtTime(rolling && (stones || snowy) ? 1 : 0, now, 0.01);
      if (stones && rolling) {
        const [perM, lo, hi, len, gv] = stones, kitted = has('crunch_' + b.surface);
        const per = (kitted ? CRUNCHES[b.surface] : perM) * speed * (b.skid && !skidReal ? 2.5 : 1);
        if (gritNext < now) gritNext = now + rnd(0, 0.02);
        for (; gritNext < ahead; gritNext += rnd(0.3, 1.7) / per) {
          const v = gv * rnd(0.3, 1) * Math.min(1, 0.4 + speed / 8) * (b.skid ? 1.4 : 1);
          if (!kitted || !crunchAt(gritNext, b.surface, v * 0.85, 0.05, grit)) grain(gritNext, lo, hi, len * rnd(0.6, 1.4), v * GROUND, { to: grit });
        }
      }
      if (rolling && speed > 3 && (b.surface === 'gravel' || b.surface === 'dirt') && Math.random() < speed * dt / (b.surface === 'gravel' ? 70 : 400)) near('stone_ping', rnd(0.4, 1), { rate: rnd(0.9, 1.15), pan: rnd(-0.2, 0.2) });   // a small stone flicked up at the down tube
      // Small moments: a pebble squeezed out, a twig in the woods, the tyres pressed into a berm, drifting on gravel and catching again, setting off and stopping on stones.
      const once = (kind, k, o, wait = 0.8) => { if (now > momentAt && near(kind, k, o)) momentAt = now + wait; };
      if (rolling && speed > 2 && !skidOn && clear > 0.5) {
        if (b.surface === 'gravel' && Math.random() < speed * dt / 45) once('pebble_pop', rnd(0.4, 1), { pan: rnd(-0.25, 0.25) });
        if (earthy && !env.open && Math.random() < speed * dt / 220) once('twig_snap', rnd(0.4, 1), { rate: rnd(0.9, 1.1), pan: rnd(-0.25, 0.25) });
      }
      const railing = !!b.railHeld && b.grounded && speed > 4;
      if (railing && !railed && earthy && clear > 0.5) once('berm_load', 0.4 + 0.6 * Math.min(1, speed / 11), {}, 2);
      railed = railing;
      const sideways = b.grounded && !b.skid && speed > 3 ? b.slide || 0 : 0;
      if (sideways > 0.12 && slid <= 0.12 && b.surface === 'gravel') once('drift_gravel', Math.min(1, speed / 8), {}, 2);
      if (sideways < slid && drifted > 0.25) { if (!b.skid && b.grounded && speed > 2 && earthy) once('grip_back', 0.7, {}); drifted = 0; }
      if (sideways > slid) drifted = sideways;
      slid = sideways;
      if (b.surface === 'gravel' && b.grounded && !b.walking) {
        if (crept < 0.3 && speed > 0.5) { once('push_off', 0.7, {}); crept = 1; }
        else if (crept > 1.5 && speed < 0.9 && !skidOn) { once('roll_stop', 0.7, {}); crept = 0.6; }
        else if (speed < 0.15) crept = 0; else if (speed > 2) crept = 2;
      } else crept = 1;
      // Snow lying on the trail (winter, seasons.js) packs under the tyres with a squeaky crunch.
      if (snowy && clear > 0.5 && rolling && has('crunch_snow')) {
        if (snowNext < now) snowNext = now + rnd(0, 0.02);
        for (; snowNext < ahead; snowNext += rnd(0.4, 1.6) / (1.6 * speed * Math.min(1, b.snow))) crunchAt(snowNext, 'snow', 0.03 * rnd(0.4, 1) * Math.min(1, 0.4 + speed / 8) * Math.min(1, b.snow * 1.5), 0.08, grit);
      }
      // Sliding along something (grind.js): a rasp of alloy on wood or stone, or on steel a brighter scrape with a ring in it. It thins out as
      // the slide slows. By numbers only: nobody has heard it yet.
      const on = b.grind;
      if (on && !grindRasp) { grindRasp = bed(hiss, 'bandpass', 900, 0.8); grindRing = bed(hiss, 'bandpass', 2600, 14); }
      if (grindRasp) {
        const steel = on && (on.g.kind === 'rail' || on.g.kind === 'ledge'), k = on ? Math.min(1, speed / 7) * (on.across ? 1.25 : 1) : 0;
        grindRasp.gain.gain.setTargetAtTime(k * (steel ? 0.055 : 0.08), now, 0.025);
        grindRing.gain.gain.setTargetAtTime(steel ? k * 0.16 : 0, now, 0.025);
        if (on) {
          grindRasp.filter.frequency.setTargetAtTime((steel ? 1900 : on.g.kind === 'wall' ? 1300 : 620) + speed * 45, now, 0.05);
          grindRing.filter.frequency.setTargetAtTime(2350 + speed * 60 + drift * 90, now, 0.05);
        }
      }
      // A hop or a launch: the tyres unload with a soft pop as the bike leaves the ground.
      if (wasGrounded && !b.grounded && b.vy > 1.2 && !near('hop_up', 0.6 + 0.4 * Math.min(1, b.vy / 4)) && has('hop')) play(pick('hop'), now, { rate: rnd(0.9, 1.1), vol: 0.06 + 0.04 * Math.min(1, b.vy / 4), wet: 0.08 });
      wasGrounded = b.grounded;

      // Water: splashing grains and the odd bubble while wading; a big splash going in.
      // A puddle splashes like a shallow wade: a splash going in at speed, then the spray.
      const wading = b.surface === 'water' || (b.inPuddle || 0) > 0.08;
      if ((b.surface === 'water' && lastSurface && lastSurface !== 'water' || wading && !wasWading) && speed > 2) {
        const again = now < splashAt; splashAt = now + 0.6;   // out and in again on a lump is the same splash
        if (!again && !near(b.surface === 'water' ? 'stream_cross' : 'puddle_through', 0.4 + 0.6 * Math.min(1, speed / 8))) for (let i = 0; i < 14; i++) grain(now + i * 0.018, 400, 2400, rnd(0.08, 0.25), 0.08 * Math.min(1, speed / 6) * (1 - i / 16), { q: 0.6, wet: 0.2 });
      }
      wasWading = wading;
      if (wading && speed > 0.5) {
        const plough = skidOn && speed > 1.5 ? 2 : 1;    // a locked wheel ploughs the water up: more of it, longer and lower
        if (splashNext < now) splashNext = now;
        for (; splashNext < soon; splashNext += rnd(0.04, 0.12) / Math.min(1.5, 0.3 + speed / 5) / plough) {
          grain(splashNext, 500 - 150 * (plough - 1), 3000, rnd(0.04, 0.12) * plough, 0.035 * plough * Math.min(1, speed / 5), { q: 0.8, wet: 0.15 });
          if (Math.random() < 0.25) prop('plop', 0.03, { at: splashNext - now, rate: rnd(0.8, 1.5), wet: 0.15 });
        }
      } else splashNext = 0;
      lastSurface = b.surface;

      // Knobby tyres hum on tarmac and slickrock; slicks don't.
      const tread = tune.tread || { knob: 0.8 }, hardGround = b.surface === 'road' || b.surface === 'rock';
      drift = Math.max(-1, Math.min(1, drift + rnd(-1, 1) * dt * 6));
      hum.frequency.setTargetAtTime(Math.max(20, speed / 0.022 * (1 + drift * 0.015)), now, 0.08);
      humTone.frequency.setTargetAtTime(500 + speed * 70, now, 0.2);
      humGain.gain.setTargetAtTime(hardGround && b.grounded ? tread.knob * tread.knob * 0.012 * GROUND * Math.min(1, speed / 6) : 0, now, 0.1);

      // Bumps: the chain slaps the chainstay and loose bits rattle. More when coasting, when the chain
      // hangs slack; more on rough ground and at speed; always on a sharp jolt.
      const jolt = b.grounded ? Math.abs(b.vy - lastVy) / dt : 0;
      lastVy = b.vy;
      if (jolt > 50 && speed > 2 && now > slapCool) { slap(now, clamp01((jolt - 30) / 150)); slapCool = now + 0.3; }   // a real lump, not a crease in the ground
      const slaps = b.grounded ? rough * Math.min(1, speed / 7) * (coasting ? 1.6 : 0.5) : 0;
      if (slaps > 0.02) {
        if (slapNext < now) slapNext = now + rnd(0.05, 1) / slaps;
        for (; slapNext < ahead; slapNext += rnd(0.2, 1.8) / slaps) slap(slapNext, rnd(0, 0.5) * rough, ride);
      } else slapNext = 0;

      // Brakes: every brake rubs, more the harder it is pulled. Glazed pads also squeal: the pitch
      // wanders and climbs with speed, and a light pull makes it stutter.
      const hand = tune.brakeless ? 0 : Math.max(input.brake || 0, input.front || 0, input.rear || 0), wetPads = (b.wet || 0) > 0.3;
      if (!pulled && hand > 0.12) { pulled = 1; pullFrom = now; pullTop = speed; if (now > pullCool) near('brake_lever_pull', 0.6 + 0.4 * hand); pullCool = now + 0.25; }
      else if (pulled && hand < 0.06) { pulled = 0; if (now > pullCool) near('brake_lever_release'); pullCool = now + 0.15; }
      if (pulled === 1 && hand > 0.6) { pulled = 2; if (now - pullFrom < 0.2 && speed > 2 && b.grounded && !tune.coaster) near(tune.disc ? 'brake_disc_grab' : 'brake_rim_grab', Math.min(1, speed / 8)); }
      if (pulled && pullTop > 2.5 && speed < 0.4 && b.grounded) { pullTop = 0; near('brake_stop'); }                           // pulled up: the bike settles on its tyres
      const pull = b.grounded && speed > 1 && !(tune.brakeless && !tune.coaster) ? Math.max(input.brake || 0, input.front || 0, input.rear || 0) : 0;
      // A wheel out of true brushes the pads once a turn, brakes on or not.
      rolled += speed * dt;                       // metres rolled; one turn of the wheel is about 2.1 m
      const brush = tune.rub > 0 && speed > 1 ? tune.rub * Math.max(0, Math.sin(rolled / 0.34)) ** 8 : 0;
      // The pads: rim brakes hiss broad and papery, beating with the wheel; discs are thinner and brighter with the
      // rotor's holes buzzing past (about 20 holes; the wheel turns once in 2.1 m). Wet rims grind and hiss more.
      const rub = pull * Math.min(1, speed / 8), wetRim = !tune.disc && (b.wet || 0) > 0.3 ? 1.6 : 1;
      // The recorded ones: light, or pressed hard, or wet. A locked wheel turns against no pads.
      const pads = tune.coaster ? 'brake_coaster' : tune.disc ? 'brake_disc' : 'brake_rim', press2 = tune.coaster || wetPads ? 0 : clamp01((pull - 0.4) / 0.45), held = rub * (skidOn ? 0.35 : 1), at2 = { rate: 0.88 + 0.24 * Math.min(1, speed / 11), ease: 0.03 };
      const soft = tune.coaster || !wetPads ? pads : pads + '_wet';
      if (speed > 1) { rubs.load(soft); if (!tune.coaster) rubs.load(pads + '_hard'); }
      const padReal = pull > 0 && rubs.ask(soft, held * Math.sqrt(1 - press2), at2);
      if (padReal && press2) rubs.ask(pads + '_hard', held * Math.sqrt(press2), at2);
      if (padReal) { for (const l of [padRim, padDisc]) l?.gain.gain.setTargetAtTime(l === padRim ? brush * 0.05 : 0, now, 0.01); scrub.gain.gain.setTargetAtTime(padRim ? 0 : brush * 0.05, now, 0.01); }
      else if (padRim && padDisc) {
        padRim.gain.gain.setTargetAtTime(tune.disc ? brush * 0.05 : rub * 0.06 * wetRim + brush * 0.05, now, 0.01);
        padDisc.gain.gain.setTargetAtTime(tune.disc ? rub * 0.045 : 0, now, 0.01);
        padRim.src.playbackRate.setTargetAtTime(0.8 + 0.4 * Math.min(1, speed / 10), now, 0.1);
        padDisc.src.playbackRate.setTargetAtTime(0.85 + 0.3 * Math.min(1, speed / 10), now, 0.1);
        scrub.gain.gain.setTargetAtTime(0, now, 0.01);
      } else scrub.gain.gain.setTargetAtTime(rub * 0.06 + brush * 0.05, now, 0.01);
      rotor.frequency.setTargetAtTime(Math.max(20, speed / 2.1 * 20), now, 0.05);
      rotorGain.gain.setTargetAtTime(tune.disc && !padReal ? rub * 0.004 : 0, now, 0.02);
      // Glazed pads squeal: a rim brake's lower, a rotor's a high, wavering howl.
      for (const osc of squeal) osc.frequency.setTargetAtTime((tune.disc ? 2700 + 300 * Math.sin(now * 7) : 1650) + speed * 35 + drift * 120, now, 0.03);
      const stutter = 1 - (1 - pull) * 0.5 * (1 + Math.sin(now * 170));
      if (tune.squeal && !tune.disc && pull > 0.25 && speed > 1.5 && now > squealAt && near('brake_rim_squeal', Math.sqrt(pull), { rate: rnd(0.94, 1.02) + 0.01 * speed, spread: 0 })) squealAt = now + rnd(0.75, 2.2);   // a honk, now and then
      squealGain.gain.setTargetAtTime(tune.squeal && speed > 1.5 && !(squealAt && !tune.disc) ? Math.sqrt(pull) * 0.022 * stutter : 0, now, 0.02);

      // The drivetrain under power: the chain ticks over the teeth, at the rate they meet it; pushing hard it has
      // a sound of its own.
      const crankRate = Math.max(0, (b.crank - lastCrank) / dt);
      lastCrank = b.crank;
      const links = crankRate / (2 * Math.PI) * (tune.rings?.[b.ring] || 38);
      const firm = clamp01((7.2 - crankRate) / 1.4) * (input.pedal || 0);   // turning slowly under a full push: setting off, or up a hill (rad/s: 69 turns a minute down to 55)
      const rustle = b.shifting ? 0 : b.trim || 0;   // a friction lever not quite on its gear: the chain brushes the next cog
      const chainVol = crankRate > 0.5 ? CHAIN.LOUD * (1 + 1.4 * rustle) * Math.min(1, crankRate / 8) * (0.75 + 0.25 * (input.pedal || 0)) : 0;
      chainRun.roll([['easy', 1 - firm], ['firm', firm]].map(([take, k]) =>
        [take, take, Math.max(0.75, Math.min(1.35, links / CHAIN[take])), 3200 + 2200 * rustle, chainVol * Math.sqrt(k)]));

      // Freewheel: clicks whenever the bike rolls without pedalling (freehub.js), each hub its own. Starting to pedal again
      // after a coast catches the pawls with one louder clack.
      if ((tune.lever ?? null) !== leverKind) levers(tune.lever ?? null);
      if (bikeIs !== tune) { if (bikeIs?.clicks !== tune.clicks || bikeIs?.cogset !== tune.cogset) forBike(ctx, tune.clicks, tune.cogset); bikeIs = tune; }
      if (trying && (trying.left -= dt) > 0) freehub.roll(trying.hub, 7 * Math.min(1, trying.left / 1.6), far + 0.02);      // a wheel spun in the hand (spinHub)
      else if (coasting || (b.walking && turning)) freehub.roll(hub, speed, far + 0.02); else freehub.quiet();
      if (coasting) coastFor += dt;
      else { if (input.pedal && coastFor > 0.3 && hub.loud && hub.points && !near('hub_catch', Math.pow(hub.loud, 1.25))) freehub.catch(hub); coastFor = 0; }

      // Walking the bike: footsteps on whatever is underfoot.
      if (b.walking && speed > 0.3) {
        if (stepNext < now) stepNext = now + 0.05;
        for (; stepNext < soon; stepNext += 0.55 * rnd(0.92, 1.08)) {
          const g = GRIT[b.surface] || [0, 300, 1200, 0.05, 0.04];
          if (!scatter(stepNext, b.surface, 6, 0.07)) for (let i = 0; i < 4; i++) grain(stepNext + i * 0.012, g[1] * 0.4, g[2] * 0.6, 0.05, 0.04 * (1 - i / 5), { q: 0.8 });
          blip({ at: stepNext - now, type: 'sine', freq: 120, to: 60, len: 0.05, vol: 0.05 });
        }
      } else stepNext = 0;

    },

    // The world round you, called every frame whatever you are doing (riding, on foot, afloat, up a lift): the ambient loops
    // eased to `mix` (ambience.js: each 0 to 1) and birds singing out of sight. side: which way the water is (-1 left to 1
    // right); rate: how fast the crickets go; speed: your own noise covers it; paused: a menu is open. Each loop is made the
    // first time it is wanted, and stopped once it has been silent a while.
    ambient(dt, { mix, side = 0, rate = 1, speed = 0, paused = false }) {
      if (!ctx && awake()) api.start();         // the browser already lets the page sound: no press to wait for
      if (!ctx) return;
      if (todo.length) todo.shift()();          // one more of soundkit's sounds made, a frame at a time
      if (asleep()) return;
      // Two frames without update(): nobody is riding (a scene has begun, say, in the middle of a skid), whoever took over.
      if (ridden) { ridden = false; idle = 0; } else if (++idle === 2) api.quiet();
      const now = ctx.currentTime; pausedNow = paused;
      hushNow = (1 - 0.6 * Math.min(1, speed / 9)) * (paused ? 0.2 : 1);
      if (now > birdNext) { if (birdNext && !paused && (env.birds?.length ?? 1)) bird(now + rnd(0, 0.5), (1 - 0.7 * env.open) * hushNow); birdNext = now + rnd(2, 9) / (1.4 - 0.7 * env.open); }
      if (now < purrs) places.ask('cat_purr', 1, { ease: 0.6 });
      if (now < ambNext) return;
      ambNext = now + 0.2; places.step(now);
      for (const kind in AMB_VOL) {
        const want = (mix[kind] ?? 0) * (paused ? 0.25 : 1);
        let l = amb[kind];
        if (!l && want > 0.02) { amb[kind] = 'coming'; offThread(['ambientLoop', kind], x => { amb[kind] = around(kind, x); }); }
        if (!l || l === 'coming') continue;
        if (want > 0.004) { l.idle = now; if (!l.srcs) l.start(); }
        else if (l.srcs && now - l.idle > 8) { for (const s of l.srcs) s.stop(); l.srcs = null; }
        l.gain.gain.setTargetAtTime(AMB_VOL[kind] * want, now, paused ? 0.3 : 0.9);
        if (kind === 'lap' || kind === 'brook' || kind === 'surf') l.pans.forEach((p, i) => p.pan.setTargetAtTime(Math.max(-0.9, Math.min(0.9, (i ? 0.35 : -0.35) + 0.55 * side)), now, 0.6));
        if (kind === 'crickets' && l.srcs) for (const s of l.srcs) s.playbackRate.setTargetAtTime(rate, now, 1);
      }
    },
    // A place, or something that goes on, from recorded.js's PLACES: asked every frame it can be heard, k 0 to 1 how much of it there is. It fades
    // out by itself. True once it is there. rate: how fast it is played.
    place(name, k, rate = 1) { return !!ctx && places.ask(name, k, { rate, soft: (places.draws(name) ? hushNow : 1) * (pausedNow ? 0.3 : 1), ease: name === 'reel' ? 0.04 : 0.4 }); },
    // An animal somewhere about (earshot.js): 'cow', 'sheep', 'hen', 'horse_breath', 'horse_whinny'. True if it was heard.
    beast(kind, pan = 0, dist = 10, rate = 1) { return !!ctx && !!made(kind, (0.4 + 0.6 * hushNow) * (pausedNow ? 0.3 : 1), { pan, dist, rate }); },
    // A train going by: started once as it comes near, and then its loudness asked for every frame, 0 to 1, for as long as it is about.
    trainBy(k, start = false) {
      if (!ctx) return false;
      if (start) { const g = made('train_pass', 1, { spread: 0, wet: 0.1 }); if (!g) return false; passing = g; passing.gain.value = 0; }
      if (passing) fed(passing.gain, ONCE.train_pass[1] * k * (0.4 + 0.6 * hushNow) * (pausedNow ? 0.3 : 1), ctx.currentTime, 0.4);
      return !!passing;
    },
    hoofbeat(vol = 1) { return !!ctx && !!made('hoof', vol, { spread: 0.06, wet: 0.03 }); },   // a foot on soft ground (horsesound.js puts the weight under it)
    tower() { if (ctx) made('lift_tower', 1, { wet: 0.05 }); },              // the chair you ride going over a tower's wheels
    groan(pan = 0, dist = 20) { if (ctx) made('ice_groan', 1, { pan, dist, wet: 0.3 }); },   // a frozen lake settling
    cheer(dist = 6) { if (ctx) made('cheer_small', 1, { dist }); },          // a few friends, pleased for you
    door() { return !!ctx && !!made('door'); }, zip() { return !!ctx && !!made('zip'); }, 
    // A kettle on a stove, `secs` before it is lifted off: it comes to the boil and whistles, softly.
    kettle(secs = 4.8) { const g = ctx && made('kettle', 1, { spread: 0, skip: Math.max(0, 4.8 - secs), at: Math.max(0, secs - 4.8) }); if (g) { const t = ctx.currentTime, v = g.gain.value; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + Math.max(0.4, secs - 4.4)); } return !!g; },
    draught() { return !!ctx && !!made('pour_beer'); },                      // a glass filled at the bar's tap
    // Small things by the water and round the paths (pondlife.js, dog.js, activities.js): pan -1 to 1, dist in metres.
    frog(kind, pan, dist) { nearSound('frog_' + kind, pan, dist, kind === 'bull' ? 0.16 : 0.1); },
    dip(pan, dist, size = 0) { nearSound(size > 0.5 ? 'splashBig' : 'plip', pan, dist, size > 0.5 ? 0.5 : 0.1); },
    // A dog: a woof or two, soft; and the tags on its collar.
    woof(pan = 0, dist = 3) {
      if (!ctx) return;
      if (made('dog', 1, { pan, dist })) { if (Math.random() < 0.35) made('dog', 0.85, { pan, dist, at: 0.5 }); return; }
      const v = voice(pan, dist, 0.2 * Math.min(1, 6 / (dist + 3)));
      for (let k = 0, t = ctx.currentTime + 0.01, n = Math.random() < 0.4 ? 2 : 1; k < n; k++, t += 0.26) {
        const f = rnd(230, 265);
        note(v, t, [[0, f], [0.04, f * 1.5], [0.15, f * 0.75]], { type: 'sawtooth', v: 0.28, attack: 0.012 });
        note(v, t, [[0, f * 0.5], [0.05, f * 0.8], [0.16, f * 0.45]], { type: 'triangle', v: 0.7, attack: 0.01 });
        grain(t, 500, 900, 0.1, 0.05 * Math.min(1, 6 / (dist + 3)), { q: 0.8, pan, wet: 0.1 });
      }
    },
    tags(pan = 0, dist = 3) { if (ctx && has('rattle')) play(pick('rattle'), ctx.currentTime, { rate: rnd(1.7, 2.1), vol: 0.02 * Math.min(1, 3 / (dist + 1)), pan, wet: 0.05 }); },

    // Every recording of the bike's fetched, for the tools that render without a clock to wait on (tools/soundride.html).
    ready() { for (const k in ONCE) fetchTakes(ctx, k); return Promise.all([...new Set(Object.values(SKIDS)), 'skid_dirt_soft', 'skid_dirt_hard', 'skid_wood', 'skid_snow', 'skid_wet_pavement', 'brake_coaster', ...['rim', 'disc'].flatMap(k => ['', '_hard', '_wet'].map(q => `brake_${k}${q}`))].map(k => rubs.load(k))); },
    // What is around the bike, refreshed every half second by the game: open, 0 to 1, meadow rather than woods; birds, the kinds singing about here.
    setEnv(e) { Object.assign(env, e); },
    setVolume(v) { volume = v; if (master) master.gain.setTargetAtTime(loudness(v) * hushTo, ctx.currentTime, 0.02); },   // eased: a step is a click
    hush(k) { hushTo = k * k; if (master) master.gain.setTargetAtTime(loudness(volume) * hushTo, ctx.currentTime, 0.02); },   // 1 everything as it is, 0 nothing at all (fairyring.js)
    // A shift asked for while coasting: the lever moves and nothing happens.
    deadClick() { blip({ noise: true, freq: 3200, len: 0.015, vol: 0.08 }); },
    // A bird you can see sings (songbirds.js): its kind (birds.js), which side (-1 left, 1 right), how far (m).
    song(id, pan, dist) { return song(id, pan, dist, 0.45 + 0.55 * hushNow); },
    // Small wings whirring as a bird is flushed: len is the bird's length (m).
    flush(len) {
      if (!ctx) return;
      const t = ctx.currentTime, n = 7 + Math.floor(rnd(0, 4)), rate = len < 0.2 ? 0.045 : 0.07;
      for (let i = 0; i < n; i++) grain(t + i * rate, 500, 1800, 0.035, 0.03 * (1 - i / n) * hushNow, { q: 1, wet: 0.1 });
    },
    // The lever click when the rider asks for a shift: the bike's own shifter (soundkit.js shifter), pulling cable or
    // letting it go. The game's own automatic shifts make no click, only the chain landing. crisp: 1 is a clean shift,
    // 0 is a slow grind, where the chain skates over the teeth a few times before it drops. up: to a harder gear.
    shift(front, crisp, byHand, up = false) {
      if (!ctx) return;
      covered = false;
      const push = front ? up : !up, key = 'lever_' + (push ? 'push' : 'let') + (front ? 'F' : 'R');
      if (byHand && lever(front, push)) ;
      else if (byHand && leverKind && has(key)) play(pick(key), ctx.currentTime, { rate: rnd(0.96, 1.04), vol: (front ? 0.5 : 0.42) * rnd(0.85, 1.05), pan: front ? -0.12 : 0.12, wet: 0.04 });
      else if (byHand && shifts.length) click(front ? 0.78 : 1, front ? 0.5 : 0.4);
      else if (byHand) blip({ freq: front ? 900 : 1700, to: front ? 300 : 750, len: 0.03, vol: 0.12 });
      if (crisp < 0.6) for (let i = 0, t = ctx.currentTime + 0.05, n = 2 + Math.round((0.6 - crisp) * 10); i < n; i++, t += rnd(0.03, 0.06))
        play(pick('cog'), t, { rate: rnd(1.2, 1.6), vol: 0.025 * rnd(0.6, 1), wet: 0.05 });
      if (front && !take(ctx, up ? 'front_climb' : 'front_drop')) for (let i = 0, t = ctx.currentTime + 0.04; i < 6; i++, t += 0.025) grain(t, 2500, 5000, 0.03, 0.012, { q: 3 });   // the chain brushing the cage
    },
    // The chain landing on the new cog or ring, when the shift finishes: riding up the ramps onto a bigger one, dropping
    // onto a smaller one (soundkit.js chainOn), with a bit of chain shiver after it.
    shiftLand(front, up = false) {
      if (!ctx) return;
      if (covered) { covered = false; return; }
      const set = bikeIs?.cogset ?? 'ramped';
      if (!(bikeIs?.hubGears && !front) && (load && !front && near('shift_under_load', 1, { skip: 0.18 })
        || near(front ? up ? 'front_climb' : 'front_drop' : up ? set === 'old' ? 'drop_old' : 'drop_ramped' : `climb_${set}`, 1, { pan: 0.08, skip: front && up ? 0.12 : !front && !up && set === 'wide' ? 0.22 : 0 }))) return;
      const t = ctx.currentTime, key = (front ? 'ring' : 'chain') + ((front ? up : !up) ? 'Up' : 'Down');
      if (has(key)) play(pick(key), t, { rate: rnd(0.95, 1.05), vol: front ? 0.14 : 0.1, pan: 0.08, wet: 0.1 });
      else play(pick(front ? 'ring' : 'cog'), t, { rate: rnd(0.92, 1.08), vol: front ? 0.11 : 0.075, wet: 0.1 });
      for (let i = 0, at = t + 0.02; i < 2; i++, at += rnd(0.02, 0.04)) play(pick('rattle'), at, { rate: rnd(0.7, 1), vol: 0.012, wet: 0 });
    },
    // The lever moved with the chain standing still: the derailleur leans on it and waits. And then the first turn of the pedals, taking it over all at once:
    // back and front are how many clicks were waiting (Finn, 2026-12-27: "when you start pedaling, it shifts into that").
    shiftWait(front, up) {
      if (!ctx) return;
      const push = front ? up : !up;
      if (!lever(front, push)) { this.shift(front, 1, true, up); return; }
      near(`${front ? 'front' : 'rear'}_wait_${push ? 'pull' : 'release'}`, 1, { at: 0.07, pan: 0.05 });
    },
    shiftAfter(back, front) {
      if (!ctx || !back || bikeIs?.hubGears || !near(front ? 'pedal_after_both' : Math.abs(back) > 1 ? 'pedal_after_many' : 'pedal_after_one', 1, { skip: 0.2, spread: 0.02 })) return;
      covered = true;                        // the chain landing is in it
    },
    // The chain coming off on a hard landing, and going back on.
    chainOff(back = false) { if (ctx) near(back ? 'chain_back_on' : 'chain_off'); },
    onWood(yes) { woody = yes; },            // boards under the wheels: a bridge, a skinny
    land(hard = 0.5) {
      if (!ctx) return;
      const real = near(snowed ? 'land_snow' : woody && lastSurface === 'dirt' ? 'land_wood' : lastSurface === 'road' || lastSurface === 'rock' ? 'land_road' : hard < 0.3 ? 'land_soft' : hard < 0.7 ? 'land_mid' : 'land_big', 0.35 + 0.65 * hard, { rate: 1.03 - 0.08 * hard, wet: 0.1 });
      if (real) ;
      else if (has('land')) {     // both tyres thumping down, the fork and headset knocking, the spokes ringing (soundkit.js)
        const l = bank.land, i = Math.min(l.length - 1, Math.round(hard * (l.length - 1) + rnd(-1, 1)));
        play(l[Math.max(0, i)], ctx.currentTime, { rate: rnd(0.92, 1.06) - 0.08 * hard, vol: 0.2 + 0.35 * hard, wet: 0.12 });
      } else {
        blip({ type: 'sine', freq: 110, to: 45, len: 0.16, vol: 0.12 + 0.3 * hard, wet: 0.1 });   // the tyres and the rider's weight
        blip({ noise: true, freq: 900, len: 0.05, vol: 0.04 + 0.1 * hard });
      }
      scatter(ctx.currentTime + 0.01, lastSurface, 4 + Math.round(8 * hard), (0.05 + 0.1 * hard) * (real ? 0.6 : 1));                                 // the ground giving under them
      if (!real || hard > 0.6) slap(ctx.currentTime + 0.03, 0.4 + 0.6 * hard);                                            // and everything loose on the bike
    },
    // Everything that plays continuously fades out: called while a menu is open and the world is paused.
    // The world round you (ambient, above) goes on by itself.
    quiet() {
      if (!ctx) return;
      const beds = [tyre, wind, skid, scrub, buffet, skidLoose, skidHard, padRim, padDisc, grindRasp, grindRing].filter(Boolean).map(l => l.gain);
      for (const g of [...beds, squealGain, humGain, rotorGain, fluteGain]) g.gain.setTargetAtTime(0, ctx.currentTime, 0.08);
      roller.quiet();
      chainRun.quiet();
      freehub.quiet();
      if (hullBed && ctx.currentTime - hullAt > 0.15) hullBed.gain.gain.setTargetAtTime(0, ctx.currentTime, 0.3);   // afloat, hull() keeps it going
      grit.gain.setTargetAtTime(0, ctx.currentTime, 0.02); slapNext = splashNext = stepNext = 0;
    },
    // The rim bottoming on a rock under a soft tyre: a ringing tink over a thud.
    rimStrike() {
      if (!ctx) return;
      if (near('rim_ding')) ;
      else if (has('rimStrike')) { play(pick('rimStrike'), ctx.currentTime, { rate: rnd(0.95, 1.05), vol: 0.3, wet: 0.15 }); slap(ctx.currentTime + 0.01, 0.8); }
      else this.bonk();
    },
    // Coming down on something to grind: the pedal's clack, and a steel rail rings after it.
    grindOn(kind) {
      if (!ctx) return;
      const steel = kind === 'rail' || kind === 'ledge';
      if (kind === 'log' && near('ring_on_log')) return;
      if (has('pedalStrike')) play(pick('pedalStrike'), ctx.currentTime, { rate: steel ? rnd(1.05, 1.2) : rnd(0.7, 0.85), vol: 0.16, wet: 0.1 });
      if (steel) for (const [f, v] of [[640, 0.03], [1730, 0.02], [3380, 0.01]]) blip({ type: 'sine', freq: f * rnd(0.97, 1.03), len: kind === 'rail' ? 0.45 : 0.15, vol: v, wet: 0.2 });
      else if (has('knock')) play(pick('knock'), ctx.currentTime, { rate: kind === 'wall' ? 1.2 : 0.8, vol: 0.2, wet: 0.1 });
    },
    // A pedal clipping the ground in a corner: alloy scraping stone.
    pedalStrike() {
      if (!ctx) return;
      if (near('pedal_tap', 1, { pan: rnd(-0.3, 0.3) })) ;
      else if (has('pedalStrike')) play(pick('pedalStrike'), ctx.currentTime, { rate: rnd(0.9, 1.1), vol: 0.2, pan: rnd(-0.3, 0.3), wet: 0.08 });
      else this.deadClick();
    },
    // A tyre going over a rock or root (physics.js's rockHit, about 0.05 to 0.3): a rubbery thunk, a rattle if it's sharp.
    // `give` is the tyre's (tune.js): fat and soft, it lands lower and duller with less of a rattle.
    rock(k = 0.1, give = 0.33) {
      if (!ctx || !has('knock')) return;
      if (k > 0.15 || !near('root_bump', Math.min(1, 0.25 + 4 * k), { rate: rnd(0.95, 1.1) * (1.12 - 0.36 * give) })) play(pick('knock'), ctx.currentTime, { rate: rnd(0.95, 1.2) * (1.12 - 0.36 * give), vol: Math.min(0.3, 0.05 + 0.8 * k), wet: 0.06 });
      if (k > 0.15) slap(ctx.currentTime + 0.01, Math.min(1, k * 2) * (1.2 - 0.7 * give));
    },
    // A drawbridge (drawbridges.js), heard from as far off as vol says, 0 to 1: one stroke of its bell, its motor and gears turning (about a second
    // of it), and a boat's horn (low: how much lower a big one's is). And the wrench that frees a stuck one.
    bridgeBell(vol) { blip({ type: 'sine', freq: 830, len: 0.7, vol: 0.16 * vol, wet: 0.3 }); blip({ type: 'sine', freq: 2210, len: 0.35, vol: 0.06 * vol, wet: 0.3 }); blip({ noise: true, freq: 3200, len: 0.02, vol: 0.08 * vol }); },
    bridgeMotor(vol) { blip({ type: 'sawtooth', freq: 58, to: 62, len: 1.1, vol: 0.09 * vol }); for (let i = 0; i < 5; i++) blip({ at: i * 0.21, noise: true, freq: 900, len: 0.05, vol: 0.09 * vol, wet: 0.1 }); },
    horn(vol, low = 1) { for (const f of [196, 247]) blip({ type: 'triangle', freq: f / low, to: f / low * 0.98, len: 1.5, vol: 0.2 * vol, wet: 0.4 }); },
    ratchet() { for (let i = 0; i < 4; i++) blip({ at: i * 0.05, noise: true, freq: 2300, len: 0.02, vol: 0.16 }); blip({ type: 'triangle', freq: 310, to: 240, len: 0.09, vol: 0.07 }); },
    pickup() { if (mallet(660, 0.1)) { mallet(880, 0.1, 0.09); mallet(1320, 0.1, 0.18); return; } [660, 880, 1320].forEach((freq, i) => blip({ type: 'sine', at: i * 0.09, freq, len: 0.22, vol: 0.2, wet: 0.2 })); },
    // Picking (foraging.js): a rustle of leaves, then what you came for: a berry's soft pop, a mushroom's squeak and snap, a nut's knock, a leaf's snip.
    forage(kind = 'berry') {
      const v = () => 0.9 + 0.2 * Math.random();
      for (let i = 0; i < 4; i++) blip({ at: i * 0.045 * v(), noise: true, freq: 3600 * v(), len: 0.05, vol: 0.05 + 0.02 * (i % 2) });
      if (/mushroom|truffle/.test(kind)) { blip({ at: 0.16, type: 'sine', freq: 420 * v(), to: 640, len: 0.06, vol: 0.09 }); blip({ at: 0.22, noise: true, freq: 1500, len: 0.03, vol: 0.16 }); }
      else if (/nut|cactus|tropic|apple/.test(kind)) { blip({ at: 0.17, type: 'triangle', freq: 300 * v(), to: 180, len: 0.05, vol: 0.2 }); blip({ at: 0.27, type: 'triangle', freq: 360 * v(), to: 210, len: 0.05, vol: 0.14 }); }
      else if (/tea|herb|green|onion/.test(kind)) for (const at of [0.17, 0.27]) blip({ at, noise: true, freq: 5200, len: 0.02, vol: 0.16 });
      else for (const at of [0.16, 0.23, 0.31]) blip({ at, type: 'sine', freq: 520 * v(), to: 900, len: 0.05, vol: 0.12, wet: 0.1 });
    },
    page() { blip({ noise: true, freq: 2600, len: 0.12, vol: 0.04 }); blip({ at: 0.13, type: 'sine', freq: 988, len: 0.18, vol: 0.05, wet: 0.2 }); },   // a leaf turned in the field guide
    tuneUp() {      // a ratchet, then a clean ping
      if (ctx && near('barrel_adjust')) { near('torque_click', 1, { at: 0.4 }); return void blip({ type: 'sine', at: 1, freq: 1760, len: 0.5, vol: 0.036, wet: 0.2 }); }
      for (let i = 0; i < 7; i++) blip({ at: i * 0.07, noise: true, freq: 3000, len: 0.02, vol: 0.2 });
      blip({ type: 'sine', at: 0.55, freq: 1760, len: 0.5, vol: 0.15, wet: 0.2 });
    },
    // The party at the bar (hangouts.js): a little house beat made here, at 116 a minute: kick on the beat, a clap on two and four,
    // open hats between, a bass line in A minor and a chord stab, lined up over a second ahead so no slow frame
    // breaks the beat, through a volume of its own that follows you meanwhile. vol 0 (out of earshot) to 1.
    party(vol) {
      if (!ctx) return;
      const now = ctx.currentTime, was = partyOn;
      partyOn = vol >= 0.01;
      if (partyOn || was) for (const g of [partyBus, partyEcho]) fed(g.gain, partyOn ? vol : 0, now);
      if (!partyOn) return;
      const spb = 60 / 116 / 4, BASS = [55, 0, 0, 55, 0, 0, 65.4, 0, 0, 73.4, 0, 0, 49, 0, 49, 0];
      if (partyAt < now) partyAt = now + 0.05;
      while (partyAt < now + 1.2) {
        const at = partyAt - now, via = partyBus, k = partyStep % 16, bar = Math.floor(partyStep / 16) % 4;
        if (k % 4 === 0) blip({ at, freq: 150, to: 42, type: 'sine', len: 0.22, vol: 0.5, via });
        if (k === 4 || k === 12) blip({ at, freq: 1400, len: 0.09, vol: 0.12, noise: true, wet: 0.3, via, echo: partyEcho });
        if (k % 4 === 2) blip({ at, freq: 7000, len: 0.05, vol: 0.07, noise: true, via });
        const n = BASS[k] * (bar === 3 && k >= 12 ? 1.335 : 1);
        if (n) blip({ at, freq: n, type: 'triangle', len: 0.2, vol: 0.32, via });
        if (k === 3 || k === 10) for (const f of bar % 2 ? [196, 247, 294] : [220, 262, 330]) blip({ at, freq: f, type: 'square', len: 0.11, vol: 0.025, wet: 0.4, via, echo: partyEcho });
        partyAt += spb; partyStep++;
      }
    },
    // Where the party's music is, as heard now: { beats, period (seconds) }, or null when there is none (the kendama circle keeps to it).
    partyBeat: () => ctx && partyOn ? { beats: (partyStep - (partyAt - ctx.currentTime) / (60 / 116 / 4)) / 4, period: 60 / 116 } : null,
    tone(o) { blip(o); },   // one plain sound, for the story's small things (src/second/): { type, freq, to, at, len, vol, noise, wet }
    // Your own bell, by its part's id: each has its own recording, struck once.
    ring(id, pitch) { if (!(ctx && BELLS[id] && near(BELLS[id], 1, { spread: 0.005, wet: 0.2 }))) this.bell(pitch); },
    // In the workshop: a part fitted, by its slot; the wheels trued; the tyres pumped. Each cuts the one before it short.
    fitted(slot, tape = false) {
      const g = ctx && made(tape ? 'bar_tape' : FITTING[slot] ?? 'allen_turn', 1, { to: out, wet: 0.05 });
      if (!g) return void this.clank();
      fitted?.gain.setTargetAtTime(0, ctx.currentTime, 0.05); fitted = g;
    },
    trued() { this.fitted('rims'); },
    pumpUp() { if (ctx && ctx.currentTime > pumpAt && near('pump_stroke')) pumpAt = ctx.currentTime + 0.6; },
    // Shoes in and out of clip-in pedals; the bike leaned on something, laid down, picked up.
    clip(out2 = false) { if (ctx) near(out2 ? 'clip_out' : 'clip_in'); },
    parked(how) { if (!(ctx && near(how === 'tree' ? 'bike_lean' : how === 'up' ? 'bike_pick_up' : 'bike_lay')) && how === 'down') this.clank(); },
    bell(pitch = 2500) {   // a bicycle bell, struck twice: a ringing fundamental and its bright inharmonic partials (made here, no recording)
      for (const at of [0, 0.22]) {
        blip({ type: 'sine', at, freq: pitch, to: pitch * 0.995, len: 1.1, vol: 0.1, wet: 0.3 });
        blip({ type: 'sine', at, freq: pitch * 2.76, to: pitch * 2.74, len: 0.45, vol: 0.035, wet: 0.3 });
        blip({ type: 'triangle', at, freq: pitch * 5.4, len: 0.05, vol: 0.03 });
      }
    },
    spinHub(hub, s = 2.6) { trying = { hub, left: s }; },      // hear a hub that isn't on your bike (hurry/glen.js): flicked, and left to run down
    ting(freq, vol = 0.1, box = false) {   // one small bell of a row struck by a rider going by, or (box) a tooth of a music box's comb plucked (smallPlay.js; made here, no recording)
      if (vol < 0.002) return;
      blip({ type: 'sine', freq, to: freq * 0.999, len: box ? 1.3 : 1.7, vol, wet: 0.35 });
      blip({ type: 'sine', freq: freq * (box ? 4.02 : 2.76), len: box ? 0.28 : 0.6, vol: vol * (box ? 0.22 : 0.3), wet: 0.3 });
      blip({ type: 'triangle', freq: freq * (box ? 6.3 : 5.4), len: 0.045, vol: vol * 0.25 });
    },
    creak(vol = 0.5) { if (prop('creak', 0.03 * vol, { wet: 0.2 })) return; [0, 0.09, 0.2].forEach((at, i) => blip({ type: 'sawtooth', at, freq: 210 - i * 28, to: 150 - i * 18, len: 0.1, vol: 0.022 * vol, wet: 0.2 })); },   // rope round a bough, a wooden gate
    // Somebody else's bell (bells.js), out of sight: pan -1 to 1, dist in metres. The same two strokes, dulled by the way here and mostly echo.
    farBell(pitch, pan, dist, soft = 1) {
      if (!ctx) return;
      const v = voice(pan, dist, 0.05 * soft * Math.min(1, 22 / (dist + 10)));
      for (const at of [0.01, 0.23]) for (const [k, len, vol] of [[1, 1.3, 1], [2.76, 0.5, 0.3]]) {
        const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + at;
        o.frequency.value = pitch * k; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + len);
        o.connect(g).connect(v); o.start(t); o.stop(t + len + 0.02);
      }
    },
    // A big wooden domino going into the next (dominoStreet.js), h metres tall; and the town hall's bell it all ends at.
    domino(pan, dist, h = 1) {
      if (!ctx) return;
      const v = voice(pan, dist, 0.16 * Math.min(1, 9 / (dist + 5))), t = ctx.currentTime + 0.005, f = rnd(480, 560) / h;
      note(v, t, [[0, f], [0.05 * h, f * 0.8]], { type: 'triangle', v: 0.8, attack: 0.001 });
      note(v, t, [[0, f * 2.7], [0.02, f * 2.5]], { v: 0.35, attack: 0.001 });
    },
    townBell(pan, dist) {
      if (!ctx) return;
      const v = voice(pan, dist, 0.2 * Math.min(1, 60 / (dist + 30))), t = ctx.currentTime + 0.01;
      for (const [k, len, vol] of [[0.5, 5, 0.35], [1, 4, 0.8], [1.19, 2.6, 0.4], [1.5, 2, 0.25], [2, 1.8, 0.45], [2.74, 0.9, 0.2], [4.1, 0.4, 0.12]]) {
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.frequency.value = 330 * k; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + len);
        o.connect(g).connect(v); o.start(t); o.stop(t + len + 0.02);
      }
    },
    vario(climb) { const f = 520 + 90 * Math.min(4, climb); blip({ type: 'sine', freq: f, to: f * 1.06, len: 0.26, vol: 0.04, soft: 0.03, wet: 0.2 }); },   // a flight vario's note, soft, higher the faster the air lifts you
    firework() { blip({ type: 'sine', freq: 150, to: 45, len: 0.35, vol: 0.13, wet: 0.7 }); blip({ type: 'triangle', at: 0.05, freq: 1500 + Math.random() * 900, to: 700, len: 0.4, vol: 0.02, wet: 0.7 }); },   // far off and soft (kendamaMagic.js)
    surge(back = false, much = 1) {                                // the bike's super sprint (bikemagic.js): a rush of air climbing under a rising note; back: two small notes, it is there again
      if (back) return [[0, 990], [0.09, 1320]].forEach(([at, freq]) => blip({ type: 'sine', at, freq, len: 0.16, vol: 0.045, wet: 0.3 }));
      blip({ noise: true, freq: 380, to: 2600, len: 0.9 * much, vol: 0.16 * much }); if (much === 1) blip({ type: 'triangle', freq: 165, to: 660, len: 0.55, vol: 0.07, wet: 0.3 });
    },
    lineUp(n) { [0, 0.07].forEach((at, i) => blip({ type: 'triangle', at, freq: 392 * 2 ** ([0, 2, 4, 7, 9][n - 1] / 12) * (i ? 2 : 1), len: 0.3, vol: 0.06, wet: 0.4 })); },   // another color in the line, each a step higher (flowline.js)
    whistleUp() { [[0, 880, 1320, 0.22], [0.26, 1320, 1760, 0.34]].forEach(([at, freq, to, len]) => blip({ type: 'sine', at, freq, to, len, vol: 0.09, wet: 0.45 })); },   // two notes, up (paraglide.js)
    aura() {   // a legend near (legends.js): a slow shimmer of high, bell-like notes, rising and hanging in the air
      [523, 784, 1047, 1319, 1568, 2093].forEach((f, k) => {
        blip({ type: 'sine', at: k * 0.13, freq: f, to: f * 1.004, len: 1.6, vol: 0.05, wet: 0.5 });
        blip({ type: 'sine', at: k * 0.13 + 0.03, freq: f * 2.005, len: 0.7, vol: 0.012, wet: 0.5 });
      });
    },
    ding() { if (mallet(1760, 0.13)) return; blip({ type: 'sine', freq: 1760, len: 0.16, vol: 0.12, wet: 0.15 }); },   // a stroke of work that landed just right
    // Caps coming in: the cap Finn recorded, dropped and settling (2027-01-01). Two at once are one; till it is here, the two notes it was.
    caps() { const t = ctx?.currentTime ?? 0; if (t - capAt < 0.3 && t >= capAt) return; capAt = t; if (!made('cap_get', 1, { spread: 0.02, wet: 0.1 })) this.coin(); },
    coin() { if (mallet(1320, 0.12)) return void mallet(1980, 0.12, 0.07); blip({ type: 'sine', freq: 1320, to: 1980, len: 0.12, vol: 0.16, wet: 0.15 }); },
    go() { [0, 0.14].forEach(at => blip({ type: 'square', at, freq: 880, len: 0.09, vol: 0.12 })); },
    bonk() {        // riding into something: a thud and the whole bike clanking
      if (ctx && has('knock')) play(pick('knock'), ctx.currentTime, { rate: rnd(0.8, 0.95), vol: 0.4, wet: 0.1 });
      else blip({ type: 'sine', freq: 160, to: 70, len: 0.1, vol: 0.35, wet: 0.1 });
      if (ctx) { slap(ctx.currentTime, 1); play(pick('ring'), ctx.currentTime + 0.01, { rate: 0.7, vol: 0.06, wet: 0.15 }); }
    },
    // Off the bike: a disc leaving the hand, a disc in the chains, a stone hitting a tin can, the
    // slingshot's band, a splash, and a camp stove lighting.
    saw(push) { blip({ noise: true, freq: push ? 2600 : 2000, len: 0.24, vol: 0.09 }); blip({ noise: true, at: 0.05, freq: push ? 4200 : 3600, len: 0.14, vol: 0.04 }); },   // a pruning saw's rasp, a bit brighter on the push
    chop() { blip({ type: 'sine', freq: 150, to: 70, len: 0.1, vol: 0.28 }); blip({ noise: true, hard: true, freq: 900, len: 0.12, vol: 0.12 }); },   // a McLeod into dirt
    axe() { blip({ type: 'triangle', freq: rnd(520, 620), to: 300, len: 0.07, vol: 0.22 }); blip({ type: 'sine', freq: 130, to: 75, len: 0.12, vol: 0.26 }); blip({ noise: true, hard: true, freq: 1400, len: 0.08, vol: 0.1 }); },   // an axe biting into a trunk: a woody tock and the thud
    timber() { for (let i = 0; i < 7; i++) blip({ noise: true, hard: true, at: i * 0.11, freq: rnd(500, 1100), len: 0.18, vol: 0.05 + i * 0.012 }); blip({ type: 'sine', at: 0.95, freq: 90, to: 40, len: 0.5, vol: 0.4 }); blip({ noise: true, hard: true, at: 0.95, freq: 300, len: 0.6, vol: 0.22 }); },   // a tree going over: cracking, then the crash
    stone() { if (prop('stone', 0.24)) return; blip({ type: 'triangle', freq: rnd(700, 900), to: 500, len: 0.06, vol: 0.16 }); blip({ type: 'sine', at: 0.02, freq: 160, to: 90, len: 0.1, vol: 0.2 }); },   // a flat stone set down on another
    warp() { [392, 587, 880, 1175].forEach((f, k) => blip({ type: 'sine', at: k * 0.035, freq: f, to: f * 1.5, len: 0.28, vol: 0.09, wet: 0.35 })); blip({ noise: true, freq: 1800, len: 0.3, vol: 0.05 }); },   // the teleport disc: you are there
    furl() { if (prop('furl', 0.18)) return void prop('snap', 0.08, { at: 0.42 }); blip({ noise: true, freq: 1500, len: 0.16, vol: 0.09 }); blip({ noise: true, at: 0.12, freq: 2400, len: 0.12, vol: 0.06 }); blip({ type: 'triangle', at: 0.3, freq: 620, to: 420, len: 0.05, vol: 0.1 }); },   // the hang glider folded: the cloth rolling up, and the strap
    unfurl() { blip({ noise: true, freq: 900, len: 0.14, vol: 0.12 }); blip({ type: 'sine', at: 0.2, freq: 130, to: 52, len: 0.2, vol: 0.34 }); blip({ noise: true, at: 0.2, freq: 1700, len: 0.09, vol: 0.2 }); blip({ noise: true, at: 0.28, freq: 500, len: 0.4, vol: 0.08 }); },   // and opened: it runs out, and the cloth fills with a thump
    whoosh() { if (prop('whoosh', 0.1)) return; blip({ noise: true, freq: 700, len: 0.25, vol: 0.12 }); },
    // Pocket things (pocketPlay.js): the footbag on a shoe, a boomerang clapped between two hands, cards.
    sackHit(v = 0.5) { blip({ noise: true, freq: rnd(520, 640), len: 0.05, vol: 0.1 + 0.14 * v }); blip({ type: 'sine', freq: 150, to: 95, len: 0.05, vol: 0.1 + 0.12 * v }); },
    skateCut(v = 0.5) { blip({ noise: true, hard: true, freq: 3400, len: 0.16, vol: 0.05 + 0.06 * v }); blip({ noise: true, freq: 1100, len: 0.12, vol: 0.03 + 0.04 * v }); },
    clap() { blip({ noise: true, hard: true, freq: 1500, len: 0.04, vol: 0.16 }); blip({ type: 'triangle', at: 0.005, freq: 430, to: 300, len: 0.06, vol: 0.16 }); },
    rustle() { blip({ noise: true, freq: 1300, len: 0.12, vol: 0.08 }); blip({ noise: true, at: 0.06, freq: 900, len: 0.14, vol: 0.06 }); },
    boomBeat(v = 1) { blip({ noise: true, freq: 520 + 260 * v, len: 0.09, vol: 0.13 * v }); },
    cardFlip() { blip({ noise: true, hard: true, freq: rnd(2600, 3200), len: 0.025, vol: 0.09 }); blip({ noise: true, at: 0.02, freq: 1500, len: 0.03, vol: 0.05 }); },
    cardShuffle() { for (let i = 0; i < 14; i++) blip({ noise: true, hard: true, at: i * 0.028, freq: rnd(2300, 3300), len: 0.02, vol: 0.05 }); },
    skip(hard = 1, stony = false) { blip({ type: 'sine', freq: stony ? 330 : 190, to: stony ? 170 : 90, len: 0.06, vol: 0.2 * hard }); blip({ noise: true, freq: stony ? 1900 : 800, len: 0.05, vol: 0.1 * hard }); },   // a disc bouncing on the ground (hard: 0 to 1), or on rock or tarmac
    chains() { if (prop('chains', 0.11)) return; for (let i = 0; i < 9; i++) blip({ at: i * 0.03 + Math.random() * 0.02, freq: rnd(2600, 4200), to: 1800, len: 0.09, vol: 0.06 }); },
    gong(at = 0) { if (prop('gong', 0.36, { at, wet: 0.2 })) return; blip({ type: 'sine', at, freq: rnd(560, 620), to: 520, len: 0.7, vol: 0.2 }); blip({ type: 'triangle', at, freq: rnd(1500, 1700), to: 1400, len: 0.3, vol: 0.07 }); },   // a stone ringing a steel plate
    clank() { if (prop('clank', 0.2)) return; blip({ type: 'triangle', freq: rnd(1100, 1400), to: 700, len: 0.18, vol: 0.2 }); blip({ noise: true, freq: 2500, len: 0.04, vol: 0.12 }); },
    snap() { if (prop('snap', 0.34)) return; blip({ type: 'sine', freq: 240, to: 90, len: 0.08, vol: 0.25 }); },
    // The shooting club (clubgames.js): a rifle's crack and the roll after it (kick: 1 for a .22, 3 for a .308), its bolt, a shotgun, a
    // bowstring, an arrow into straw, a clay breaking and the trap's arm. at: seconds until it is heard.
    rifle(kick = 1) { blip({ noise: true, hard: true, freq: 2600 - 400 * kick, len: 0.05 + 0.03 * kick, vol: 0.2 + 0.07 * kick }); blip({ type: 'sine', freq: 190 - 25 * kick, to: 50, len: 0.06 + 0.05 * kick, vol: 0.12 + 0.09 * kick }); blip({ noise: true, hard: true, at: 0.05, freq: 500, len: 0.25 + 0.2 * kick, vol: 0.03 + 0.025 * kick, wet: 0.5 }); },
    shotgun() { blip({ noise: true, hard: true, freq: 1300, len: 0.11, vol: 0.36 }); blip({ type: 'sine', freq: 130, to: 42, len: 0.18, vol: 0.34 }); blip({ noise: true, hard: true, at: 0.06, freq: 420, len: 0.55, vol: 0.08, wet: 0.5 }); },
    bolt(at = 0) { blip({ type: 'triangle', at, freq: 1100, to: 800, len: 0.03, vol: 0.12 }); blip({ noise: true, at: at + 0.05, freq: 2600, len: 0.05, vol: 0.06 }); blip({ type: 'triangle', at: at + 0.2, freq: 1500, to: 1100, len: 0.03, vol: 0.14 }); },
    arrow() { if (!ctx || !made('arrow')) this.thunk(); },                    // an arrow home in the straw
    twang() { blip({ type: 'triangle', freq: 210, to: 130, len: 0.16, vol: 0.2 }); blip({ noise: true, freq: 1500, len: 0.07, vol: 0.09 }); },
    thunk() { if (prop('thunk', 0.34)) return; blip({ type: 'sine', freq: 170, to: 80, len: 0.09, vol: 0.3 }); blip({ noise: true, freq: 700, len: 0.06, vol: 0.12 }); },
    clay(at = 0) { for (let i = 0; i < 5; i++) blip({ type: 'triangle', at: at + i * 0.018, freq: rnd(2200, 3600), to: 1500, len: 0.05, vol: 0.07 }); blip({ noise: true, hard: true, at, freq: 3000, len: 0.07, vol: 0.14 }); },
    trap() { blip({ type: 'triangle', freq: 380, to: 210, len: 0.07, vol: 0.18 }); blip({ noise: true, freq: 1200, len: 0.09, vol: 0.09 }); },
    // Paintball (paintgame.js): a marker's puff of air (vol 0 to 1 by how far off, size over 1 for a bigger gun), a ball bursting, one going
    // by your ear, a hit called, feet sliding in the dirt, a hopper shaken and clicked home.
    puff(vol = 1, size = 1) { blip({ noise: true, hard: true, freq: 1500 / size, len: 0.05 + 0.03 * size, vol: 0.17 * vol * size }); blip({ type: 'triangle', freq: rnd(330, 380) / size, to: 120, len: 0.05, vol: 0.15 * vol }); },
    splat(vol = 1) { blip({ noise: true, hard: true, freq: 700, len: 0.07, vol: 0.2 * vol }); blip({ type: 'sine', freq: rnd(420, 560), to: 130, len: 0.06, vol: 0.16 * vol }); },
    whizz() { blip({ noise: true, freq: 3600, len: 0.09, vol: 0.05 }); },
    tagged() { [0, 0.06].forEach((at, i) => blip({ type: 'sine', at, freq: i ? 1760 : 1320, len: 0.12, vol: 0.13, wet: 0.1 })); },
    slip() { blip({ noise: true, freq: 900, len: 0.45, vol: 0.09 }); },
    reload() { for (let i = 0; i < 6; i++) blip({ noise: true, at: 0.1 + i * 0.05 + Math.random() * 0.02, freq: 2600, len: 0.03, vol: 0.06 }); blip({ type: 'triangle', freq: 800, to: 500, len: 0.04, vol: 0.1 }); },
    // BB guns: a spring gun's twang and puff, a CO2 pistol's sharper crack, the lever going over, a pump stroke.
    pop(co2 = false) { blip({ noise: true, hard: true, freq: co2 ? 3200 : 1400, len: co2 ? 0.05 : 0.09, vol: co2 ? 0.3 : 0.24 }); blip({ type: 'triangle', freq: co2 ? 900 : 520, to: 200, len: 0.07, vol: 0.12 }); },
    lever() { blip({ type: 'triangle', freq: 900, to: 600, len: 0.04, vol: 0.14 }); blip({ type: 'triangle', at: 0.22, freq: 1300, to: 1000, len: 0.04, vol: 0.16 }); blip({ noise: true, at: 0.2, freq: 2400, len: 0.03, vol: 0.08 }); },
    pumpStroke() { blip({ noise: true, freq: 500, len: 0.16, vol: 0.1 }); blip({ type: 'triangle', at: 0.15, freq: 700, to: 500, len: 0.03, vol: 0.1 }); },
    clack(pitch = 1, vol = 1) { if (prop('clack', 0.3 * vol, { rate: pitch })) return; blip({ type: 'triangle', freq: rnd(1500, 1900) * pitch, to: 1100 * pitch, len: 0.05, vol: 0.22 * vol }); blip({ type: 'sine', at: 0.01, freq: 700 * pitch, to: 500 * pitch, len: 0.08, vol: 0.12 * vol }); },   // a kendama ball landing in a wooden cup (smaller cups ring higher)
    // A kendama: the ball in a cup ('cup', pitch by which one), on the spike ('spike'), or missed and swinging on its string ('string'). Pitch under 1 is slower too.
    ken(what, pitch = 1, vol = 1) { if (ctx && made('ken_' + what, vol, { rate: 0.55 + 0.45 * pitch, spread: 0.02, wet: 0.04 })) return; if (what === 'spike') this.tock(vol); else this.clack(what === 'string' ? 0.6 : pitch, vol); },
    tock(vol = 1) { if (prop('tock', 0.34 * vol)) return; blip({ type: 'sine', freq: rnd(420, 480), to: 260, len: 0.09, vol: 0.3 * vol }); blip({ noise: true, freq: 3000, len: 0.025, vol: 0.12 * vol }); },   // the tama going onto the spike: a duller wooden knock
    whip() { blip({ noise: true, freq: 1800, len: 0.06, vol: 0.14 }); blip({ type: 'sine', freq: 300, to: 120, len: 0.07, vol: 0.12 }); },   // a kendama string snapping taut
    meow() { if (ctx && made('cat_meow', 1, { spread: 0.08 })) return; if (prop('meow', 0.085, { rate: rnd(0.92, 1.12) })) return; blip({ type: 'triangle', freq: rnd(560, 680), to: 900, len: 0.12, vol: 0.1 }); blip({ type: 'triangle', at: 0.11, freq: 900, to: rnd(420, 500), len: 0.3, vol: 0.09 }); },   // a cat saying hello
    // A chirrup, what cats say to somebody they know; one time in four a second one, higher. loud: 1 beside you; pitch: over 1 a smaller cat.
    chirrup(loud = 1, pitch = 1) {
      const k = pitch * rnd(0.92, 1.1), two = Math.random() < 0.25;
      if (prop('chirrup', 0.08 * loud, { rate: k })) { if (two) prop('chirrup', 0.065 * loud, { rate: k * 1.12, at: 0.42 }); return; }
      for (let i = 0; i < 7; i++) blip({ type: 'triangle', at: i * 0.036, freq: (420 + 9 * i * i) * k, to: (440 + 11 * i * i) * k, len: 0.034, vol: (0.045 + 0.006 * i) * loud });
    },
    purr() { if (ctx) { purrs = ctx.currentTime + 4; if (places.ask('cat_purr', 1)) return; } if (prop('purr', 0.045, { at: 0.45, wet: 0.02 })) return; for (let i = 0; i < 24; i++) blip({ type: 'sawtooth', at: 0.45 + i * 0.045, freq: 70, to: 55, len: 0.035, vol: 0.015 + 0.04 * Math.sin(i / 24 * Math.PI) }); },   // and a purr
    snort() { blip({ noise: true, freq: 650, len: 0.2, vol: 0.13 }); blip({ noise: true, at: 0.28, freq: 520, len: 0.14, vol: 0.08 }); },   // a deer's alarm snort
    honk() { for (let i = 0; i < 5; i++) blip({ type: 'sawtooth', at: i * 0.13 + Math.random() * 0.05, freq: rnd(330, 420), to: 260, len: 0.16, vol: 0.07 }); },   // geese
    // Mini golf: the putter's tick, the ball off a timber rail (louder the harder), off a tyre, and into the cup.
    putt(hard = 0.5) { blip({ type: 'triangle', freq: 1250, to: 800, len: 0.05, vol: 0.1 + 0.15 * hard }); blip({ noise: true, freq: 4000, len: 0.02, vol: 0.08 }); },
    rail(hard = 0.5) { blip({ type: 'sine', freq: rnd(330, 380), to: 190, len: 0.07, vol: Math.min(0.3, 0.06 + 0.1 * hard) }); blip({ noise: true, freq: 1800, len: 0.02, vol: Math.min(0.12, 0.03 + 0.04 * hard) }); },
    boing() { blip({ type: 'sine', freq: 150, to: 290, len: 0.16, vol: 0.22 }); },
    cup() { if (prop('cup', 0.42)) return; [0, 0.07, 0.12].forEach((at, i) => blip({ type: 'triangle', at, freq: rnd(900, 1100) - i * 120, to: 500, len: 0.06, vol: 0.14 })); blip({ type: 'sine', at: 0.16, freq: 140, to: 90, len: 0.14, vol: 0.3 }); },
    splash() { if (ctx && made('splash_big')) return; if (prop('splash', 0.13)) return; blip({ noise: true, freq: 400, len: 0.4, vol: 0.18 }); },
    // Fishing: a lure landing (bigger, louder), a fish rising, a knock on the rod tip, the drag paying out, a turn of the reel.
    // Paddling (boating.js): the blade going in ('catch') or coming out ('lift'), on the side it is paddled (-1 left, 1
    // right), effort 0 to 1. Until soundkit's are made, a soft low splash stands in.
    paddle(part, side = 0, effort = 0.5) {
      if (!ctx) return;
      const t = ctx.currentTime, k = part === 'catch' ? 'paddleCatch' : 'paddleLift', pan = 0.35 * side;
      if (has(k)) play(pick(k), t, { rate: rnd(0.9, 1.1), vol: (part === 'catch' ? 0.1 : 0.045) * (0.6 + 0.4 * effort), pan, wet: 0.1 });
      else grain(t, 250, 700, part === 'catch' ? 0.2 : 0.12, 0.03 * (0.6 + 0.4 * effort), { q: 0.7, pan, wet: 0.1 });
    },
    // Water along the hull while afloat, called every frame there: speed through the water, m/s. Still, a faint lapping.
    hull(speed) {
      if (!ctx || !hullBed) return;
      hullAt = ctx.currentTime;
      const k = Math.min(1, Math.abs(speed) / 2);
      fed(hullBed.gain.gain, 0.012 + 0.05 * k ** 1.3, hullAt, 0.25, 0.7, 0.15);
      hullBed.src.playbackRate.setTargetAtTime(0.8 + 0.35 * k, hullAt, 0.3);
    },
    // The helicopter, called every frame it is about: spin 0 to 1 (its rotor), how far off (m) and which side (-1 to 1). It dies away by itself
    // when no longer called. Slower and lower as the rotor runs down, duller and softer with distance, out of hearing by 600 m.
    rotor(spin, dist = 0, side = 0) {
      if (!ctx) return;
      if (!rotorBed) { if (spin > 0.2) { rotorBed = 'coming'; offThread(['rotorLoop', ctx.sampleRate], x => { rotorBed = bed(toBuffer(x), 'lowpass', 600, 0.5, out); rotorBed.pan = ctx.createStereoPanner(); rotorBed.gain.disconnect(); rotorBed.gain.connect(rotorBed.pan).connect(out); }); } return; }
      if (rotorBed === 'coming') return;
      const t = ctx.currentTime, near = 1 / (1 + (dist / 28) ** 1.35) * Math.max(0, 1 - dist / 600), g = rotorBed.gain.gain;
      g.cancelScheduledValues(t);
      g.setTargetAtTime(0.12 * Math.max(0, spin - 0.12) ** 1.4 * near, t, 0.15); g.setTargetAtTime(0, t + 0.35, 0.25);
      rotorBed.src.playbackRate.setTargetAtTime(0.35 + 0.65 * spin, t, 0.15);
      rotorBed.filter.frequency.setTargetAtTime(180 + 620 * near, t, 0.2);
      rotorBed.pan.pan.setTargetAtTime(0.6 * Math.max(-1, Math.min(1, side)), t, 0.2);
    },
    // The engine of the boat you drive (motoring.js), called every frame of it: rev 0 (ticking over) to 1, load 0 to 1 how hard it is asked. Not called, it dies away by itself.
    engineOn(kind) { if (ctx && !engines[kind]) { engines[kind] = 'coming'; offThread(['engineLoop', ctx.sampleRate, kind], x => { engines[kind] = bed(toBuffer(x), 'lowpass', 500, 0.5, out); }); } blip({ noise: true, freq: 500, len: 0.18, vol: 0.05 }); },
    engine(kind, rev, load) {
      if (!ctx) return; const e = engines[kind]; if (!e) return this.engineOn(kind); if (e === 'coming') return;
      const t = ctx.currentTime, g = e.gain.gain, vol = { skiff: 0.075, jetski: 0.08, airboat: 0.1, lobster: 0.07, plane: 0.075 }[kind];      // a guess, kept under the voices: not yet heard by anybody
      g.cancelScheduledValues(t); g.setTargetAtTime(vol * (0.45 + 0.55 * load) * (0.6 + 0.4 * rev), t, 0.12); g.setTargetAtTime(0, t + 0.35, 0.2);
      e.src.playbackRate.setTargetAtTime(kind === 'lobster' || kind === 'plane' ? 0.55 + 0.75 * rev : 0.5 + 1.05 * rev, t, 0.1);
      e.filter.frequency.setTargetAtTime(260 + (kind === 'jetski' ? 1900 : 1300) * rev * (0.5 + 0.5 * load), t, 0.12);
    },
    engineOff() { for (const e of Object.values(engines)) if (e.gain) { e.gain.gain.cancelScheduledValues(ctx.currentTime); e.gain.gain.setTargetAtTime(0, ctx.currentTime, 0.25); } },
    // The air past a wing you hang from, called every frame of a flight (airsound.js): speed through the air, m/s, and how: { path, bank }, rad.
    air(speed, how) { if (ctx) (wingAir ??= createAir(ctx, out, hiss, going)).step(speed, how); },
    dial() { [[697, 1209], [770, 1336], [852, 1336]].forEach((f, k) => f.forEach(freq => blip({ type: 'sine', at: k * 0.13, freq, len: 0.08, vol: 0.035 }))); for (const at of [0.7, 1.35]) for (const freq of [440, 480]) blip({ type: 'sine', at, freq, len: 0.4, vol: 0.02 }); },   // three keys and two rings, small, as from a phone at your ear
    plop(big = 0.5) { if (prop(big > 0.6 ? 'dunk' : 'plop', 0.05 + big * 0.08, { rate: 1.1 - 0.2 * big, wet: 0.15 })) return; blip({ type: 'sine', freq: rnd(500, 700) - big * 200, to: rnd(1100, 1500), len: 0.05 + big * 0.05, vol: 0.06 + big * 0.1, wet: 0.2 }); blip({ noise: true, freq: 900, len: 0.08 + big * 0.2, vol: 0.04 + big * 0.1 }); },
    tick() { if (prop('tap', 0.12, { rate: 1.2, wet: 0.03 })) return; blip({ type: 'triangle', freq: 1800, to: 1200, len: 0.025, vol: 0.1 }); },
    // Fishing (angling.js; soundkit.js makes them). tackle() has them made as the rod comes out, so the first cast is heard. Distances in metres.
    tackle() { for (const k of ['swish', 'gulp', 'pawl', 'crank', 'fishy', 'plip']) makeNear(k); },
    castLine(k = 1) { nearSound('swish', 0.15, 1, 0.07 * k); },
    lureIn(size, dist) { if (size > 0.3) nearSound('fishy', 0, dist, 0.16 * size); else nearSound('plip', 0, dist, 0.09); },
    fishRise(dist) { nearSound('gulp', 0, dist, 0.13); nearSound('plip', 0, dist, 0.11); },
    gulp(dist) { nearSound('gulp', 0, dist, 0.15); },
    fishOut(dist = 1) { nearSound('fishy', 0, dist, 0.1); },
    fishIn(dist) { nearSound('fishy', 0, dist, 0.17); },
    drag() { nearSound('pawl', 0.15, 1, 0.035); },
    reel() { if (this.place('reel', 1)) return; nearSound('crank', 0.1, 1, 0.022); },
    // On foot (2026-12-19 sound pass): a footstep by what is underfoot, louder running; the kickstand flicked down or up;
    // a can cracked open; a lighter struck. All made here, no recordings.
    footstep(kind = 'dirt', run = false) {
      if (!ctx) return;
      const t = ctx.currentTime, k = run ? 1.4 : 1;
      const heel = (freq, to, vol, len = 0.06) => blip({ type: 'sine', freq, to, len, vol: vol * k });
      if (kind === 'gravel') { if (!scatter(t, kind, 7, 0.08 * k)) for (let i = 0; i < 7; i++) grain(t + i * rnd(0.008, 0.016), 1800, 6000, 0.04, 0.05 * k * (1 - i / 9), { q: 1.6 }); heel(110, 60, 0.04); }
      else if (kind === 'leaves') { for (let i = 0; i < 9; i++) grain(t + i * rnd(0.01, 0.02), 2500, 8000, 0.05, 0.03 * k * (1 - i / 11), { q: 0.6 }); heel(100, 55, 0.035); }
      else if (kind === 'wood') { heel(rnd(170, 200), 110, 0.08, 0.1); blip({ type: 'triangle', freq: rnd(380, 440), to: 300, len: 0.05, vol: 0.07 * k, wet: 0.15 }); grain(t, 2000, 4000, 0.02, 0.02 * k); }
      else if (kind === 'rock' || kind === 'road' || kind === 'ice') { blip({ noise: true, freq: 3500, len: 0.025, vol: 0.06 * k }); heel(140, 80, 0.06, 0.05); }
      else if (kind === 'mud') { grain(t, 250, 700, 0.14, 0.07 * k, { q: 1 }); blip({ type: 'sine', freq: 320, to: 140, len: 0.09, vol: 0.04 * k }); }
      else if (kind === 'water') { for (let i = 0; i < 5; i++) grain(t + i * 0.02, 400, 1600, 0.1, 0.1 * k, { q: 0.7, wet: 0.15 }); }
      else if (kind === 'snow') { for (let i = 0; i < 6; i++) grain(t + i * rnd(0.012, 0.02), 900, 2600, 0.05, 0.045 * k, { q: 2.2 }); heel(90, 50, 0.03); }
      else { const g = GRIT[kind] || GRIT.dirt; if (!scatter(t, kind, 5, 0.06 * k)) for (let i = 0; i < 4; i++) grain(t + i * 0.012, g[1] * 0.4, g[2] * 0.6, 0.05, 0.04 * k * (1 - i / 5), { q: 0.8 }); heel(120, 60, 0.05); }
    },
    kickstand(up = false, double = false) {
      if (ctx && near(up ? 'kick_up' : double ? 'kick_double' : 'kick_down')) return;
      blip({ type: 'triangle', freq: up ? 1700 : 1300, to: up ? 1100 : 800, len: 0.05, vol: 0.14 });
      blip({ noise: true, freq: 3000, len: 0.02, vol: 0.08 });
      blip({ type: 'sine', at: 0.01, freq: up ? 2600 : 2300, to: 2200, len: 0.22, vol: 0.03 });   // the spring ringing
      if (!up) blip({ type: 'sine', at: 0.04, freq: 150, to: 80, len: 0.07, vol: 0.08 });          // the foot meeting the ground
    },
    can() { if (!ctx || !made('can')) this.crack(); },                                           // a can of beer opened; crack() is anything that breaks
    crack() {
      blip({ noise: true, freq: 4200, len: 0.03, vol: 0.26 });                                    // the tab breaking the seal
      blip({ type: 'triangle', freq: 2700, to: 2100, len: 0.03, vol: 0.06 });
      blip({ noise: true, at: 0.02, freq: 2500, len: 0.45, vol: 0.05 });                         // and the fizz
    },
    // A cork out of a sparkling wine: the pop, a hollow ring from the neck, then a long fizz. And a vape's button clicked.
    cork() {
      blip({ type: 'sine', freq: rnd(520, 600), to: 180, len: 0.06, vol: 0.18 });
      blip({ noise: true, freq: 1800, len: 0.04, vol: 0.13 });
      blip({ type: 'sine', at: 0.02, freq: rnd(880, 960), to: 760, len: 0.12, vol: 0.05, wet: 0.2 });
      blip({ noise: true, at: 0.05, freq: 5200, len: 1.4, vol: 0.05 });
    },
    click() { if (prop('tap', 0.035, { wet: 0 })) return; blip({ type: 'square', freq: 2400, len: 0.012, vol: 0.04 }); },
    lighter() {
      blip({ noise: true, freq: 3200, len: 0.06, vol: 0.1 });                                     // the wheel on the flint
      if (ctx) grain(ctx.currentTime + 0.05, 300, 700, 0.3, 0.05, { q: 0.6 });                     // and the flame
    },
    // Thunder (2026-12-20, with the lightning in sky.js), `at` seconds from now (the light's distance over the speed of
    // sound): near 0 (far off, a low grumble) to 1 (close, a tearing crack first). Rolling noise through a low-pass that
    // swells three or four times and dies away over 4 to 8 s. Made here, no recordings.
    thunder(at, near) {
      if (!ctx) return;
      if (made(near > 0.5 ? 'thunder_near' : 'thunder_far', near > 0.5 ? 0.3 + 0.7 * near : 0.4 + 1.2 * near, { at, pan: rnd(-0.4, 0.4), wet: 0.25, spread: 0.08 })) return;
      const t = ctx.currentTime + at, len = 4 + 4 * Math.random() * (1 - 0.4 * near), vol = 0.09 + 0.5 * near;
      if (near > 0.55) for (let i = 0; i < 10; i++) grain(t + i * rnd(0.01, 0.03), 900, 4500, 0.3, (0.12 + 0.2 * near) * (1 - i / 12), { q: 0.4, pan: rnd(-0.4, 0.4), wet: 0.4 });
      const src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), f2 = ctx.createBiquadFilter(), g = ctx.createGain(), p = ctx.createStereoPanner();
      src.buffer = hiss; src.loop = true; src.playbackRate.value = 0.5;
      f.type = f2.type = 'lowpass'; f.frequency.value = 80 + 260 * near; f2.frequency.value = 120 + 300 * near; f.Q.value = 0.9;
      p.pan.value = rnd(-0.5, 0.5);
      g.gain.setValueAtTime(0.0001, t);
      for (let k = 0, at2 = t, n = 3 + Math.round(Math.random()); k < n; k++) {
        const peak = vol * (k ? rnd(0.4, 0.9) : 1) * (1 - k / (n + 1));
        at2 += k ? rnd(0.5, 1.6) : 0.05 + 0.2 * (1 - near);
        g.gain.exponentialRampToValueAtTime(Math.max(0.001, peak), at2);
        g.gain.exponentialRampToValueAtTime(Math.max(0.0008, peak * 0.3), at2 + rnd(0.4, 0.9));
      }
      g.gain.exponentialRampToValueAtTime(0.0001, t + len);
      src.connect(f).connect(f2).connect(g).connect(p).connect(out);
      const s = ctx.createGain(); s.gain.value = 0.5; p.connect(s).connect(verb);
      src.start(t, Math.random() * 1.5); src.stop(t + len + 0.1);
    },
    gust(vol = 1, low = 1) {   // one breath of a winter wind, swelling and dying away over four or five seconds (src/second/storm.js howl)
      if (!ctx) return;
      const t = ctx.currentTime, len = rnd(3.6, 5.4), top = t + len * rnd(0.35, 0.55), src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), p = ctx.createStereoPanner();
      src.buffer = hiss; src.loop = true; f.type = 'bandpass'; f.Q.value = 1.3;
      f.frequency.setValueAtTime(200 / low, t); f.frequency.exponentialRampToValueAtTime(rnd(380, 720) / low, top); f.frequency.exponentialRampToValueAtTime(170 / low, t + len);
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.2 * vol, top); g.gain.linearRampToValueAtTime(0.0001, t + len);
      p.pan.setValueAtTime(rnd(-0.6, 0), t); p.pan.linearRampToValueAtTime(rnd(0, 0.6), t + len);
      src.connect(f).connect(g).connect(p).connect(out); src.start(t, Math.random()); src.stop(t + len + 0.05);
    },
    // Hot water into a cone or an AeroPress, called every 0.3 s of it: one long pour, let go when the calls stop.
    trickle() {
      if (!ctx) return; const now = ctx.currentTime;
      if (!(pouring?.until > now)) { const g = made('pour_coffee', 1, { spread: 0.02 }); pouring = g ? { gain: g.gain, until: now + 3.4 } : null; }
      if (pouring) return void fed(pouring.gain, ONCE.pour_coffee[1], now, 0.05, 0.5, 0.08);
      blip({ noise: true, freq: 1500 + Math.random() * 500, len: 0.42, vol: 0.022 }); blip({ type: 'sine', freq: 420 + Math.random() * 260, to: 700, len: 0.07, vol: 0.012 });
    },
    hiss() { blip({ noise: true, freq: 4200, len: 0.7, vol: 0.02 }); },   // the air going out of an AeroPress
    // roar: how loud its burner is, against the gas one's (fireside.js STOVES); at 0 only the match is heard.
    stove(roar = 1) { if (roar) blip({ noise: true, freq: roar > 1 ? 700 : 1800, len: 1.6 * Math.max(1, roar), vol: 0.05 * roar }); blip({ noise: true, freq: 5000, len: 0.05, vol: 0.15 }); },
    sizzle() { for (let i = 0; i < 5; i++) blip({ noise: true, at: i * 0.05 + Math.random() * 0.04, freq: rnd(3200, 5200), len: 0.12, vol: 0.022 }); },
    squeak() { for (let i = 0; i < 5; i++) blip({ type: 'triangle', at: i * 0.11 + Math.random() * 0.03, freq: rnd(2900, 3500), to: rnd(4100, 4800), len: 0.07 + Math.random() * 0.05, vol: 0.03 }); },   // a bird squeaker: wood twisted on pewter
    scratch() { for (let i = 0; i < 6; i++) blip({ noise: true, at: 0.2 + i * 0.13 + Math.random() * 0.04, freq: rnd(3800, 5200), len: 0.09, vol: 0.012 }); },   // a pencil
    shave() { blip({ noise: true, freq: rnd(1500, 2100), to: 2900, len: 0.24, vol: 0.055 }); },          // a knife drawn along green wood
    // A harmonica's reed, held as long as you blow: two reeds a hair apart, their edge taken off, and a little shake. Returns how to let it go.
    reed(hz, { vol = 1, pan = 0, dist = 0 } = {}) {
      if (!ctx) return () => {};
      const t = ctx.currentTime, d = voice(pan, dist, 0.055 * vol * Math.min(1, 8 / (dist + 8))), f = ctx.createBiquadFilter(), g = ctx.createGain(), shake = ctx.createOscillator(), sg = ctx.createGain(), os = [];
      f.type = 'lowpass'; f.frequency.value = Math.min(5200, hz * 5); f.Q.value = 0.6;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(1, t + 0.06);
      shake.frequency.value = 5.2; sg.gain.setValueAtTime(0, t); sg.gain.linearRampToValueAtTime(0.16, t + 0.7); shake.connect(sg).connect(g.gain); shake.start(t);
      for (const [k, type, v] of [[1, 'sawtooth', 0.34], [1.004, 'square', 0.2], [2, 'sine', 0.12]]) { const o = ctx.createOscillator(), og = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(hz * k * 0.985, t); o.frequency.linearRampToValueAtTime(hz * k, t + 0.08); og.gain.value = v; o.connect(og).connect(f); o.start(t); os.push(o); }
      f.connect(g).connect(d);
      let on = true;
      return () => { if (!on) return; on = false; const e = Math.max(ctx.currentTime, t + 0.09); g.gain.cancelScheduledValues(e); g.gain.setTargetAtTime(0, e, 0.045); sg.gain.setTargetAtTime(0, e, 0.03); for (const o of [...os, shake]) o.stop(e + 0.4); };
    },
    // Nylon strings, one after another: a ukulele strummed (list of Hz, `gap` seconds between strings), or one note picked.
    strings(list, { vol = 1, gap = 0.028, at = 0, pan = 0, dist = 0 } = {}) {
      if (!ctx) return;
      const d = voice(pan, dist, 0.075 * vol * Math.min(1, 8 / (dist + 8)));
      list.forEach((hz, i) => {
        const t = ctx.currentTime + 0.01 + at + i * gap * rnd(0.85, 1.15);
        for (const [k, type, v, len] of [[1, 'triangle', 0.9, 1.5], [2, 'sine', 0.32, 0.8], [3.01, 'sine', 0.13, 0.4]]) {
          const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.value = hz * k;
          g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * rnd(0.85, 1), t + 0.004); g.gain.exponentialRampToValueAtTime(0.001, t + len);
          o.connect(g).connect(d); o.start(t); o.stop(t + len + 0.02);
        }
      });
    },
    // Somebody humming along: hz, for `len` seconds.
    hum(hz, len = 1.1, { vol = 1, at = 0, pan = 0, dist = 0 } = {}) {
      if (!ctx) return;
      const d = voice(pan, dist, 0.06 * vol * Math.min(1, 8 / (dist + 8))), t = ctx.currentTime + at;
      note(d, t, [[0, hz * 0.97], [0.12, hz], [len, hz * 0.995]], { type: 'triangle', vib: [5, 0.006], v: 0.7, attack: 0.12 }); note(d, t, [[0, hz * 2], [len, hz * 2]], { v: 0.12, attack: 0.2 });
    },

    // How loud the output is right now (0 is silence), for checking that sound is being made.
    // For music in the world (radioset.js, filmlot.js): the context, and where the birds and the woods go in, clear of the bike's softened top.
    line: () => ctx && !asleep() && { ctx, to: world },
    level() {
      if (!ctx) return 0;
      const data = new Float32Array(probe.fftSize);
      probe.getFloatTimeDomainData(data);
      return Math.sqrt(data.reduce((sum, v) => sum + v * v, 0) / data.length);
    },
    running: () => ctx?.state === 'running',
    // Done with for good (a set of the second story, taken down): the context goes on without it.
    end() {
      if (!ctx) return;
      for (const l of Object.values(amb)) if (l.srcs) going.push(...l.srcs);
      const t = ctx.currentTime + 0.15, last = master;      // faded out, not cut off: a cut is a click
      last.gain.cancelScheduledValues(0); last.gain.setTargetAtTime(0, ctx.currentTime, 0.02);
      for (const s of going) s.stop(t);
      setTimeout(() => last.disconnect(), 200); places.end(); rubs.end(); maker?.terminate?.(); todo.length = 0; ctx = null; ended = true;
    },
    recordings: () => ({ shifts: shifts.length, rolls: Object.keys(roller.takes).length, chain: Object.keys(chainRun.takes).length, hub: FAMILIES.filter(k => freehub.takes[k]).length }),
  };
  // While the browser holds the sound back its clock stands still, and every sound asked for would wait and go off at once when it starts: none is made.
  const ALWAYS = ['desk', 'line', 'start', 'ambient', 'quiet', 'setEnv', 'setVolume', 'hush', 'level', 'running', 'recordings', 'end'];
  for (const [name, f] of Object.entries(api)) if (!ALWAYS.includes(name)) api[name] = (...a) => ctx && asleep() ? undefined : f.apply(api, a);
  return api;
}
