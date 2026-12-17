// The game's sound, on the Web Audio API. Shifts and tyre noise are real recordings cut from ride
// footage (sounds/, made by tools/cut_sounds.py), played back a little differently every time;
// brakes, freewheel, wind and the rest are made on the spot. If the recordings are missing the
// game falls back to made-up versions of those too.
// Browsers only allow sound after a key press or click, so nothing happens until start() is called.

// Made-up tyre noise by surface, for when there are no recordings: [pitch of the rumble in Hz, loudness].
const TYRE = { road: [1400, 0.05], gravel: [750, 0.17], dirt: [450, 0.1], grass: [300, 0.07], mud: [220, 0.1], water: [600, 0.15], rock: [1100, 0.08] };
// Which recording plays on each surface: [loop, speed it is played at, brightness in Hz, loudness].
// Pavement has no recording (the one tried was all wind), so it uses the made-up noise.
const ROLL = {
  gravel: ['roll_trail_2', 1.15, 9000, 1], dirt: ['roll_trail_1', 1, 7000, 0.85],
  grass: ['roll_trail_1', 0.82, 2500, 0.6], mud: ['roll_trail_2', 0.65, 1200, 0.8], water: ['roll_trail_2', 0.6, 900, 0.9],
};
const rnd = (lo, hi) => lo + Math.random() * (hi - lo);

