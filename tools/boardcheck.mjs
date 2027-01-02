// The downhill longboard, ridden without a browser: top speeds by grade, carving, every kind of slide on both sets of wheels, speed wobbles, a foot down,
// pushing, and a computer rider down the whole of Kingpin Pass.   node tools/boardcheck.mjs   prints the numbers (docs/longboard.md quotes them);
// check.mjs runs it once, with the map-less check. What it holds to is how the board is meant to ride, with room to tune inside.
import { fileURLToPath } from 'node:url';
import { makeHill, makeStreet, tightest, START, HALF } from '../src/boardhill.js';
import { newBoard, step, speed, angle, switched, autopilot, hips, trigger, shoulders, WHEELS, FEEL, BOARDS } from '../src/board.js';
import { makeGround, boardAt } from '../src/boardground.js';
import { ready } from '../src/grind.js';
import { newMove, playMove } from '../src/boardmoves.js';
import { PARTS, SLOTS, setupOf, fit, buy, changes } from '../src/boardparts.js';

const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), D = Math.PI / 180, MPH = 2.236936, FT = 3.28084, DT = 1 / 60, NONE = { lean: 0, tuck: 0, slide: 0, brake: 0, push: false };

export function checkBoard(say = () => {}) {
  const bad = [], want = (ok, what) => { if (!ok) bad.push(what); };
  const straight = g => makeHill([[5000, 0, g]]);
  const hill = makeHill();
  say(`Kingpin Pass: ${((hill.finish - START) / 1609.344).toFixed(2)} miles from line to line, ${Math.round(hill.drop * FT)} ft down, a mean of ${(hill.drop / (hill.finish - START) * 100).toFixed(1)}%; its legs come no nearer than ${Math.round(tightest(hill) * FT)} ft`);
  want(tightest(hill) > 20, 'the road runs into itself'); want(hill.finish - START > 1500 && hill.drop > 120, 'the hill is not the hill it was');

  // Top speed by grade, tucked and stood up.
  const top = (g, tuck) => { const h = straight(g), b = newBoard(h, 20, 5); for (let t = 0; t < 150 && !b.fall; t += DT) step(b, { ...NONE, tuck }, DT, h); return b.fall ? NaN : speed(b) * MPH; };
  const tops = [5, 8, 10, 12].map(g => [g, top(g, 1), top(g, 0)]);
  say('Top speed: ' + tops.map(([g, a, c]) => `${g}% ${a.toFixed(0)} mph tucked, ${c.toFixed(0)} stood up`).join('; '));
  want(tops[1][1] > 46 && tops[1][1] < 54, `a tuck on 8% tops out at ${tops[1][1].toFixed(1)} mph, not 46 to 54`);
  want(tops[1][2] < 0.7 * tops[1][1], 'standing up is not much of an air brake');

  // The lean stick asks for a sideways push, a little less of one from the same stick as it gets fast.
  const flat = straight(0);
  const carve = (wheels, v, lean) => { const b = newBoard(flat, 20, v, { wheels }); let g = 0; for (let t = 0; t < 0.8 && !b.fall; t += DT) { step(b, { ...NONE, lean, tuck: 1 }, DT, flat); g = Math.hypot(b.ax, b.az) / 9.81; } return g; };
  for (const w of ['freeride', 'race']) {
    const slow = carve(w, 9.4, 0.8), fast = carve(w, 20, 0.8);      // (slow is 21 mph: under about 18 the stick is a rate of turn, since 2026-12-28)
    say(`${WHEELS[w].name} wheels carve at ${slow.toFixed(2)} g with the stick four fifths over at 21 mph, ${fast.toFixed(2)} g at 45 mph; they hold ${WHEELS[w].grip} g`);
    want(fast < slow - 0.15 && fast > slow - 0.5, `${w}: the same stick is ${slow.toFixed(2)} g slow and ${fast.toFixed(2)} g fast (calmer fast: right over is 0.9 of the grip slow and 0.55 at 40 mph)`);   // (within 0.24 until right over stopped asking for more than the wheels hold)
    want(slow > 0.4 * WHEELS[w].grip && slow < WHEELS[w].grip, `${w}: four fifths of the stick is not well into the wheels' grip`);   // (0.7 until the stick right over asked for 1.1 of the grip in place of 1.25)
  }

  // Slides, on 8%. amp: how far the slide stick goes; hold: for how long; ease: seconds taken to bring it home (0: let go).
  const h8 = straight(8);
  const slide = (wheels, v0, amp, hold, tuck = 0, ease = 0, feel = FEEL) => {
    const b = newBoard(h8, 20, v0, { wheels });
    for (let t = 0; t < 7; t += DT) {
      const s = t < 0.5 ? 0 : t < 0.5 + hold ? amp : ease ? amp * Math.max(0, 1 - (t - 0.5 - hold) / ease) : 0;
      step(b, { ...NONE, tuck, slide: s }, DT, h8, feel); b.rough = Math.max(b.rough || 0, b.off);
      for (const e of b.events) { if (e.hooked) return { ...e.hooked, sw: switched(b), b }; if (e.fall && e.fall !== 'grass') return { fall: e.fall, b }; }
    }
    return { none: true, b };
  };
  const tell = r => r.fall ? `down (${r.fall})` : r.none ? 'nothing' : `${r.kind}${r.sw ? ', out switch' : ''}, ${Math.round(r.feet)} ft, ${Math.round(r.steep)}°, ${Math.round(r.shed)} mph off`;
  const A = slide('freeride', 15, 0.8, 1.2), R = slide('race', 15, 0.8, 1.2, 0, 0.5);
  say(`A stand-up heelside slide from 34 mph, held 1.2 s: freeride ${tell(A)}; race (eased home) ${tell(R)}`);
  want(!A.fall && A.kind === 'slide' && A.steep > 84 && A.shed > 12 && A.shed < 26 && A.feet > 40 && A.feet < 90, `the standard slide is ${tell(A)}`);
  want(!A.glove && A.heel, 'a slide stood up with the nose swung left is not a heelside stand-up');
  want(!R.fall && R.shed > A.shed, 'race wheels do not stop you faster than freeride ones');
  const glove = slide('freeride', 15, 0.8, 1.2, 1), toe = slide('freeride', 15, -0.8, 1.2), check = slide('freeride', 15, 0.45, 0.35), spin = slide('freeride', 15, 1, 0.45);
  say(`Freeride, 34 mph: glove down ${tell(glove)}; toeside ${tell(toe)}; a check ${tell(check)}; right over and let go ${tell(spin)}`);
  // Finn's own slides on the rider: there all through a slide stood up, gone after it, a hand on the road with a glove down, and nothing leaps from frame to frame.
  { const watch = (amp, hold, glove = 0) => { const b = newBoard(h8, 20, 15, { wheels: 'freeride' }), m = newMove(); let top = 0, leap = 0, last = null, end = 0, down = 0; for (let t = 0; t < 5; t += DT) { step(b, { ...NONE, slide: t > 0.5 && t < 0.5 + hold ? amp : 0 }, DT, h8); const a = Math.abs(angle(b)), r = playMove(m, { on: b.out && a > 0.25, ang: a, heel: angle(b) > 0, sw: switched(b) ? 1 : 0, round: b.round, glove, off: !!b.fall }, DT); end = r?.w ?? 0; top = Math.max(top, end); if (last && r) for (const k of ['pelvis', 'neck', 'handF', 'handB']) leap = Math.max(leap, r.w * Math.hypot(...r.pose[k].map((v, i) => v - last[k][i]))); last = r?.pose; down = Math.max(down, r?.down ?? 0); } return { top, leap, end, down }; };
    const all = [watch(0.8, 1.2), watch(-0.8, 1.2), watch(0.45, 0.35), watch(0.8, 4), watch(1, 0.45)]; say(`A tracked slide moves a hand ${(Math.max(...all.map(r => r.leap)) * 39.37).toFixed(1)} inches at most in a sixtieth of a second`);
    want(all.slice(0, 4).every(r => r.top > 0.9), 'a slide stood up does not show the tracked body'); want(all.every(r => r.leap < 0.09), 'the tracked body leaps'); want([0, 1, 2, 4].every(i => all[i].end < 0.05), 'the tracked body stays on after the slide'); want(all.every(r => r.down === 0) && watch(0.8, 1.2, 1).down > 0.9 && watch(-0.8, 1.2, 1).down > 0.9, 'with a glove down no hand is on the road'); }
  want(glove.glove && !glove.fall, 'tucked, a slide is not glove down'); want(!toe.heel && toe.steep < A.steep - 3, 'toeside comes round as far as heelside');
  want(check.kind === 'check' && check.shed > 1 && check.shed < 8, `a check is ${tell(check)}`);
  want(spin.kind === '180' && spin.sw, `right over and let go is ${tell(spin)}, not a 180`);
  { const flick = slide('race', 15, 1, 0.12), held = slide('freeride', 15, 1, 1.2, 0, 0.6); want(flick.kind === '180' && flick.sw, `a quick flick right over is ${tell(flick)}, not a 180`); want(held.kind === 'slide' && !held.sw, `right over, held and eased home is ${tell(held)}, not a slide`); }
  if (spin.sw) { const b = spin.b; let back = null; for (let t = 0; t < 6 && !back; t += DT) { step(b, { ...NONE, lean: t < 2 ? clamp(-0.12 * b.side - 0.5 * Math.sin(b.chi), -0.5, 0.5) : 0, slide: t > 2 && t < 2.45 ? 1 : 0 }, DT, h8); for (const e of b.events) if (e.hooked || e.fall) back = e; } want(back?.hooked?.kind === '180' && !switched(b), 'a second 180 does not bring you back from switch'); }
  // Getting out of it: on race wheels at speed, let go of a stand-up slide and it throws you; ease it home, or have a glove down, and it does not.
  const dumped = slide('race', 21, 0.8, 1), eased = slide('race', 21, 0.8, 1, 0, 0.5), dumpedGlove = slide('race', 21, 0.8, 1, 1), free = slide('freeride', 21, 0.8, 1);
  say(`Race wheels, 47 mph, stood up: let go ${tell(dumped)}; eased home ${tell(eased)}; glove down and let go ${tell(dumpedGlove)}. Freeride let go: ${tell(free)}`);
  // (Finn's dial, 2026-12-27, staying on 145%: let go at 47 mph it is rough and you ride it out. With the dial back where the standard was, it throws you.)
  { const old = slide('race', 21, 0.8, 1, 0, 0, { ...FEEL, catch: 1 / 1.45 }); say(`Let go, it is ${(dumped.b.rough / eased.b.rough).toFixed(1)} times as rough as eased home; with staying on at 70% it is ${tell(old)}`); want(!dumped.fall && dumped.b.rough > eased.b.rough * 1.3 && old.fall === 'hook', 'letting a stand-up slide go at 47 mph on race wheels is no rougher than easing it home, or does not throw you with staying on at 70%'); } want(!eased.fall && !dumpedGlove.fall && !free.fall, 'an eased slide, a glove-down one or a freeride one throws you');

  // Speed wobbles: from a cause, the same every time, and a tuck is the cure.
  const steep = straight(16);
  const wob = (tuckAt, board = 'park') => { const b = newBoard(steep, 20, 5, { board }); let most = 0, at = null, cured = null; for (let t = 0; t < 60 && !b.fall; t += DT) { const tuck = at !== null && tuckAt ? 1 : 0; step(b, { ...NONE, tuck }, DT, steep); if (b.shake > 0.3 && at === null) at = speed(b) * MPH; if (at !== null && tuckAt && b.shake < 0.1 && cured === null) cured = t; most = Math.max(most, b.shake); if (cured !== null) break; } return { fall: b.fall?.kind, at, most, cured, v: speed(b) * MPH, x: b.x }; };
  const w1 = wob(false), w2 = wob(false), w3 = wob(true);
  say(`The park board stood up on 16%: the wobbles show at ${w1.at?.toFixed(0)} mph and ${w1.fall === 'wobble' ? `have you off at ${w1.v.toFixed(0)}` : 'never throw you'}; tucking when they show ${w3.fall ? 'does not save it' : 'calms them'}`);
  want(w1.at > 32 && w1.at < 44, `the park board stood up down a 16% hill does not wobble from about 38 mph (${w1.at})`);
  { const d = wob(false, 'downhill'); say(`The downhill board stood up on 16% for a minute: ${(d.v).toFixed(0)} mph, the most shake ${d.most.toFixed(2)} of 1`); want(!d.fall && d.most < 0.2, `the downhill board shakes stood up on 16% (${d.most.toFixed(2)})`); }
  want(w1.x === w2.x && w1.v === w2.v, 'the same ride does not wobble the same twice'); want(!w3.fall && w3.cured !== null, 'a tuck does not calm the wobbles');
  { const b = newBoard(straight(12), 20, 5); for (let t = 0; t < 120 && !b.fall; t += DT) step(b, { ...NONE, tuck: 1 }, DT, straight(12)); want(!b.fall, 'a tuck wobbles on 12%'); }

  // A foot down, and pushing.
  { const b = newBoard(flat, 20, 7); let far = 0; for (let t = 0; t < 20 && speed(b) > 0.3; t += DT) { step(b, { ...NONE, brake: 1 }, DT, flat); far += speed(b) * DT; }
    const p = newBoard(flat, 20, 0); for (let t = 0; t < 12; t += DT) step(p, { ...NONE, push: true }, DT, flat);
    say(`A foot down stops you from 16 mph in ${Math.round(far * FT)} ft; pushing on the flat gets to ${(speed(p) * MPH).toFixed(0)} mph`);
    want(far * FT > 20 && far * FT < 60, 'the foot brake'); want(speed(p) * MPH > 24 && speed(p) * MPH < 31, 'pushing')   /* (12 to 18 until Finn, 2026-12-29: "push even harder ... up to a much higher speed") */; }

  // The other boards, on Easy Street: what pops, how high, what a flip needs, and what an edge does to wheels that did not clear it.
  const street = makeStreet(), AIR = { ...NONE, crouch: 0, pop: false, flick: 0, scoop: 0 };
  const go = (board, s0, side, script, secs = 5) => {
    const b = newBoard(street, s0, 4.5, { board }), p = street.at(s0), seen = { lands: [], falls: [] };
    b.x += Math.cos(p.h) * side; b.z -= Math.sin(p.h) * side;
    for (let t = 0; t < secs; t += DT) { step(b, { ...AIR, ...script(t, b) }, DT, street); for (const e of b.events) { if (e.land) seen.lands.push(e.land); if (e.fall) seen.falls.push(e.fall); } }
    return { ...seen, b };
  };
  const ollie = (extra = {}, power = 1, turn = 0) => t => ({ crouch: t > 0.25 && t < 0.5 ? power : 0, pop: Math.abs(t - 0.5) < DT / 2, ...(Math.abs(t - 0.5) < DT / 2 ? extra : {}), lean: t > 0.5 && t < 0.5 + turn ? 1 : 0 });
  const at = (from, to) => (t, b) => ({ crouch: b.s > from && b.s < to ? 1 : 0, pop: b.s >= to && !b.air && !b.popped && (b.popped = true) });
  const high = {};
  for (const board of ['downhill', 'cruiser', 'park']) high[board] = go(board, 40, 0, ollie()).lands[0]?.high ?? 0;
  say(`An ollie lifts the wheels ${high.park.toFixed(0)} inches on the park board, ${high.cruiser.toFixed(0)} on the cruiser, and ${high.downhill.toFixed(0)} on the downhill board`);
  want(high.downhill > 5 && high.downhill < 11 && high.cruiser > 15 && high.cruiser < high.park - 6 && high.park > 26 && high.park < 36, `ollies: ${JSON.stringify(high)}`);
  for (const board of ['cruiser', 'park']) {
    const kick = go(board, 40, 0, ollie({ flick: 1 })), heel = go(board, 40, 0, ollie({ flick: -1 })), shove = go(board, 40, 0, ollie({ scoop: 1 }));
    want(kick.lands[0]?.name === 'kickflip' && heel.lands[0]?.name === 'heelflip' && shove.lands[0]?.name === 'shove-it' && !kick.falls.length && shove.b.tailFirst, `${board}: a full pop does not land a kickflip, a heelflip and a shove-it`);
  }
  const weak = go('cruiser', 40, 0, ollie({ flick: 1 }, 0)), half = go('park', 40, 0, ollie({}, 1, 0.42));
  want(weak.lands[0]?.name === 'kickflip' && weak.lands[0].high < high.cruiser * 0.6, 'a pop with no crouch in it is not a low one that still brings a kickflip round');   // (it fell short until the ollies were raised)
  want(half.lands[0]?.name === '180 ollie' && switched(half.b) && !half.falls.length, `a 180 ollie on the park board does not land switch (${half.lands[0]?.name}, ${half.falls})`);
  const trip = go('park', 148, -1.8, () => ({})), up = go('park', 148, -1.8, at(155.5, 157), 6), big = go('park', 224, -1.8, at(231.5, 233), 6), low = go('cruiser', 224, -1.8, at(231.5, 233), 6), gap = go('park', 184, 1.7, (t, b) => ({ ...at(191.5, 193)(t, b), push: b.s < 190 }), 6);
  say(`Easy Street on the park board: into the 12 inch ledge with no ollie, ${trip.falls[0] ?? 'nothing'}; popped onto it and off the end, ${up.falls.length ? 'down' : 'clean'}; the 18 inch box, ${big.falls.length ? 'down' : 'clean'} (the cruiser: ${low.falls[0] ?? 'clean'})`);
  want(trip.falls[0] === 'kerb' && !up.falls.length && up.lands.length === 2 && !big.falls.length && !low.falls.length, 'the ledge and the box are not cleared by a full ollie on either board');   // (the cruiser's caught the 18 inch box until the ollies were raised)
  const shakes = {};
  for (const board of ['downhill', 'cruiser', 'park']) { const h = straight(16), b = newBoard(h, 20, 3, { board }); let seen = null; for (let t = 0; t < 40 && !b.fall && seen === null; t += DT) { step(b, AIR, DT, h); if (b.shake > 0.3) seen = speed(b) * MPH; } shakes[board] = seen ?? (b.fall ? speed(b) * MPH : NaN); }
  say(`Stood up on 16%, the wobbles show at ${shakes.park.toFixed(0)} mph on the park board, ${Number.isNaN(shakes.cruiser) ? 'never' : 'at ' + shakes.cruiser.toFixed(0)} on the cruiser, and never on the downhill board`);
  want(shakes.park > 32 && !(shakes.cruiser < shakes.park + 3) && Number.isNaN(shakes.downhill), `wobbles by board: ${JSON.stringify(shakes)}`);

  // A computer rider down the whole hill, on each set of wheels: clean, in about two and a half minutes, low forties at the fastest.
  for (const w of ['freeride', 'race']) {
    const b = newBoard(hill, undefined, 0, { wheels: w }), falls = []; let wide = 0;
    for (let t = 0; t < 420 && b.done === null; t += DT) { step(b, autopilot(b, hill, 0.6), DT, hill); wide = Math.max(wide, Math.abs(b.side)); for (const e of b.events) if (e.fall) falls.push(`${e.fall} at ${Math.round(b.s)} m`); }
    say(`A careful computer rider on ${WHEELS[w].name.toLowerCase()} wheels: ${b.done === null ? 'never got down' : `${Math.floor(b.done / 60)}:${(b.done % 60).toFixed(1).padStart(4, '0')}`}, ${(b.top * MPH).toFixed(0)} mph at the fastest, ${b.slides} slides (the longest ${Math.round(b.longest)} ft)${falls.length ? ', down: ' + falls.join(', ') : ', never down'}; within ${((HALF - wide) * FT).toFixed(1)} ft of the white line at the nearest`);
    want(wide < HALF - 0.4, `the computer rider on ${w} wheels runs out to ${wide.toFixed(2)} m on a road ${HALF} m to the white line: a 20 ft road leaves it no room to be sloppy`);
    want(b.done !== null && b.done > 110 && b.done < 190 && !falls.length, `the computer rider on ${w} wheels: ${b.done?.toFixed(0)} s, ${falls.join(', ') || 'no falls'}`);
    want(b.top * MPH > 44 && b.top * MPH < 60, `the hill's top speed is ${(b.top * MPH).toFixed(0)} mph`);
  }

  // ---- Open ground (boardground.js): the same boards on land that is not one road. A half pipe 2.4 m in radius with a 3 m flat and walls that end at 60 degrees. ----
  {
    const R = 2.4, edge = R * Math.sin(Math.PI / 3), wall = R - R * Math.cos(Math.PI / 3);
    const pipe = x => { const d = Math.abs(x) - 1.5; return d <= 0 ? 0 : d >= edge ? wall : R - Math.sqrt(R * R - d * d); };
    const land = (height, more = {}) => makeGround({ height, surfaceAt: () => 'road', GRINDS: [], HALF: 1e5, ...more });
    const roll = (g, b, secs, input = NONE) => { const seen = { right: 0, left: 0, air: 0, ev: [] }; for (let t = 0; t < secs; t += DT) { step(b, typeof input === 'function' ? input(t, b) : input, DT, g); if (b.x > 0) seen.right = Math.max(seen.right, b.alt); else if (t > 0.5) seen.left = Math.max(seen.left, b.alt); if (b.air) seen.air += DT; for (const e of b.events) seen.ev.push(e); } return seen; };
    const hp = land(x => pipe(x));
    // let go from a metre up one wall: nearly as high up the other, and a little less back again
    let x0 = -1.5 - edge; { let lo = x0, hi = -1.5; for (let k = 0; k < 40; k++) { const m = (lo + hi) / 2; pipe(m) > 1 ? lo = m : hi = m; } x0 = lo; }
    const drop = roll(hp, boardAt(hp, x0, 0, Math.PI / 2, 0, { board: 'park' }), 6);
    say(`A half pipe, let go from 1 m up one wall on the park board: ${drop.right.toFixed(2)} m up the other, ${drop.left.toFixed(2)} m back again, never off the ground`);
    want(drop.right > 0.68 && drop.right < 0.95 && drop.left > 0.45 && drop.left < drop.right && drop.air === 0, `a half pipe from 1 m: ${drop.right.toFixed(2)} m up the far wall, ${drop.left.toFixed(2)} back, ${drop.air.toFixed(2)} s in the air`);
    // at it fast from the flat: out over the lip, about as high as the speed it had left there
    const fast = roll(hp, boardAt(hp, 0, 0, Math.PI / 2, 7, { board: 'park' }), 3), landed = fast.ev.find(e => e.land);
    say(`Into the wall at 16 mph: ${(fast.right - wall).toFixed(2)} m over the lip, ${fast.air.toFixed(2)} s in the air (with nothing lost it would be ${(49 / 19.62 - wall).toFixed(2)} m)`);
    want(fast.right - wall > 0.6 && fast.right - wall < 1.25 && landed && !fast.ev.some(e => e.fall), `over the lip at 16 mph: ${(fast.right - wall).toFixed(2)} m up, ${fast.ev.some(e => e.fall) ? 'and down' : 'landed'}`);
    // ...and comes down on the wall it left, not on the deck beyond it
    const lipX = 1.5 + edge, bFast = boardAt(hp, 0, 0, Math.PI / 2, 7, { board: 'park' }); let cameIn = null; roll(hp, bFast, 3, (t, b) => { if (b.events.some(e => e.land)) cameIn = b.x; return NONE; });
    want(cameIn !== null && cameIn < lipX && cameIn > lipX - 0.8, `an air out of the half pipe comes down ${cameIn === null ? 'nowhere' : `${(lipX - cameIn).toFixed(2)} m inside the lip`}`);
    // pumping: low on the flat and up through the curve gains speed every pass; the other way round loses it faster than doing nothing
    const pass = how => { const b = boardAt(hp, 0, 0, Math.PI / 2, 3.6, { board: 'park' }), mids = []; let last = 1; roll(hp, b, 12, (t, b) => { const s = Math.sign(b.x); if (s !== last && t > 0.3) { mids.push(speed(b)); last = s; } return { ...NONE, tuck: how && (how > 0) === (hp.at().c < 1) ? 1 : 0 }; }); return mids; };
    const still = pass(0), pumped = pass(1), wrong = pass(-1);
    say(`Pumping the half pipe from 8 mph: ${(pumped[3] * MPH).toFixed(1)} mph after four passes (${(still[2] * MPH).toFixed(1)} after three stood still)`);
    want(pumped.length >= 4 && pumped[3] > 3.75 && pumped[3] < 5 && still[1] < 2.9 && wrong[1] < still[1], `pumping: ${pumped.slice(0, 5).map(v => v.toFixed(1))} against ${still.slice(0, 3).map(v => v.toFixed(1))} standing and ${wrong.slice(0, 3).map(v => v.toFixed(1))} the wrong way round`);
    // a coping is rolled in over at a walk, not flown off
    const rollIn = roll(hp, boardAt(hp, lipX + 2, 0, -Math.PI / 2, 2.5, { board: 'park' }), 1.6);
    want(rollIn.air < 0.1 && !rollIn.ev.some(e => e.fall), `rolling in over the lip at 6 mph: ${rollIn.air.toFixed(2)} s in the air${rollIn.ev.some(e => e.fall) ? ', and down' : ''}`);
    // a step up is a kerb, a bank is not; a board on grass stops dead
    const kerb = roll(land(x => x > 6 ? 0.12 : 0), boardAt(land(() => 0), 0, 0, Math.PI / 2, 5, { board: 'park' }), 2), bank = roll(land(x => Math.max(0, Math.min(1.2, (x - 6) * 0.7))), boardAt(land(() => 0), 0, 0, Math.PI / 2, 6, { board: 'park' }), 1.6);
    want(kerb.ev.some(e => e.fall === 'kerb'), 'a 12 cm kerb taken at 11 mph does not stop the board');
    want(!bank.ev.some(e => e.fall) && bank.right > 1.1, `a bank of 35 degrees throws you (${bank.ev.map(e => Object.keys(e)[0]).join(' ')})`);
    const lawn = makeGround({ height: () => 0, surfaceAt: x => x > 5 ? 'grass' : 'road', GRINDS: [], HALF: 1e5 }), mown = roll(lawn, boardAt(lawn, 0, 0, Math.PI / 2, 6, { board: 'cruiser' }), 2);
    want(mown.ev.some(e => e.fall === 'grass'), 'a board rolls on over grass');
    // presses (Finn, 2026-12-27: "if you nose butter off things you should catch air"): a manual holds, pivots, and springs you off any edge
    {
      const level = land(() => 0), ledge = land(x => x < 10 ? 0.5 : 0), kerb = land(x => x < 10 ? 0.15 : 0), on = (g, press, board = 'park', lean = 0) => { const b = boardAt(g, 0, 0, Math.PI / 2, 5.5, { board }), h0 = b.h, seen = roll(g, b, 3.5, t => ({ ...NONE, press: t > 0.2 && t < 2.4 ? press : 0, lean: t > 0.2 && t < 1.4 ? lean : 0 })); return { ...seen, land: seen.ev.find(e => e.land)?.land, turned: Math.abs(Math.atan2(Math.sin(b.h - h0), Math.cos(b.h - h0))) / (Math.PI / 180), fell: seen.ev.some(e => e.fall) }; };
      const manual = on(level, -1), held = manual.ev.find(e => e.press)?.press, plain = on(level, 0, 'park', 0.5), pivot = on(level, 1, 'park', 0.5);
      const off = on(ledge, 1), offTail = on(ledge, -1, 'cruiser'), roll0 = on(ledge, 0), k1 = on(kerb, 1), k0 = on(kerb, 0), dh = on(ledge, 1, 'downhill');
      say(`A manual held 2.2 s runs ${held ? held.feet.toFixed(0) : 0} ft; half the stick for 1.2 s turns the park board ${plain.turned.toFixed(0)} degrees rolling and ${pivot.turned.toFixed(0)} in a nose press`);
      say(`Off a 20 inch ledge in a nose press: ${off.land ? `${off.land.name}, ${off.land.high.toFixed(0)} in up` : 'nothing'} (the cruiser on its tail ${offTail.land?.high.toFixed(0)} in, the downhill board ${dh.land?.high.toFixed(0)} in; with no press ${roll0.land?.name}, ${roll0.land?.high.toFixed(0)} in). Off a 6 inch kerb: ${k1.land ? `${k1.land.high.toFixed(0)} in up` : 'nothing'} pressed, ${k0.land ? 'in the air' : 'rolled down'} without`);
      want(held && !held.nose && held.secs > 2 && !manual.fell, 'a manual held two seconds is not counted, or throws you');
      want(pivot.turned > plain.turned * 2 && pivot.turned < 200 && !pivot.fell, `a nose press does not pivot the board: ${plain.turned.toFixed(0)} rolling, ${pivot.turned.toFixed(0)} pressed`);
      want(off.land?.name === 'nose butter' && off.land.high > 12 && offTail.land?.name === 'tail butter' && offTail.land.high > 7 && dh.land?.high > 3 && roll0.land?.name === 'drop' && roll0.land.high < 1 && !off.fell && !offTail.fell, 'a press off a ledge does not catch air');
      want(k1.land?.high > 10 && !k0.land && !k1.fell, 'a press off a kerb does not catch air, or a plain roll down one does');
      // the downhill board (Finn, 2026-12-28: "option to ollie and manual on longboard"): a low ollie at any speed and no flips; a manual you steer like a carve when it is fast
      const fastly = (mph, script) => { const b = boardAt(level, 0, 0, 0, mph / MPH, { board: 'downhill' }), chi0 = b.chi; let got = null, held = null, fell = ''; for (let t = 0; t < 4; t += DT) { step(b, { ...NONE, ...script(t) }, DT, level); for (const e of b.events) { if (e.land) got = e.land; if (e.press) held = e.press; } if (b.fall && !fell) fell = b.fall.kind; } return { got, held, fell, turned: Math.abs(Math.atan2(Math.sin(b.chi - chi0), Math.cos(b.chi - chi0))) / D }; };
      const pops = [10, 40, 55].map(mph => fastly(mph, t => ({ crouch: t > 0.25 && t < 0.5 ? 1 : 0, pop: Math.abs(t - 0.5) < DT / 2, flick: 1 }))), wheelie = [-1, 1].map(end => fastly(40, t => ({ press: t > 0.5 && t < 3 ? end : 0, lean: t > 0.5 && t < 3 ? 0.5 : 0 }))), carve = fastly(40, t => ({ lean: t > 0.5 && t < 3 ? 0.5 : 0 }));
      say(`The downhill board at 40 mph: an ollie ${pops[1].got?.high.toFixed(0)} inches up; a manual held 2.5 s with half the lean stick runs ${wheelie[0].held?.feet.toFixed(0)} ft and turns you ${wheelie[0].turned.toFixed(0)} degrees (rolling, ${carve.turned.toFixed(0)})`);
      for (const r of pops) want(r.got?.name === 'ollie' && !r.fell, `the downhill board's ollie, flicked: ${r.got?.name}, ${r.fell || 'stayed on'}`);
      for (const r of wheelie) want(r.held?.secs > 2 && !r.fell && r.turned < carve.turned * 1.6 + 5, `a manual on the downhill board at 40 mph, steered: ${r.held?.secs.toFixed(1)} s, ${r.turned.toFixed(0)} degrees (rolling ${carve.turned.toFixed(0)}), ${r.fell || 'stayed on'}`);
      // letting a slide go: with nothing on the lean stick it straightens to the way you are going; steering the way the nose points, the wheels bite
      const letGo = (lean, amp = 0.2) => { const b = boardAt(level, 0, 0, Math.PI / 2, 13, { board: 'downhill' }); let chi0 = null, nose = 0, rough = 0, v0 = 0, ev = []; for (let t = 0; t < 2.6; t += DT) { if (t > 1.29 && chi0 === null) { chi0 = b.chi; nose = angle(b); v0 = speed(b); } step(b, { ...NONE, slide: t > 0.5 && t < 1.3 ? amp : 0, lean: t > 1.0 && t < 1.5 ? lean : 0 }, DT, level); if (chi0 !== null) rough = Math.max(rough, b.off); ev.push(...b.events.map(e => Object.keys(e)[0])); } return { turned: Math.atan2(Math.sin(b.chi - chi0), Math.cos(b.chi - chi0)) / (Math.PI / 180), nose: nose / (Math.PI / 180), kept: speed(b) / v0, rough, bite: ev.includes('bite'), fell: ev.includes('fall') }; };
      const straight0 = letGo(0), bit = letGo(0.6), away = letGo(-0.6), square = letGo(0.6, 0.8);
      say(`A slide let go at ${bit.nose.toFixed(0)} degrees and 29 mph: stick centred, you go on ${straight0.turned.toFixed(0)} degrees round with ${(straight0.kept * 100).toFixed(0)}% of the speed; steering with the nose, the wheels bite and you leave ${bit.turned.toFixed(0)} degrees round with ${(bit.kept * 100).toFixed(0)}%`);
      want(bit.bite && !straight0.bite && !away.bite && !square.bite, 'the wheels bite when they should not, or do not when steered with the nose');
      want(bit.turned > straight0.turned + 8 && bit.turned < bit.nose && straight0.turned < 9 && bit.kept > 0.65   /* (a bite took you past the nose, 41 degrees, until Finn, 2026-12-28: hook-ups "change your direction too much") */ && !bit.fell && bit.rough < 0.45, `biting out of a slide: ${bit.turned.toFixed(0)} degrees round (${straight0.turned.toFixed(0)} straightened), ${(bit.kept * 100).toFixed(0)}% kept, roughness ${bit.rough.toFixed(2)}`);
    }
    // the right stick as shoulders (Finn, 2026-12-31): with R2 they bring a slide on round to a 180 or hold it back; alone they wind you into a carve and never break the wheels loose short of thrown right over
    {
      const open = land(() => 0), G0 = 9.81;
      const slid = (stick, secs = 1.6) => { const b = boardAt(open, 0, 0, 0, 13.4, { board: 'downhill' }), st = {}; let most = 0, fell = false; for (let t = 0; t < secs + 1.5; t += DT) { const on = t > 0.3 && t < 0.3 + secs; step(b, { ...NONE, ...shoulders(st, on ? stick : 0, trigger(st, on ? 0.6 : 0, 0, b)) }, DT, open); if (on) most = Math.max(most, Math.abs(angle(b)) / D); if (b.fall) fell = true; } return { most, fell, sw: switched(b), out: b.out }; };
      const plain = slid(0), on = slid(1), back = slid(-1);
      const carve = (lean, stick, v = 13.4) => { const b = boardAt(open, 0, 0, 0, v, { board: 'downhill' }), st = {}; let chi = b.chi, g = 0, out = false; for (let t = 0; t < 2; t += DT) { const u = speed(b); b.vx *= v / u; b.vz *= v / u; step(b, { ...NONE, lean, ...shoulders(st, stick, 0) }, DT, open); const d = Math.atan2(Math.sin(b.chi - chi), Math.cos(b.chi - chi)); chi = b.chi; if (t > 1.5) g = Math.max(g, Math.abs(d) / DT * v / G0); if (b.out) out = true; } return { g, out }; };
      const lone = carve(1, 0), wound = carve(1, 0.8), only = carve(0, 0.8), against = carve(1, -0.8), thrown = carve(0, 1), slow = carve(1, 0.8, 4), slow0 = carve(1, 0, 4);
      say(`Shoulders (the right stick) at 30 mph. With R2 at 0.6: none, the deck goes ${plain.most.toFixed(0)} degrees round; turned with it, on round and you ride away ${on.sw ? 'switch' : 'as you were'}; turned back, ${back.most.toFixed(0)}. Without R2, lean right over: ${lone.g.toFixed(2)} g; shoulders wound in, ${wound.g.toFixed(2)}; shoulders alone ${only.g.toFixed(2)}; at 9 mph ${(slow0.g).toFixed(2)} and ${slow.g.toFixed(2)}`);
      want(!plain.fell && !on.fell && !back.fell && on.sw && !on.out && !plain.sw && back.most < plain.most * 0.6 && back.most > 8, `the shoulders with R2 do not bring a slide round (${on.sw ? 'switch' : 'not switch'}) or hold it back (${back.most.toFixed(0)} against ${plain.most.toFixed(0)})`);
      want(wound.g > lone.g * 1.12 && wound.g < 1.25 && !wound.out && !lone.out && !only.out && !against.out && only.g > 0.05 && only.g < lone.g * 0.5 && thrown.out && slow.g > slow0.g * 1.15, `the shoulders in a carve: ${lone.g.toFixed(2)} g alone, ${wound.g.toFixed(2)} wound in, ${only.g.toFixed(2)} by themselves, or they slide short of right over, or right over does not`);
    }
    // a held slide is the brake, a quick 180 is not (Finn, 2026-12-31: "I want to be able to do those quick little 180s. But also, like, slide to a stop")
    {
      const open = land(() => 0);
      const stop = wheels => { const b = boardAt(open, 0, 0, 0, 13.4, { board: 'downhill', wheels }), st = {}, x0 = b.x, z0 = b.z; let t = 0, fell = false; for (; t < 8 && speed(b) > 1.5; t += DT) { step(b, { ...NONE, slide: trigger(st, 1, 0, b) }, DT, open); if (b.fall) { fell = true; break; } } return { t, ft: Math.hypot(b.x - x0, b.z - z0) * 3.281, fell }; };
      const spin = wheels => { const b = boardAt(open, 0, 0, 0, 13.4, { board: 'downhill', wheels }), st = {}; let fell = false; for (let t = 0; t < 3; t += DT) { step(b, { ...NONE, ...shoulders(st, t > 0.2 && t < 0.42 ? 1 : 0, 0) }, DT, open); if (b.fall) fell = true; } return { kept: speed(b) / 13.4, sw: switched(b), fell }; };
      const down = grade => { const hill = land((x, z) => -grade * z), b = boardAt(hill, 0, 0, 0, 13.4, { board: 'downhill' }), st = {}; let t = 0, low = 99, fell = false, tLow = 0; for (; t < 9; t += DT) { step(b, { ...NONE, slide: trigger(st, 1, 0, b) }, DT, hill); if (b.fall) { fell = true; break; } if (speed(b) < low) { low = speed(b); tLow = t; } } return { low: low * 2.237, tLow, end: speed(b) * 2.237, fell }; };
      const H = [0.1, 0.2, 0.3].map(down); say('R2 held right in from 30 mph down a hill of 10, 20 and 30%: ' + H.map(h => `slowest ${h.low.toFixed(0)} mph after ${h.tLow.toFixed(1)} s, ${h.end.toFixed(0)} mph at 9 s${h.fell ? ' (fell)' : ''}`).join('; '));
      const after = (() => { const hill = land((x, z) => -0.2 * z), b = boardAt(hill, 0, 0, 0, 13.4, { board: 'downhill' }), st = {}; for (let t = 0; t < 6.5; t += DT) step(b, { ...NONE, slide: trigger(st, t < 4 ? 1 : 0, 0, b) }, DT, hill); return { out: b.out, mph: speed(b) * 2.237, down: Math.cos(b.chi) > 0.9 && Math.cos(b.h) > 0.9, fell: !!b.fall }; })();
      want(H.every(h => !h.fell && h.low < 0.5 && h.end < 0.5 && h.tLow < 4.5) && !after.out && after.down && after.mph > 3 && !after.fell, `a slide held down a steep hill does not stand you still, or letting go there does not set you rolling again (${after.mph.toFixed(0)} mph 2.5 s after)`);
      const S = stop('freeride'), R = stop('race'), Q = spin('freeride');
      say(`From 30 mph on the downhill board: R2 held right in stops you in ${S.t.toFixed(1)} s and ${S.ft.toFixed(0)} ft (race wheels ${R.t.toFixed(1)} s, ${R.ft.toFixed(0)} ft); a flicked 180 keeps ${(Q.kept * 100).toFixed(0)}% of the speed${Q.sw ? '' : ' and does not come round'}`);
      want(!S.fell && !R.fell && !Q.fell && Q.sw && S.t < 2.6 && Q.kept > 0.72, `a held slide is not the brake (${S.t.toFixed(1)} s from 30 mph), or a flicked 180 costs too much (${(Q.kept * 100).toFixed(0)}% kept) or throws you`);
    }
    // a pendy (Finn, 2027-01-02): past square on the shoulders, then back the way it went
    {
      const open = land(() => 0);
      const pendy = (v, plan) => { const b = boardAt(open, 0, 0, 0, v, { board: 'downhill' }), st = {}; let peak = 0, fell = false, kind = null; for (let t = 0; t < 5; t += DT) { const [r2, rs] = plan(t); step(b, { ...NONE, ...shoulders(st, rs, trigger(st, r2, 0, b)) }, DT, open); if (b.out) peak = Math.max(peak, Math.abs(b.beta) / D); if (b.fall) fell = true; for (const e of b.events) if (e.hooked) kind = e.hooked.kind; } return { peak, fell, kind, sw: switched(b), kept: speed(b) / v }; };
      const eased = pendy(13.4, t => t < 0.2 ? [0, 0] : t < 1.0 ? [0.8, 0.55] : t < 1.4 ? [0.8, 0] : [0, 0]), dropped = pendy(13.4, t => t < 0.2 ? [0, 0] : t < 1.0 ? [0.8, 0.55] : [0, 0]), on = pendy(13.4, t => t < 0.2 ? [0, 0] : t < 1.0 ? [0.8, 0.55] : t < 1.6 ? [0, 0.55] : [0, 0]), fast = pendy(20, t => t < 0.2 ? [0, 0] : t < 1.0 ? [0.8, 0.55] : t < 1.4 ? [0.8, 0] : [0, 0]);
      say(`A pendy at 30 mph (R2 and the shoulders half over for 0.8 s): shoulders brought back, the deck goes ${eased.peak.toFixed(0)} degrees round and comes back, ${(eased.kept * 100).toFixed(0)}% of the speed kept (${eased.kind}); both let go at once, ${dropped.peak.toFixed(0)} and ${dropped.sw ? 'round' : 'back'}; shoulders held as R2 goes, ${on.sw ? 'on round to switch' : 'back'}; at 45 mph ${fast.peak.toFixed(0)} and ${fast.sw ? 'round' : 'back'}${fast.fell ? ', thrown' : ''}`);
      want(!eased.fell && !dropped.fell && !on.fell && !fast.fell && eased.peak > 105 && eased.peak < 150 && !eased.sw && eased.kind === 'pendy' && !dropped.sw && on.sw && !fast.sw, `a pendy does not come back (${eased.peak.toFixed(0)} degrees, ${eased.kind}), or the shoulders held do not take it round, or it throws you`);
    }
    // the frame the wheels grip in (2026-12-28): after a big slide on the race wheels it swung your way at up to 435 degrees a second for a frame or two
    {
      const open = land(() => 0), fastest = (wheels, lean) => { const b = boardAt(open, 0, 0, 0, 13.4, { board: 'downhill', wheels }), st = {}; let chi = b.chi, pk = 0;
        for (let t = 0; t < 3.2; t += DT) { step(b, { ...NONE, lean, slide: trigger(st, t > 0.6 && t < 1.6 ? 1 : 0, lean, b) }, DT, open); const d = Math.abs(Math.atan2(Math.sin(b.chi - chi), Math.cos(b.chi - chi))) / DT / D; chi = b.chi; if (t >= 1.6) pk = Math.max(pk, d); }
        return pk; };
      const pks = ['race', 'freeride'].flatMap(w => [0, 0.8].map(lean => ({ w, lean, pk: fastest(w, lean) })));
      say('Letting go of a full R2 slide from 30 mph, the fastest your way swings: ' + pks.map(r => `${r.w} wheels${r.lean ? ', leaning' : ''} ${r.pk.toFixed(0)}`).join('; ') + ' degrees a second');
      for (const r of pks) want(r.pk < 66, `the ${r.w} wheels gripping after a full slide${r.lean ? ', leaning' : ''} swing you at ${r.pk.toFixed(0)} degrees a second`);
    }
    // a road laid in straight pieces (Finn, 2026-12-29, of High Flange's roads: "still feels a little twitchy"): where two meet at another grade, the wheels' load must not jump
    {
      const pieces = land((x, z) => { const k = Math.floor(z / 3), at = i => -0.1 * 3 * i - 0.03 * 3 * (i % 2 ? Math.floor(i / 2) + 1 : Math.floor(i / 2)) ; return at(k) + (at(k + 1) - at(k)) * (z / 3 - k); }), b = boardAt(pieces, 0, 1, 0, 13, { board: 'downhill' }); let lo = 9, hi = 0;
      for (let t = 0; t < 3; t += DT) { step(b, { ...NONE, lean: 0.3 }, DT, pieces); const L = pieces.at().load; if (t > 0.2 && !b.air) { lo = Math.min(lo, L); hi = Math.max(hi, L); } }
      say(`A road of 10 ft pieces, each 6% steeper or shallower than the last, at ${(speed(b) * MPH).toFixed(0)} mph: the wheels carry ${lo.toFixed(2)} to ${hi.toFixed(2)} of your weight`);
      want(lo > 0.3 && hi < 1.8 && !b.fall, `the joins of a road throw the wheels' load about: ${lo.toFixed(2)} to ${hi.toFixed(2)}`);
    }
    // a glove down in a carve (Finn, 2026-12-29: "be in a tuck, and then press a button to put a glove down, and then that makes you corner harder"; "you can kick out a little from there")
    {
      const open = land(() => 0), carve = (mph, input, kick = 0) => { const b = boardAt(open, 0, 0, 0, mph / MPH, { board: 'downhill' }), st = {}, v0 = speed(b); let chi = b.chi, r = 0, deck = 0, slid = 0, low = 1, fell = '', held = null;
        for (let t = 0; t < 5.5; t += DT) { const on = kick && t > 2 && t < 2.8; step(b, { ...NONE, ...input, lean: 1, press: (on || t > 2 && b.out) && input.press0 ? input.press0 : 0, slide: trigger(st, on ? kick : 0, 1, b) }, DT, open); if (!kick) { const s = speed(b); b.vx *= v0 / s; b.vz *= v0 / s; }
          r = Math.abs(Math.atan2(Math.sin(b.chi - chi), Math.cos(b.chi - chi))) / DT; chi = b.chi; if (b.out) { slid += DT; deck = Math.max(deck, Math.abs(angle(b)) / D); } if (t > 1) low = Math.min(low, b.glove); if (b.fall && !fell) fell = b.fall.kind; for (const e of b.events) if (e.hooked) held = e.hooked; }
        return { g: v0 * r / 9.81, deck, slid, low, fell, out: b.out, held, pushed: b.pushT > 0 }; };
      const plain = carve(40, { tuck: 1 }), hand = carve(40, { tuck: 1, push: true }), fast = carve(55, { tuck: 1, push: true }), kicked = carve(40, { tuck: 1, push: true }, 0.25), slow = carve(10, { push: true }), blunt = carve(30, { press0: -1 }, 0.6);
      say(`A glove down at 40 mph (L2 and \u2715), stick right over: ${hand.g.toFixed(2)} g against ${plain.g.toFixed(2)}; a quarter of R2 from there slides ${kicked.slid.toFixed(1)} s at ${kicked.deck.toFixed(0)} degrees and hooks up with the hand still down`);
      want(hand.g > plain.g * 1.25 && hand.g < 1.25 && !hand.slid && !hand.fell && hand.low > 0.9 && !fast.slid && !fast.fell, `a glove down does not corner harder and hold: ${hand.g.toFixed(2)} g against ${plain.g.toFixed(2)}, ${hand.fell || fast.fell || 'on'}, slid ${hand.slid.toFixed(1)} s (55 mph ${fast.slid.toFixed(1)} s)`);
      want(kicked.slid > 0.4 && kicked.slid < 2 && kicked.deck < 30 && !kicked.out && !kicked.fell && kicked.low > 0.9, `a little R2 with the glove down: ${kicked.slid.toFixed(1)} s, ${kicked.deck.toFixed(0)} degrees, ${kicked.fell || 'on'}`);
      want(slow.low < 0.1, 'the push button puts a glove down at 10 mph stood up, where it should push');
      want(blunt.held?.blunt === 'tail' && !blunt.fell, `a slide with the tail pressed is not a bluntslide: ${blunt.held?.blunt}, ${blunt.fell || 'on'}`);
    }
    // the lean stick alone (Finn, 2026-12-27: "twitchy and weird and kind of out of control"): right over, held, is a carve the wheels hold at every speed
    {
      const open = land(() => 0), over = (board, mph) => { const b = boardAt(open, 0, 0, 0, mph / MPH, { board }); let g = 0, off = 0, loose = false, t9 = 0; const gs = []; for (let t = 0; t < 1.5; t += DT) { step(b, { ...NONE, lean: 1 }, DT, open); const a = Math.hypot(b.ax, b.az) / 9.81; gs.push(a); g = Math.max(g, a); off = Math.max(off, Math.abs(angle(b)) / D); if (b.events.some(e => e.loose)) loose = true; } t9 = gs.findIndex(a => a > 0.9 * gs.at(-1)) * DT; return { g: gs.at(-1), peak: g, off, loose, fell: !!b.fall, t9 }; };
      const rows = ['cruiser', 'downhill'].flatMap(board => [21, 25, 40, 55].map(mph => ({ board, mph, ...over(board, mph) })));
      say('The lean stick right over, held: ' + rows.map(r => `${r.board} ${r.mph} mph ${r.g.toFixed(2)} g in ${r.t9.toFixed(2)} s`).join('; '));
      for (const r of rows) want(!r.loose && !r.fell && r.off < 9 && r.peak < r.g + 0.12 && r.g > 0.5 && r.t9 > 0.3 && r.t9 < 1, `${r.board} at ${r.mph} mph with the lean stick right over: ${r.g.toFixed(2)} g (peak ${r.peak.toFixed(2)}), ${r.off.toFixed(0)} degrees off its way${r.loose ? ', wheels let go' : ''}${r.fell ? ', down' : ''}, ${r.t9.toFixed(2)} s to come`);
      want(rows[3].g < rows[1].g - 0.2 && rows[7].g < rows[5].g - 0.2, 'right over is not a gentler turn fast than slow');
      // Slow, the stick is a rate of turn (Finn, 2026-12-28: "longboarding feels too twitchy"): the same thumb is the same turn at 6, 10 and 15 mph, and a slide held in a carve does not leave you spinning.
      const rate = (board, mph, x) => { const b = boardAt(open, 0, 0, 0, mph / MPH, { board }), v0 = speed(b); let chi = b.chi, r = 0; for (let t = 0; t < 1.6; t += DT) { step(b, { ...NONE, lean: x }, DT, open); const s = speed(b); b.vx *= v0 / s; b.vz *= v0 / s; r = Math.atan2(Math.sin(b.chi - chi), Math.cos(b.chi - chi)) / DT / D; chi = b.chi; } return Math.abs(r); };
      const slowly = ['cruiser', 'downhill'].map(board => ({ board, full: [6, 10, 15].map(mph => rate(board, mph, 1)), half: [6, 10, 15].map(mph => rate(board, mph, 0.5)) }));
      const through = (() => { const b = boardAt(open, 0, 0, 0, 13.4, { board: 'cruiser' }), st = {}; let chi = b.chi, before = 0, most = 0, acc = 0, n = 0; for (let t = 0; t < 4.2; t += DT) { step(b, { ...NONE, lean: 0.8, slide: trigger(st, t > 1 && t < 2.2 ? 0.6 : 0, 0.8, b) }, DT, open); acc += Math.atan2(Math.sin(b.chi - chi), Math.cos(b.chi - chi)); chi = b.chi; if (++n % 9 === 0) { const r = Math.abs(acc) / (9 * DT) / D; acc = 0; if (t < 1) before = r; else if (t > 2.2) most = Math.max(most, r); } } return { before, most, mph: speed(b) * MPH }; })();
      say(`Slow, the lean stick is a rate of turn: ${slowly.map(r => `${r.board} right over ${r.full.map(x => x.toFixed(0)).join(', ')} degrees a second at 6, 10 and 15 mph (half over ${r.half.map(x => x.toFixed(0)).join(', ')})`).join('; ')}. The stick held at 0.8 through an R2 slide from 30 mph: ${through.before.toFixed(0)} degrees a second before, never over ${through.most.toFixed(0)} after, down at ${through.mph.toFixed(0)} mph`);
      for (const r of slowly) want(Math.max(...r.full) < 80 && Math.max(...r.full) - Math.min(...r.full) < 8 && Math.max(...r.half) - Math.min(...r.half) < 5, `${r.board}: slow, the same stick is not the same turn: ${r.full.map(x => x.toFixed(0)).join(', ')} degrees a second at 6, 10 and 15 mph`);
      want(through.most < 85, `the lean stick held through a slide leaves you turning ${through.most.toFixed(0)} degrees a second (it was 129, then 90 to 117 for as long as it was held)`);
    }
    // the slide stick under the thumb (Finn, 2026-12-27: "twitchy where it should be stable"): its travel is the board's angle, and a brush of it is nothing
    {
      const held = stick => { const b = newBoard(flat, 20, 13.4), v0 = speed(b); for (let t = 0; t < 1; t += DT) step(b, { ...NONE, slide: hips(stick) }, DT, flat); return { deg: Math.abs(angle(b)) / D, lost: (v0 - speed(b)) * MPH }; };
      const at = [0.15, 0.3, 0.45, 0.6, 0.8].map(held);
      say(`The slide stick held a second at 30 mph: ${[0.15, 0.3, 0.45, 0.6, 0.8].map((x, k) => `${x} over, ${at[k].deg.toFixed(0)} degrees and ${at[k].lost.toFixed(0)} mph off`).join('; ')}`);
      want(at[0].deg < 3 && at[1].deg > 14 && at[1].deg < 27 && at[3].deg > 40 && at[3].deg < 58 && at[4].deg > 62 && at.every((a, k) => !k || a.deg > at[k - 1].deg + 8), `the slide stick is not the angle: ${at.map(a => a.deg.toFixed(0)).join(', ')}`);
    }
    // R2 (Finn, 2026-12-27: "even a little r2 to slide could be nice, with slight presses working out to small slides"): its travel is the slide, the lean as it starts is the side
    {
      const open = land(() => 0), squeeze = (r2, lean = 0) => { const b = boardAt(open, 0, 0, 0, 13.4, { board: 'downhill' }), st = {}, v0 = speed(b), chi0 = b.chi; let most = 0, fell = false, turned = 0; for (let t = 0; t < 2.2; t += DT) { step(b, { ...NONE, lean: t < 1 ? lean : 0, slide: trigger(st, t < 1 ? r2 : 0, lean, b) }, DT, open); if (t < 1) turned = Math.abs(b.chi - chi0) / D; if (t < 1) most = Math.max(most, Math.abs(angle(b)) / D); if (b.fall) fell = b.fall; } return { deg: most, turned, lost: (v0 - speed(b)) * MPH, fell, end: Math.abs(angle(b)) / D, sw: switched(b) }; };
      const at = [0.04, 0.2, 0.4, 0.7, 1].map(x => squeeze(x));
      say(`R2 squeezed for a second at 30 mph: ${[0.04, 0.2, 0.4, 0.7, 1].map((x, k) => `${x} in, ${at[k].deg.toFixed(0)} degrees`).join('; ')}`);
      want(at[0].deg < 3 && at[1].deg > 10 && at[1].deg < 26 && at[2].deg > at[1].deg + 8 && at[3].deg > at[2].deg + 12 && at[4].deg > 70 && at[4].deg < 89, `R2 is not the size of the slide: ${at.map(a => a.deg.toFixed(0)).join(', ')}`);
      want(at.every(a => !a.fell && a.end < 4 && !a.sw), `a slide on R2 does not hook back up the way it went in: ${at.map(a => `${a.end.toFixed(0)} ${JSON.stringify(a.fell).slice(0, 60)} ${a.sw}`).join('; ')}`);
      const line = squeeze(0.4), carved = squeeze(0.4, 0.6);
      say(`R2 at 0.4 for a second: with the lean stick centred your way turns ${line.turned.toFixed(0)} degrees; leaned into it, ${carved.turned.toFixed(0)}`);
      want(line.turned < 16 && carved.turned > line.turned + 12, `a slide does not go where you lean: ${line.turned.toFixed(0)} degrees centred, ${carved.turned.toFixed(0)} leaned in`);
      { // Out of a carve (Finn, 2026-12-27: "you want to be able to do it from that compacted stance in the turn"): leaned over for 1.2 s, then R2 with the lean held for 1.2 s more.
        const from = r2 => { const b = boardAt(open, 0, 0, 0, 13.4, { board: 'downhill' }), st = {}; let chi = b.chi, turned = 0, deck = 0, fell = false; for (let t = 0; t < 2.4; t += DT) { step(b, { ...NONE, lean: 0.9, slide: trigger(st, t < 1.2 ? 0 : r2, 0.9, b) }, DT, open); const d = Math.atan2(Math.sin(b.chi - chi), Math.cos(b.chi - chi)); chi = b.chi; if (t >= 1.2) { turned += d / D; deck = Math.max(deck, angle(b) / D); } if (b.fall) fell = true; } return { turned, deck, fell }; };
        const none = from(0), light = from(0.3), half = from(0.6), full = from(1);
        say(`R2 out of a carve at 30 mph, lean held: no R2, your way turns ${none.turned.toFixed(0)} degrees in 1.2 s; 0.3 in, ${light.turned.toFixed(0)} (deck ${light.deck.toFixed(0)}); 0.6 in, ${half.turned.toFixed(0)} (deck ${half.deck.toFixed(0)}); right in, ${full.turned.toFixed(0)} (deck ${full.deck.toFixed(0)})`);
        want(!light.fell && !half.fell && !full.fell && light.turned > none.turned + 2 && half.turned > none.turned * 0.75 && full.turned < none.turned * 0.5 && light.deck > 15 && light.deck < 35,
          `a slide out of a carve does not carry the turn: ${none.turned.toFixed(0)} with none, ${light.turned.toFixed(0)}, ${half.turned.toFixed(0)}, ${full.turned.toFixed(0)} right in`);
      }
      const way = lean => { const b = boardAt(open, 0, 0, 0, 13.4, { board: 'downhill' }), st = {}; for (let t = 0; t < 0.6; t += DT) step(b, { ...NONE, lean, slide: trigger(st, 0.5, lean, b) }, DT, open); return angle(b); };
      want(Math.sign(way(0.5)) === -Math.sign(way(-0.5)) && Math.abs(way(0.5)) > 0.2 && Math.abs(way(-0.5)) > 0.2, 'R2 does not slide the way you lean');
    }
    // wet patches (Finn, 2026-12-27: "corner entry please, and wet patches"): the same hard turn that holds in the dry lets go in the wet, and the hill has some
    {
      const turn = road => { const b = newBoard(road, 20, 10); let loose = false, g = 0; for (let t = 0; t < 1.5; t += DT) { step(b, { ...NONE, lean: 1 }, DT, road); if (b.events.some(e => e.loose)) loose = true; g = Math.max(g, Math.hypot(b.ax, b.az) / 9.81); } return { loose, g }; };
      const dryT = turn(flat), wetT = turn({ ...flat, wetAt: () => 1 });
      say(`The lean stick right over at 22 mph: ${dryT.g.toFixed(2)} g in the dry${dryT.loose ? ', loose' : ''}; on a wet patch ${wetT.g.toFixed(2)} g${wetT.loose ? ' and the wheels let go' : ''}. The hill has ${hill.wet.length} wet patches, each in one lane`);
      want(!dryT.loose && wetT.loose && wetT.g < dryT.g - 0.1, `a wet patch does not cost grip: dry ${dryT.g.toFixed(2)} g, wet ${wetT.g.toFixed(2)} g${wetT.loose ? '' : ', never loose'}`);
      want(hill.wet.length >= 4 && hill.wet.every(w => w.b - w.a < 5) && hill.wetAt(hill.wet[0].s0 + 5, (hill.wet[0].a + hill.wet[0].b) / 2) === 1 && hill.wetAt(hill.wet[0].s0 + 5, hill.wet[0].a < -1 ? 2.5 : -2.5) === 0, 'the wet patches leave no dry lane, or are not there');
    }
    // the game's rails (railslide.js): an ollie beside one and it takes you, along it or square to it as the board lies; it ends, or you pop off
    const rails = land(() => 0, { GRINDS: [ready({ kind: 'rail', solid: true, w: 0.03, pts: [[8, 0.4, 0.4], [16, 0.4, 0.4]] })] });
    const grind = spin => { const b = boardAt(rails, 0, 0, Math.PI / 2, 5.5, { board: 'park' }); let popped = false; const seen = roll(rails, b, 4, (t, b) => { const pop = !popped && b.x > 6.6; if (pop) popped = true; return { ...NONE, crouch: b.x > 4 && !popped ? 1 : 0, pop, lean: b.air && !b.rail && Math.abs(b.turned) < 1.3 ? spin : 0 }; }); return seen.ev.find(e => e.railEnd)?.railEnd; };
    const along = grind(0), square = grind(1);
    say(`A rail 16 inches up, 26 ft long: an ollie on to it slides ${along ? (along.run * FT).toFixed(0) : 0} ft along it; turned in the air, ${square?.across ? `${(square.run * FT).toFixed(0)} ft square to it` : 'not square'}`);
    want(along && !along.across && along.run > 5, `an ollie beside a rail: ${along ? `${along.run.toFixed(1)} m` : 'not on it'}`);
    want(square && square.across && square.run > 4, `turned a quarter in the air on to a rail: ${square ? `${square.across ? 'square' : 'along'}, ${square.run.toFixed(1)} m` : 'not on it'}`);
  }
  // The parts you can buy (boardparts.js; Finn, 2026-12-28: "have boards and wheels and stuff you can buy"). A board as it came must be exactly the standard, and
  // no part, nor any wild mix of them, may bring the twitch back: that is held to the span of the four stock sets and to what a stock board does out of a slide.
  {
    const open = makeGround({ height: () => 0, surfaceAt: () => 'road', GRINDS: [], HALF: 1e5 }), steep = straight(16);
    const slid = (board, setup, wheels) => {      // R2 for a second at 30 mph, then nothing: how fast your way swings as it hooks up, and how far. (A mean of four slides: the fastest frame of one is luck)
      let swing = 0, far = 0, trace = '', fell = null;
      for (const r2 of [0.35, 0.5, 0.7, 1]) {
        const b = boardAt(open, 0, 0, 0, 13.4, { board, setup, wheels }), st = {}; let most = 0, was = 0;
        for (let t = 0; t < 2.2; t += DT) { step(b, { ...NONE, slide: trigger(st, t < 1 ? r2 : 0, 0, b) }, DT, open); if (t < 1) was = b.chi; else most = Math.max(most, Math.abs(b.turnRate) / D); trace += b.x.toFixed(6) + b.h.toFixed(6); }
        swing += most / 4; far += Math.abs(b.chi - was) / D / 4; fell ??= b.fall;
      }
      return { swing, far, trace, fell };
    };
    const kinds = ['downhill', 'cruiser', 'park'];
    // Pushing (Finn, 2026-12-31: "you should kind of like always be able to push"): held down from a stop, on each ground; and what the mountain board is for. docs/getting-about.md.
    { const on = (surface, grade, board, strong, secs = 20) => { const G = makeGround({ height: (x, z) => grade * z, surfaceAt: () => surface, GRINDS: [], HALF: 1e5 }); G.fat = !!BOARDS[board].fat; const b = boardAt(G, 0, 0, 0, 0, { board }); b.strong = strong; for (let t = 0; t < secs && !b.fall; t += DT) step(b, { ...NONE, push: true }, DT, G); return b.fall || b.falls ? NaN : speed(b) * Math.sign(b.vz) * MPH; };
      const road = on('road', 0, 'downhill'), strong = on('road', 0, 'downhill', [1.5, 1.1]), up = on('road', 0.1, 'downhill'), dirt = on('dirt', 0, 'downhill'), grass = on('grass', 0, 'cruiser'), fat = ['road', 'dirt', 'gravel', 'grass'].map(s => on(s, 0, 'mountain')), climb = on('grass', 0.1, 'mountain');
      say(`Pushing for 20 s: ${road.toFixed(0)} mph on the flat (${strong.toFixed(0)} with the strongest legs), ${up.toFixed(0)} up 10%, ${dirt.toFixed(0)} on dirt, the Cruiser ${grass.toFixed(0)} on grass; the mountain board ${fat.map(v => v.toFixed(0)).join(', ')} on road, dirt, gravel, grass, ${climb.toFixed(0)} up a 10% field`);
      want(road > 27 && road < 33 && strong > road + 2 && strong < 38 && up > 18, 'pushing on the road is not what it was made');
      want(dirt > 6 && grass > 1, 'small wheels cannot be pushed off the pavement, or pushing there throws you');
      want(fat[0] < road - 4 && fat[1] > dirt + 3 && fat.every((v, k) => !k || v < fat[k - 1] + 0.5) && fat[3] > 10 && climb > 6, `the mountain board's speeds are ${fat.map(v => v.toFixed(1))}, ${climb.toFixed(1)} uphill`); }
    for (const k of kinds) want(slid(k).trace === slid(k, {}).trace && changes(k, {}) === null, `${BOARDS[k].name}: a board with nothing bought on it does not ride as the standard`);
    const held = (board, setup, mph) => { const b = boardAt(open, 0, 0, 0, mph / MPH, { board, setup }); let loose = false; for (let t = 0; t < 1.5; t += DT) { step(b, { ...NONE, lean: 1 }, DT, open); if (b.events.some(e => e.loose)) loose = true; } return !loose; };
    const wobbles = (board, setup) => { const b = newBoard(steep, 20, 3, { board, setup }); for (let t = 0; t < 40 && !b.fall; t += DT) { step(b, NONE, DT, steep); if (b.shake > 0.3) return speed(b) * MPH; } return 99; };
    const wild = { downhill: [{ deck: 'rayne-libido', front: 'paris-50', rear: 'caliber-50', wheels: 'cuei-killers' }, { deck: 'landyachtz-evo', front: 'caliber-50', rear: 'rogue-30', wheels: 'speed-vent', bearings: 'bronson-g3' }, { front: 'rogue-30', rear: 'paris-50' }],
      cruiser: [{ deck: 'landyachtz-dinghy', front: 'paris-50', rear: 'paris-50', wheels: 'snakes', bearings: 'bronson-g3' }], park: [{ deck: 'powell-flight', front: 'independent-ti', rear: 'independent-ti', wheels: 'dragons', bearings: 'bronson-g3' }] };
    const stock = {}; let n = 0, worst = 0, shakes = 99;
    for (const k of kinds) for (const setup of [...PARTS.filter(p => p.kinds.includes(k)).map(p => p.slot === 'truck' ? { front: p.id, rear: p.id } : { [p.slot]: p.id }), ...wild[k]]) {
      const id = `${k}, ${Object.values(setup).join(' + ')}`, b = boardAt(open, 0, 0, 0, 10, { board: k, setup }), W = b.W, s = slid(k, setup), base = stock[k + b.wheels] ??= slid(k, null, b.wheels), shake = wobbles(k, setup); n++;
      worst = Math.max(worst, s.swing / base.swing); shakes = Math.min(shakes, shake);
      want(W.ease >= 0.9 && W.ease <= 2.8 && W.peak >= 5.5 * D - 1e-9 && W.peak <= 9 * D + 1e-9 && W.grip >= 0.9 && W.grip <= 1.67 && W.slide >= 0.52 && W.slide <= 0.65 * W.grip && W.roll >= 0.0085 && W.roll <= 0.022, `${id}: wheels outside the span the longboard was tuned in`);
      want(!s.fell && s.swing < base.swing * 1.25 && s.far < base.far + 2, `${id}: hooks up at ${s.swing.toFixed(0)} degrees a second and ${s.far.toFixed(0)} round, the stock board on such wheels at ${base.swing.toFixed(0)} and ${base.far.toFixed(0)}`);
      want([18, 40, 55].every(mph => held(k, setup, mph)), `${id}: the lean stick alone breaks the wheels loose`);
      want(shake >= 35, `${id}: wobbles stood up at ${shake.toFixed(0)} mph`);
    }
    say(`Parts to buy: ${PARTS.length}, tried in ${n} set-ups. The quickest hook-up is ${worst.toFixed(2)} times the stock board's on the same kind of wheel; the first wobble stood up at ${shakes.toFixed(0)} mph`);
    // buying and fitting
    const st = { caps: 20 }, got = [buy(st, 'stimulus'), buy(st, 'stimulus'), buy(st, 'kegel')];
    want(got.join() === 'got,have,caps' && st.caps === 3, `buying wheels: ${got.join()}, ${st.caps} caps left of 20`);
    want(fit(st, 'cruiser', 'wheels', 'stimulus') && !fit(st, 'park', 'wheels', 'stimulus') && !fit(st, 'downhill', 'wheels', 'kegel') && setupOf(st, 'cruiser').wheels === 'stimulus' && !Object.keys(setupOf(st, 'downhill')).length, 'a part goes on a board it does not fit, or before it is yours');
    fit(st, 'cruiser', 'wheels', null); want(!Object.keys(setupOf(st, 'cruiser')).length && !Object.keys(setupOf({}, 'park')).length, 'the wheels it came with do not go back on');
    want(new Set(PARTS.map(p => p.id)).size === PARTS.length && PARTS.every(p => p.price > 0 && p.says && p.kinds.length && (p.slot === 'truck' || SLOTS.some(s => s.id === p.slot))), 'a board part has no price, no words or nowhere to go');
  }
  return bad;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const bad = checkBoard(s => console.log(s));
  console.log(bad.length ? `\nFAILED (${bad.length}):\n  ${bad.join('\n  ')}` : '\nThe longboard rides as it is meant to.');
  process.exit(bad.length ? 1 : 0);
}
