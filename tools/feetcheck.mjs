// Feet that stay where they are stood: on a board both soles flat on the deck and not slipping, and on skis each ski going where it points while skating.
// node tools/feetcheck.mjs prints the numbers; check.mjs runs it. (Finn, 2026-12-28: "keep the feet on the board better ... same for skate skiing")
import { fileURLToPath } from 'node:url';
import { registerHooks } from 'node:module';

const IN = 39.37, MPH = 2.237, DT = 1 / 60;

export async function checkFeet(say = () => {}) {
  registerHooks({ resolve: (s, c, next) => s === 'three' ? { url: new URL('../vendor/three.module.js', import.meta.url).href, shortCircuit: true } : next(s, c) });
  const T = await import('../vendor/three.module.js'), { newBoard, step } = await import('../src/board.js'), { buildRider, buildBoard, poseAll } = await import('../src/boardlook.js'), { makeHill } = await import('../src/boardhill.js');
  const { newSkier, stepSki } = await import('../src/ski.js'), { createSkiMesh } = await import('../src/skiMesh.js'), bad = [];

  // On the board: a flat straight road with no end.
  const flat = { ...makeHill(), length: 1e6, start: 0, finish: 1e9, at: s => ({ x: 0, y: 0, z: s, h: 0, g: 0, k: 0, bank: 0, gradeRate: 0 }), find: (x, z) => ({ s: z, side: x, d: x }), wet: () => 0, haySide: () => 0 };
  const NONE = { lean: 0, slide: 0, tuck: 0, brake: 0, push: false, crouch: 0, press: 0 };
  // What is done, and which foot is off the deck in it.
  const moves = { riding: () => ({}), carving: t => ({ lean: 0.8 * Math.sin(2 * t) }), sliding: t => t % 3 > 1 && t % 3 < 1.8 ? { slide: 0.6, lean: 0.5 } : {}, 'a tuck': t => ({ tuck: t > 0.5 ? 1 : 0 }), 'a manual': t => ({ press: t > 0.5 ? -1 : 0 }), 'an ollie': t => ({ crouch: t % 2 > 1 && t % 2 < 1.4 ? 1 : 0, pop: Math.abs(t % 2 - 1.4) < 0.009 }), pushing: t => ({ push: t % 6 < 4 }) };
  for (const kind of ['downhill', 'cruiser', 'park']) for (const [name, plan] of Object.entries(moves)) {
    const b = newBoard(flat, 0, name === 'pushing' ? 0 : 9, { board: kind }), board = buildBoard(kind), rider = buildRider(null), v = new T.Vector3(); let arm = 0, held = null, sunk = 0, off = 0, slip = 0, jump = 0, last = null;
    for (let f = 0; f < 420; f++) {
      step(b, { ...NONE, ...plan(f * DT) }, DT, flat); b.events.length = 0; poseAll(rider, board, b, flat, DT);
      if (f < 20 || b.fall || rider.userData.look.down > 0.01) { last = held = null; continue; }
      board.updateMatrixWorld(true); rider.updateMatrixWorld(true); const inv = board.matrixWorld.clone().invert();
      const now = rider.userData.limbs.map(l => [0.13, -0.06].map(z => l.shoe.localToWorld(v.set(0, 0, z)).applyMatrix4(inv).clone()));   // the ball and the heel, as the deck sees them
      now.forEach(([ball, heel], i) => {
        if (last) jump = Math.max(jump, ball.distanceTo(last[i][0]));
        if (name === 'pushing' && i === 0) return;
        if (!b.air) { sunk = Math.max(sunk, -Math.min(ball.y, heel.y)); off = Math.max(off, ball.y); }
        if (last) slip = Math.max(slip, Math.hypot(ball.x - last[i][0].x, ball.z - last[i][0].z));
      });
      const hands = rider.userData.limbs.map(l => l.hand.position.clone().applyMatrix4(inv)); if (held && !b.air) hands.forEach((h, i) => { arm = Math.max(arm, h.distanceTo(held[i])); }); held = hands;
      last = now;
    }
    say(`${kind}, ${name}: soles ${(sunk * IN).toFixed(1)} in into the deck, ${(off * IN).toFixed(1)} off it, slipping ${(slip * IN).toFixed(2)} a frame; the quickest foot ${(jump * IN).toFixed(1)}, hand ${(arm * IN).toFixed(1)}`);
    if (arm * IN > 6) bad.push(`${kind}, ${name}: a hand moves ${(arm * IN).toFixed(1)} in in one frame`);
    // The back foot steps to the tail for a pop or a manual, and turns on its ball in a push. In a tuck it is up on its toes.
    if (sunk * IN > 0.3 || off * IN > 3 || slip * IN > (name === 'a manual' || name === 'an ollie' ? 0.9 : 0.25) || jump * IN > 8) bad.push(`${kind}, ${name}: a foot is ${(sunk * IN).toFixed(1)} in into the deck, ${(off * IN).toFixed(1)} off it, slips ${(slip * IN).toFixed(2)} and jumps ${(jump * IN).toFixed(1)}`);
  }

  // On skis: skating from standing, at speed, up a hill and backwards. A ski on the snow runs along itself, a boot has its foot in it, and a pole is stuck in the snow each stride.
  for (const [name, slope, from, back] of [['from standing', 0, 0], ['at speed', 0, 6], ['up a hill', -0.15, 1], ['switch', 0, 5, true]]) {
    const world = { height: (x, z) => -slope * z, surfaceAt: () => 'dirt', blocked: () => null, HALF: 1e5, GRINDS: [], onDeck: () => false }, s = newSkier(0, 0, 0, world), skis = createSkiMesh({ scene: new T.Scene(), who: () => null, world });
    s.vz = from; s.still = false; if (back) s.back = true; let gap = 0, side = 0, n = 0, last = null;
    for (let f = 0; f < 420; f++) {
      stepSki(s, { steer: 0, tuck: 1 }, DT, world); const feet = skis.pose(s, DT);
      if (f < 30) continue;
      const now = feet.map((o, i) => { gap = Math.max(gap, o.p.clone().addScaledVector(o.up, 0.145).addScaledVector(o.f, -0.06).distanceTo(skis.joints[i ? 'footL' : 'footR'])); return { p: o.p.clone(), on: o.p.y - world.height(o.p.x, o.p.z) < 0.03 }; });
      if (last) now.forEach((o, i) => { if (o.on && last[i].on) { const F = feet[i].f, l = Math.hypot(F.x, F.z); side += Math.abs(((o.p.x - last[i].p.x) * F.z - (o.p.z - last[i].p.z) * F.x) / l) / DT; n++; } });
      last = now;
    }
    say(`skating ${name}: ${(Math.hypot(s.vx, s.vz) * MPH).toFixed(0)} mph after 7 s, a ski on the snow going sideways at ${(side / n * MPH).toFixed(2)} mph on average, a foot at most ${(gap * IN).toFixed(1)} in out of its boot`);
    if (side / n * MPH > 0.5 || gap * IN > 0.5) bad.push(`skating ${name}: skis go sideways at ${(side / n * MPH).toFixed(1)} mph, a foot is ${(gap * IN).toFixed(1)} in out of its boot`);
  }
  return bad;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const bad = await checkFeet(s => console.log(s));
  console.log(bad.length ? `\nFAILED (${bad.length}):\n  ${bad.join('\n  ')}` : '\nFeet stay where they are stood.');
  process.exit(bad.length ? 1 : 0);
}