export function createSound() {
  let ctx, out, probe, hiss, tyre, wind, skid, scrub, squeal, squealGain, buzz, buzzTone, buzzGain, ticks = 0, lastShift = -1, drift = 0, rolled = 0;
  const shifts = [], loops = {};      // decoded shift recordings; rolling loops by name: { src, filter, gain }
  let volume = 0.6;

  // A looping sound through a filter, with its own volume: the bed for tyres, wind, skids and brakes.
  function bed(buffer, type, freq, q) {
    const src = ctx.createBufferSource(), filter = ctx.createBiquadFilter(), gain = ctx.createGain();
    src.buffer = buffer; src.loop = true;
    filter.type = type; filter.frequency.value = freq; filter.Q.value = q;
    gain.gain.value = 0;
    src.connect(filter).connect(gain).connect(out);
    src.start(0, Math.random() * buffer.duration);
    return { src, filter, gain };
  }

  // A short burst that fades out: a tone sliding from freq to `to`, or noise above freq.
  function blip({ at = 0, freq, to, type = 'square', len = 0.04, vol = 0.2, noise = false }) {
    if (!ctx) return;
    const t = ctx.currentTime + at, gain = ctx.createGain();
    gain.gain.setValueAtTime(vol, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + len);
    gain.connect(out);
    if (noise) {
      const src = ctx.createBufferSource(), filter = ctx.createBiquadFilter();
      src.buffer = hiss; filter.type = 'highpass'; filter.frequency.value = freq;
      src.connect(filter).connect(gain);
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

  async function loadRecordings() {
    try {
      const names = await (await fetch('sounds/manifest.json')).json();
      const get = async name => ctx.decodeAudioData(await (await fetch(`sounds/${name}.wav`)).arrayBuffer());
      for (const name of names.shift || []) shifts.push(await get(name));
      for (const name of names.roll || []) loops[name] = bed(await get(name), 'lowpass', 6000, 0.5);
    } catch (e) { console.warn('No sound recordings, using made-up sounds:', e.message); }
  }

  return {
    start() {
      if (ctx) return;
      ctx = new AudioContext();
      out = ctx.createGain(); out.gain.value = volume;
      probe = ctx.createAnalyser();
      out.connect(probe).connect(ctx.destination);
      hiss = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
      const samples = hiss.getChannelData(0);
      for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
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
      for (const osc of squeal) { osc.connect(squealGain); osc.start(); }
      squealGain.connect(out);
      buzz = ctx.createOscillator(); buzz.type = 'sawtooth';      // a fine-toothed hub at speed: the clicks run together
      buzzTone = ctx.createBiquadFilter(); buzzTone.type = 'highpass';
      buzzGain = ctx.createGain(); buzzGain.gain.value = 0;
      buzz.connect(buzzTone).connect(buzzGain).connect(out);
      buzz.start();
      loadRecordings();
    },

    // Called every frame with the bike, the controls (pedal and brake run from 0 to 1) and the bike's tune.
    update(b, input, tune, dt) {
      if (!ctx) return;
      const now = ctx.currentTime, speed = Math.hypot(b.vx, b.vz), moving = b.grounded ? Math.min(1, speed / 7) : 0;
      const [pitch, loud] = TYRE[b.surface], [use, rate, bright, vol] = ROLL[b.surface] || [];
      const hub = tune.hub || { points: 18, pitch: 4200, loud: 1 }, coasting = !input.pedal && speed > 1;
      tyre.filter.frequency.setTargetAtTime(pitch, now, 0.1);
      tyre.gain.gain.setTargetAtTime(loops[use] ? 0 : loud * moving, now, 0.05);
      for (const name in loops) {             // the surface's own loop fades up, the others fade away
        const on = name === use, l = loops[name];
        l.gain.gain.setTargetAtTime(on ? vol * moving * 0.8 : name === 'roll_coast' && coasting ? 0.15 * moving * Math.min(1, hub.loud + 0.3) : 0, now, 0.12);
        if (on) { l.src.playbackRate.setTargetAtTime(rate * (0.75 + 0.5 * Math.min(1, speed / 12)), now, 0.2); l.filter.frequency.setTargetAtTime(bright, now, 0.2); }
        else if (name === 'roll_coast') l.src.playbackRate.setTargetAtTime(0.6 + 0.6 * Math.min(1, speed / 12), now, 0.2);
      }
      wind.gain.gain.setTargetAtTime(Math.min(0.07, speed * speed / 2600), now, 0.2);
      skid.gain.gain.setTargetAtTime(b.skid ? 0.18 : 0, now, 0.03);
      skid.filter.frequency.setTargetAtTime(b.surface === 'road' ? 1700 : 900, now, 0.05);

      // Brakes: every brake rubs, more the harder it is pulled. Glazed pads also squeal: the pitch
      // wanders and climbs with speed, and a light pull makes it stutter.
      const pull = b.grounded && speed > 1 ? Math.max(input.brake || 0, input.front || 0, input.rear || 0) : 0;
      // A wheel out of true brushes the pads once a turn, brakes on or not.
      rolled += speed * dt;                       // metres rolled; one turn of the wheel is about 2.1 m
      const brush = tune.rub > 0 && speed > 1 ? tune.rub * Math.max(0, Math.sin(rolled / 0.34)) ** 8 : 0;
      scrub.gain.gain.setTargetAtTime(pull * Math.min(1, speed / 8) * 0.06 + brush * 0.05, now, 0.01);
      drift = Math.max(-1, Math.min(1, drift + rnd(-1, 1) * dt * 6));
      for (const osc of squeal) osc.frequency.setTargetAtTime(1650 + speed * 35 + drift * 120, now, 0.03);
      const stutter = 1 - (1 - pull) * 0.5 * (1 + Math.sin(now * 170));
      squealGain.gain.setTargetAtTime(tune.squeal && speed > 1.5 ? Math.sqrt(pull) * 0.022 * stutter : 0, now, 0.02);

      // Freewheel: clicks whenever the bike rolls without pedalling, never quite even. Each hub has
      // its own number of clicks per turn, brightness and loudness; a fine-toothed hub at speed
      // blurs into a buzz, and a clutch hub is silent.
      const clicks = coasting ? speed / 2.1 * hub.points : 0;        // per second: the wheel is 2.1 m round
      if (clicks && hub.loud) {
        ticks += Math.min(45, clicks) * dt;
        for (; ticks >= 1; ticks--) blip({ noise: true, freq: hub.pitch * rnd(0.88, 1.14), len: 0.012, vol: rnd(0.022, 0.04) * hub.loud * (clicks > 45 ? 0.5 : 1) });
      }
      buzz.frequency.setTargetAtTime(Math.max(30, clicks), now, 0.05);
      buzzTone.frequency.setTargetAtTime(Math.max(500, hub.pitch * 0.5), now, 0.1);
      buzzGain.gain.setTargetAtTime(hub.loud * 0.014 * Math.max(0, Math.min(1, (clicks - 35) / 40)), now, 0.05);
    },

    setVolume(v) { volume = v; if (out) out.gain.value = v; },
    // A shift asked for while coasting: the lever moves and nothing happens.
    deadClick() { blip({ noise: true, freq: 3200, len: 0.015, vol: 0.08 }); },
    // The lever click when the rider asks for a shift. The game's own automatic shifts make no
    // click, only the chain landing. crisp: 1 is a clean shift, 0 is a slow grind.
    shift(front, crisp, byHand) {
      if (!ctx) return;
      if (byHand && shifts.length) click(front ? 0.78 : 1, front ? 0.5 : 0.4);
      else if (byHand) blip({ freq: front ? 900 : 1700, to: front ? 300 : 750, len: 0.03, vol: 0.12 });
      if (crisp < 0.5) blip({ at: 0.06, noise: true, freq: rnd(900, 1500), len: 0.1 + (1 - crisp) * 0.2, vol: 0.05 });   // a worn chain grinding across
    },
    // The chain landing on the new cog or ring, when the shift finishes: one soft clunk.
    shiftLand(front) { blip({ freq: front ? rnd(420, 560) : rnd(600, 760), to: 240, len: front ? 0.07 : 0.045, vol: front ? 0.09 : 0.06 }); },
    land(hard = 0.5) { blip({ type: 'sine', freq: 110, to: 45, len: 0.16, vol: 0.12 + 0.3 * hard }); blip({ noise: true, freq: 900, len: 0.05, vol: 0.04 + 0.1 * hard }); },
    // Everything that plays continuously fades out: called while a menu is open and the world is paused.
    quiet() {
      if (!ctx) return;
      for (const g of [tyre.gain, wind.gain, skid.gain, scrub.gain, squealGain, buzzGain, ...Object.values(loops).map(l => l.gain)]) g.gain.setTargetAtTime(0, ctx.currentTime, 0.08);
    },
    pickup() { [660, 880, 1320].forEach((freq, i) => blip({ type: 'sine', at: i * 0.09, freq, len: 0.22, vol: 0.2 })); },
    tuneUp() {      // a ratchet, then a clean ping
      for (let i = 0; i < 7; i++) blip({ at: i * 0.07, noise: true, freq: 3000, len: 0.02, vol: 0.2 });
      blip({ type: 'sine', at: 0.55, freq: 1760, len: 0.5, vol: 0.15 });
    },
    coin() { blip({ type: 'sine', freq: 1320, to: 1980, len: 0.12, vol: 0.16 }); },
    go() { [0, 0.14].forEach(at => blip({ type: 'square', at, freq: 880, len: 0.09, vol: 0.12 })); },
    bonk() { blip({ type: 'sine', freq: 160, to: 70, len: 0.1, vol: 0.35 }); },
    // Off the bike: a disc leaving the hand, a disc in the chains, a stone hitting a tin can, the
    // slingshot's band, a splash, and a camp stove lighting.
    whoosh() { blip({ noise: true, freq: 700, len: 0.25, vol: 0.12 }); },
    chains() { for (let i = 0; i < 9; i++) blip({ at: i * 0.03 + Math.random() * 0.02, freq: rnd(2600, 4200), to: 1800, len: 0.09, vol: 0.06 }); },
    clank() { blip({ type: 'triangle', freq: rnd(1100, 1400), to: 700, len: 0.18, vol: 0.2 }); blip({ noise: true, freq: 2500, len: 0.04, vol: 0.12 }); },
    snap() { blip({ type: 'sine', freq: 240, to: 90, len: 0.08, vol: 0.25 }); },
    clack() { blip({ type: 'triangle', freq: rnd(1500, 1900), to: 1100, len: 0.05, vol: 0.22 }); blip({ type: 'sine', at: 0.01, freq: 700, to: 500, len: 0.08, vol: 0.12 }); },   // a kendama ball landing in a wooden cup
    honk() { for (let i = 0; i < 5; i++) blip({ type: 'sawtooth', at: i * 0.13 + Math.random() * 0.05, freq: rnd(330, 420), to: 260, len: 0.16, vol: 0.07 }); },   // geese
    splash() { blip({ noise: true, freq: 400, len: 0.4, vol: 0.18 }); },
    stove() { blip({ noise: true, freq: 1800, len: 1.6, vol: 0.05 }); blip({ noise: true, freq: 5000, len: 0.05, vol: 0.15 }); },

    // How loud the output is right now (0 is silence), for checking that sound is being made.
    level() {
      if (!ctx) return 0;
      const data = new Float32Array(probe.fftSize);
      probe.getFloatTimeDomainData(data);
      return Math.sqrt(data.reduce((sum, v) => sum + v * v, 0) / data.length);
    },
    running: () => ctx?.state === 'running',
    recordings: () => ({ shifts: shifts.length, loops: Object.keys(loops) }),
  };
}
