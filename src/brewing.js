// The coffee things, set out by you with the camp stove (Finn, 2026-12-24: "put an AeroPress in the game in addition to that mocha pot
// that you have now. And, like, maybe a pour over"): the burner, the cook pot, a moka pot, a kettle, an AeroPress and a Hario V60, and
// how each brew goes, step by step. snacks.js has the rules and the length of each step (BREWERS); activities.js has your body do it.
// Everything is in the stove's own frame: metres, +y up, +z the way you faced when it was set out, +x your left. What you brew into
// stands on a round of wood between your feet (AT), a quarter bigger than life, as the stove is; sizes are the makers' where they give them.
import * as THREE from 'three';
import { merge, cyl, box, turned, shade, propMesh, dressProp } from './handheld.js';
import { BREWERS, brewStep } from './snacks.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), clamp = x => Math.max(0, Math.min(1, x)), smooth = x => { const u = clamp(x); return u * u * (3 - 2 * u); };
const STEEL = 0xc3c8ce, BLACK = 0x1b1c1f, WATER = 0x9fc7d6, COFFEE = 0x3b2414;
export const AT = [0.35, 0, -0.04], BIG = 1.25, ROUND = 0.16;       // where the mug stands from the stove, how much bigger than life, how tall the round of wood is
const BURNER = 0.105;                                               // the top of the burner
const facets = g => { const q = g.toNonIndexed(); g.dispose(); q.computeVertexNormals(); return q; };

// The AeroPress Original (aeropress.com): the chamber 4.75 in tall, 4.22 in across its foot; the plunger 5.26 in, 3.28 in across its top.
const CHAMBER = 0.12, PLUNGER = 0.134, SEAL = [0.107, 0.006];       // the seal's height in the chamber: just in, and pressed right down
const MUG = 0.09;                                                   // the mug's rim, which either one stands on

export function makeBrewKit(parent) {
  const paint = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
  const add = (parts, to, m = paint) => { const q = new THREE.Mesh(merge(parts), m); q.castShadow = true; to.add(q); return q; };
  const group = () => { const g = new THREE.Group(); parent.add(g); return g; };
  // The stove itself, one for each kind there is (fireside.js STOVES), all with their tops at BURNER; made when it is first set out.
  const RING = n => [...Array(n)].map((_, i) => i / n * Math.PI * 2), burners = {}, STOVE = {
    gas: () => [[cyl(0.09, 0.1, 0.1, 10), 0x888c90, 0, 0.05]],
    can: () => [[cyl(0.033, 0.03, 0.045, 14), 0xc62828, 0, 0.0225], [cyl(0.026, 0.033, 0.01, 14), 0xc9ced6, 0, 0.05], ...RING(3).flatMap(a => [[box(0.004, 0.1, 0.012).rotateY(a), 0x6b7078, 0.06 * Math.sin(a), 0.05, 0.06 * Math.cos(a)], [box(0.004, 0.004, 0.07).rotateY(a), 0x6b7078, 0.036 * Math.sin(a), 0.1, 0.036 * Math.cos(a)]])],
    twig: () => [[cyl(0.062, 0.075, 0.098, 14, true), 0x5b5f64, 0, 0.049], [cyl(0.058, 0.07, 0.02, 14), 0x2b2622, 0, 0.012], ...RING(5).map(a => [box(0.022, 0.03, 0.003).rotateY(a), 0x1b1c1f, 0.071 * Math.sin(a), 0.03, 0.071 * Math.cos(a)]), ...RING(3).map(a => [box(0.004, 0.012, 0.05).rotateY(a), 0x8d9399, 0.045 * Math.sin(a), 0.099, 0.045 * Math.cos(a)]),
      ...[0.4, 1.9, 3.8].map((a, i) => [cyl(0.004, 0.006, 0.13, 5).rotateX(Math.PI / 2 - 0.45).rotateY(a), i % 2 ? 0x6b4a2f : 0x59402a, 0.085 * Math.sin(a), 0.045, 0.085 * Math.cos(a)])],
    white: () => [[cyl(0.018, 0.018, 0.045, 12), 0xb98a35, 0, 0.045], [cyl(0.034, 0.02, 0.016, 14), 0x4b4f55, 0, 0.074], ...RING(3).flatMap(a => [[box(0.005, 0.005, 0.1).rotateY(a), 0x8d9399, 0.05 * Math.sin(a), 0.1, 0.05 * Math.cos(a)], [box(0.005, 0.1, 0.005), 0x8d9399, 0.1 * Math.sin(a), 0.05, 0.1 * Math.cos(a)]]),
      [cyl(0.034, 0.034, 0.15, 14), 0xa3261f, -0.2, 0.075, 0.02], [cyl(0.014, 0.03, 0.02, 12), 0xc9ced6, -0.2, 0.16, 0.02], [cyl(0.003, 0.003, 0.15, 6).rotateZ(Math.PI / 2), 0xb98a35, -0.1, 0.1, 0.01]],
  };
  const pot = add([[turned([[0.0001, 0], [0.078, 0], [0.08, 0.005], [0.08, 0.125], [0.0001, 0.125]], 16), 0x5b6066], [box(0.012, 0.008, 0.11), BLACK, 0, 0.1, -0.13]], parent);
  // A moka pot: eight-sided, waisted, a black handle and a knob on its lid.
  const moka = add([[facets(turned([[0.0001, 0], [0.055, 0], [0.057, 0.006], [0.046, 0.07], [0.044, 0.078]], 8)), STEEL], [cyl(0.0475, 0.0475, 0.012, 16), shade(STEEL, 0.75), 0, 0.079],
    [facets(turned([[0.043, 0.085], [0.058, 0.158], [0.0001, 0.176]], 8)), STEEL], [new THREE.ConeGeometry(0.02, 0.045, 3).rotateX(Math.PI).rotateY(Math.PI / 2), STEEL, 0.053, 0.14],
    [cyl(0.006, 0.009, 0.02, 8), BLACK, 0, 0.184], [box(0.05, 0.014, 0.016), BLACK, -0.075, 0.152], [box(0.014, 0.075, 0.016).rotateZ(0.12), BLACK, -0.099, 0.115]], parent);
  pot.position.y = moka.position.y = BURNER;
  // The skillet and the stew pot (fireside.js PANS), and what is in them.
  let pans = null;
  const panKit = () => pans ??= {
    skillet: add([[turned([[0.0001, 0], [0.085, 0], [0.105, 0.032], [0.101, 0.032], [0.082, 0.006], [0.0001, 0.006]], 20), 0x26282b], [box(0.024, 0.012, 0.13), 0x26282b, 0, 0.026, -0.165], [new THREE.SphereGeometry(1, 10, 6).scale(0.026, 0.012, 0.066), 0xc98a3c, 0.01, 0.015, 0], [new THREE.ConeGeometry(0.02, 0.035, 4).rotateX(Math.PI / 2).scale(1, 0.4, 1), 0xb87a30, 0.01, 0.014, -0.078]], parent),
    stew: add([[turned([[0.0001, 0], [0.115, 0], [0.12, 0.008], [0.12, 0.13], [0.128, 0.134], [0.116, 0.134], [0.114, 0.01], [0.0001, 0.01]], 22), 0x2c4a63], [cyl(0.115, 0.115, 0.003, 20), 0x9a5a2c, 0, 0.1], ...RING(5).map((a, i) => [new THREE.SphereGeometry(0.014, 6, 5).scale(1, 0.5, 1), [0xd9782e, 0xe8cf8f, 0x6fa84a][i % 3], 0.06 * Math.sin(a), 0.101, 0.06 * Math.cos(a)]), ...[-1, 1].map(s => [new THREE.TorusGeometry(0.022, 0.006, 6, 10).rotateX(Math.PI / 2), 0x2c4a63, s * 0.135, 0.105])], parent),
  };
  // The copper pot, down in a heap of hot sand between your feet: a wide foot, a narrow neck, tinned inside, a long handle, and the foam.
  const dune = add([[turned([[0.0001, 0.05], [0.09, 0.048], [0.17, 0.022], [0.26, 0.001]], 16), 0xd9a066], ...[0, 1, 2, 3, 4].map(i => [new THREE.TorusGeometry(0.075 + i * 0.012, 0.004, 4, 20).rotateX(Math.PI / 2), i % 2 ? 0xc98f55 : 0xe2ad75, 0, 0.049 - i * 0.004])], parent);
  const copper = add([[turned([[0.0001, 0], [0.05, 0], [0.056, 0.012], [0.05, 0.05], [0.034, 0.078], [0.044, 0.098], [0.041, 0.098], [0.031, 0.078], [0.0001, 0.074]], 20), 0xb8622f], [cyl(0.0575, 0.0575, 0.005, 20), 0xd98a4a, 0, 0.014], [cyl(0.006, 0.008, 0.2, 8).rotateX(Math.PI / 2 - 0.35), 0x5a3a22, 0, 0.125, -0.13], [box(0.014, 0.02, 0.012), 0xb8622f, 0, 0.092, -0.044]], parent);
  const foam = add([[new THREE.SphereGeometry(1, 12, 6).scale(0.04, 0.02, 0.04), 0x9a6a3c]], parent);
  // The kettle, its thin spout to your left and its handle to your right.
  const spout = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(0.055, 0.022, 0), V(0.095, 0.03, 0), V(0.105, 0.085, 0), V(0.125, 0.118, 0), V(0.148, 0.116, 0)]), 14, 0.006, 7);
  const loop = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(-0.045, 0.1, 0), V(-0.095, 0.112, 0), V(-0.118, 0.085, 0), V(-0.112, 0.03, 0)]), 10, 0.008, 7);
  const kettle = add([[turned([[0.0001, 0], [0.07, 0], [0.072, 0.006], [0.05, 0.098], [0.0001, 0.108]], 18), STEEL], [cyl(0.009, 0.007, 0.018, 10), BLACK, 0, 0.115], [spout, STEEL], [loop, BLACK]], parent);
  const SPOUT = V(0.148, 0.116, 0), HANDLE = V(-0.118, 0.08, 0);

  const place = group(); place.position.set(...AT);                 // what is brewed into
  add([[cyl(0.125, 0.13, ROUND - 0.004, 14), 0x6d4c33, 0, ROUND / 2 - 0.002], [cyl(0.115, 0.115, 0.004, 14), 0xc9a272, 0, ROUND - 0.002]], place);
  const top = new THREE.Group(); top.position.y = ROUND; top.scale.setScalar(BIG); place.add(top);
  const mug = propMesh(); mug.position.y = 0.045; top.add(mug);
  const clear = new THREE.MeshLambertMaterial({ vertexColors: true, transparent: true, opacity: 0.42, side: THREE.DoubleSide, depthWrite: false });
  // The AeroPress, on the mug: a smoky clear chamber on a six-sided foot, the black cap under it, the plunger with its rubber seal.
  const press = new THREE.Group(); press.position.y = MUG; top.add(press);
  add([[cyl(0.0335, 0.0325, CHAMBER, 18, true), 0x6b7078, 0, CHAMBER / 2]], press, clear);
  add([[cyl(0.0535, 0.0535, 0.005, 6), 0x565b63, 0, 0.0025], [cyl(0.036, 0.034, 0.012, 14), BLACK, 0, -0.006], ...[1, 2, 3, 4].map(i => [box(0.012, 0.0012, 0.0012), 0xe8c65a, 0, 0.02 + i * 0.021, 0.0337])], press);
  const slurry = add([[cyl(0.031, 0.031, 1, 16), COFFEE, 0, 0.5]], press);
  const plunger = add([[cyl(0.0305, 0.0305, 0.014, 16), 0x2a2b2f, 0, 0.007], [cyl(0.0285, 0.0285, PLUNGER - 0.018, 16), 0x7a8088, 0, 0.014 + (PLUNGER - 0.018) / 2], [cyl(0.0417, 0.0417, 0.005, 18), 0x565b63, 0, PLUNGER - 0.0025]], top);
  const paddle = add([[box(0.009, 0.15, 0.003), BLACK, 0, 0.075], [box(0.018, 0.04, 0.003), BLACK, 0, 0.02]], top);
  // The V60, on the mug: a white porcelain cone (60 degrees, hence its name) on a saucer foot, a paper in it, the grounds in that.
  const cone = new THREE.Group(); cone.position.y = MUG; top.add(cone);
  add([[cyl(0.052, 0.05, 0.005, 20), 0xf4f3ee, 0, 0.0025], [turned([[0.012, 0.005], [0.058, 0.085], [0.06, 0.085], [0.017, 0.005]], 22), 0xf4f3ee], [new THREE.TorusGeometry(0.02, 0.005, 6, 12, Math.PI).rotateZ(Math.PI / 2), 0xf4f3ee, -0.044, 0.045],
    [turned([[0.0125, 0.01], [0.0615, 0.095], [0.0625, 0.095]], 22), 0xe9dcc3]], cone);
  const bed = add([[cyl(1, 0.6, 0.004, 20), 0x2c1a0e]], cone);
  const stream = new THREE.Mesh(new THREE.CylinderGeometry(0.0032, 0.0022, 1, 7), new THREE.MeshLambertMaterial({ color: WATER })); parent.add(stream);

  // A hand mill (roasts.js MILLS), held up over the mug by its middle, its crank going round on top.
  const mill = new THREE.Group(), crank = new THREE.Group(); parent.add(mill); mill.add(crank); mill.visible = false; mill.scale.setScalar(BIG);
  let millIs = null;
  function dressMill(M) {
    if (millIs === M) return; millIs = M;
    for (const g of [mill, crank]) for (const q of [...g.children]) if (q.isMesh) { q.geometry.dispose(); g.remove(q); }
    add([[cyl(0.024, 0.024, 0.075, 18), M.color, 0, -0.045], [cyl(0.0252, 0.0252, 0.05, 18), shade(M.color, 0.7), 0, 0.018], [cyl(0.0245, 0.0245, 0.004, 18), STEEL, 0, 0.045]], mill);
    crank.position.y = 0.047;
    add([[cyl(0.004, 0.004, 0.02, 8), STEEL, 0, 0.01], [box(0.085, 0.004, 0.012), STEEL, 0.036, 0.021], [cyl(0.0035, 0.0035, 0.02, 8), STEEL, 0.074, 0.032], [turned([[0.0001, 0], [0.008, 0.002], [0.011, 0.014], [0.007, 0.024], [0.0001, 0.026]], 12), M.knob, 0.074, 0.036]], crank);
  }
  const out = { say: '', lean: 0, 1: { at: V(0, 0, 0), w: 0 }, [-1]: { at: V(0, 0, 0), w: 0 }, hot: V(0, 0.25, 0), pouring: false, pressing: false };
  const inTop = (x, y, z) => V(AT[0] + x * BIG, ROUND + y * BIG, AT[2] + z * BIG);      // a place by the mug, in the stove's frame
  const q = V(0, 0, 0), off = V(0, 0, 0), Z = V(0, 0, 1);
  // The kettle on the burner (up 0) or with its spout over `to` (up 1), tipped by `tip`.
  function carry(up, to, tip) {
    kettle.rotation.z = -tip;
    off.copy(SPOUT).applyAxisAngle(Z, -tip);
    kettle.position.set(0, BURNER, 0).lerp(q.copy(to).sub(off), up);
    kettle.position.y += 0.07 * Math.sin(Math.PI * up);
    out[-1].at.copy(HANDLE).applyAxisAngle(Z, -tip).add(kettle.position);
  }
  function pour(on, y) {                                            // from the spout down to y
    stream.visible = out.pouring = on;
    if (!on) return;
    const s = off.copy(SPOUT).applyAxisAngle(Z, kettle.rotation.z).add(kettle.position), h = Math.max(0.01, s.y - y);
    stream.scale.set(1, h, 1); stream.position.set(s.x, s.y - h / 2, s.z);
  }
  const fillMug = left => dressProp(mug, 'coffee', kit.mug, left);

  const kit = {
    pan: null,                                                       // what a meal is in: 'skillet', 'stew', or the pot
    // Which stove stands there; null: none, a pan stood in the fire.
    burner(id = 'gas') { if (id) { id = STOVE[id] ? id : 'gas'; burners[id] ??= add(STOVE[id](), parent); } for (const k in burners) burners[k].visible = k === id; },
    mug: 'stove',                                                    // which mug is brewed into (handheld.js kindOf)
    // What stands on the stove and by it: a brewer (BREWERS), or a meal in the pot.
    show(what = 'coffee') {
      const by = what === 'aeropress' || what === 'pourover';
      const pan = !BREWERS[what] && kit.pan; if (pan) panKit(); if (pans) for (const k in pans) { pans[k].visible = k === pan; pans[k].position.y = BURNER; }
      pot.visible = !BREWERS[what] && !pan; moka.visible = what === 'coffee'; kettle.visible = place.visible = by;
      press.visible = plunger.visible = what === 'aeropress'; cone.visible = what === 'pourover'; paddle.visible = stream.visible = false;
      mug.visible = true; top.position.y = ROUND; dune.visible = copper.visible = foam.visible = what === 'copper'; if (what === 'copper') { place.visible = true; press.visible = cone.visible = kettle.visible = false; kit.pose(what, 0, 0); }
      out[1].w = out[-1].w = out.lean = 0; out.pouring = out.pressing = false; out.hot.set(0, 0.25, 0);
      mill.visible = false;
      if (by) kit.pose(what, 0, 0);
    },
    // A brew `u` of the way through (0 to 1), t seconds in. { say, lean, hot, pouring, pressing, 1 and -1: the left and right hand's
    // { at, w } }: where it is and how far it has gone there from your lap.
    pose(what, u, t) {
      const [step, f] = brewStep(what, u), R = out[-1], L = out[1], aero = what === 'aeropress';
      out.say = BREWERS[what].steps.find(q => q[0] === step)[2];
      R.w = L.w = 0; paddle.visible = false; out.pressing = false; out.hot.set(0, 0.25, 0);
      if (what === 'copper') {                                      // round and round, sinking; then the foam up in the neck; then up and out and over the cup
        const down = step === 'bury' ? smooth(f) : 1, up = step === 'lift' ? smooth(f / 0.35) : 0, a = t * 5, r = step === 'bury' ? 0.02 * (1 - f) : 0, over = inTop(-0.02, MUG + 0.05, 0);
        copper.position.set(r * Math.cos(a), 0.055 - 0.04 * down, r * Math.sin(a)).lerp(over, up); copper.rotation.set(0, 0, step === 'lift' ? -1.1 * smooth((f - 0.35) / 0.25) * (1 - smooth((f - 0.85) / 0.15)) : 0);
        const rise = step === 'rise' ? smooth(f) : step === 'lift' ? 1 - smooth((f - 0.3) / 0.4) : 0; foam.visible = rise > 0.02; foam.position.copy(copper.position).y += 0.078 + 0.018 * rise; foam.scale.set(1, 0.3 + 0.9 * rise, 1);
        R.at.copy(copper.position).add(q.set(0, 0.15, -0.2)); R.w = step === 'bury' ? smooth(f / 0.12) : step === 'lift' ? 1 - smooth((f - 0.92) / 0.08) : 1; out.hot.copy(copper.position).y += 0.12; pour(false);
        fillMug(step === 'lift' ? smooth((f - 0.5) / 0.35) : 0); out.lean = R.w; return out;
      }
      carry(0, q, 0); pour(false);
      let water = 0, seal = null, cup = 0;                          // how full the chamber or cone is, where the plunger is (null: put by), and the mug
      if (aero) {
        const mouth = inTop(0, MUG + CHAMBER + 0.03, 0);
        if (step === 'pour') {
          const up = smooth((f - 0.12) / 0.22) * (1 - smooth((f - 0.72) / 0.18)), tip = 0.6 * smooth((f - 0.3) / 0.08) * (1 - smooth((f - 0.68) / 0.07));
          carry(up, mouth, tip); R.w = smooth(f / 0.12) * (1 - smooth((f - 0.9) / 0.1));
          water = smooth((f - 0.36) / 0.34); pour(f > 0.36 && f < 0.7, inTop(0, MUG + 0.01 + 0.085 * water, 0).y);
        } else if (step === 'stir') {
          const into = smooth(f / 0.2) * (1 - smooth((f - 0.85) / 0.15)), a = t * 9;
          water = 1; paddle.visible = into > 0.05;
          paddle.position.set(0.014 * Math.cos(a), MUG + 0.02 + 0.13 * (1 - into), 0.014 * Math.sin(a)); paddle.rotation.set(0.1 * Math.sin(a), a, -0.1 * Math.cos(a));
          R.at.copy(inTop(paddle.position.x * 1.4, paddle.position.y + 0.155, paddle.position.z * 1.4)); R.w = into;
        } else if (step === 'steep') {
          const go = smooth((f - 0.2) / 0.5);
          water = 1; seal = go; L.w = smooth(f / 0.2); R.w = smooth((f - 0.7) / 0.3);
        } else if (step === 'press') {
          const p = smooth(f / 0.85); water = 1 - p; seal = 1 + p; cup = p; out.pressing = f < 0.85;
          L.w = R.w = 1 - smooth((f - 0.9) / 0.1);
        }
        // Put by on the wood, then over the chamber and in, then down it.
        const y = seal == null ? 0 : seal <= 1 ? 0.27 * Math.sin(Math.PI * Math.min(1, seal * 0.75)) * (1 - seal) + (MUG + SEAL[0]) * seal : MUG + SEAL[0] + (SEAL[1] - SEAL[0]) * (seal - 1);
        const by = 1 - Math.min(1, seal ?? 0); plunger.position.set(0.05 * by, y, -0.068 * by);
        if (seal != null) { const at = inTop(plunger.position.x, y + PLUNGER + 0.02, plunger.position.z); L.at.copy(at).x += 0.025; if (step !== 'steep' || f > 0.7) R.at.copy(inTop(0, MUG + SEAL[0] + PLUNGER + 0.02, 0)).setY(at.y).x -= 0.025; }
        slurry.scale.y = Math.max(0.0001, 0.088 * water); slurry.visible = water > 0.01; slurry.position.y = 0.004;
        if (water > 0 || cup > 0) out.hot.copy(inTop(0, MUG + CHAMBER, 0));
      } else {
        const wet = step === 'heat' ? 0 : 1, a = t * 3.2, r = step === 'pour' ? 0.006 + 0.022 * (0.5 - 0.5 * Math.cos(t * 0.9)) : 0.008;
        const over = inTop(r * Math.cos(a), MUG + 0.15, r * Math.sin(a));
        if (step === 'bloom') {                                     // a little water to wet the grounds, then held while they swell
          carry(smooth((f - 0.12) / 0.24), over, 0.6 * smooth((f - 0.34) / 0.06) * (1 - smooth((f - 0.6) / 0.08)) + 0.12);
          R.w = smooth(f / 0.12); water = 0.22 * smooth((f - 0.4) / 0.25);
          pour(f > 0.4 && f < 0.63, inTop(0, MUG + 0.05, 0).y);
        } else if (step === 'pour') {                               // round and round, from the middle out and back
          carry(1 - smooth((f - 0.84) / 0.12), over, 0.12 + 0.48 * smooth(f / 0.06) * (1 - smooth((f - 0.78) / 0.06)) - 0.12 * smooth((f - 0.84) / 0.12));
          R.w = 1 - smooth((f - 0.96) / 0.04); water = 0.22 + 0.63 * smooth(f / 0.35); cup = 0.75 * clamp((f - 0.06) / 0.94);
          pour(f > 0.05 && f < 0.8, inTop(0, MUG + 0.05 + 0.03 * water, 0).y);
        } else if (step === 'drip') { water = 0.85 * (1 - f); cup = 0.75 + 0.25 * f; }
        const y = 0.038 + 0.04 * water; bed.position.y = y; bed.scale.set((0.0125 + (y - 0.01) * 0.576) * 0.97, 1, (0.0125 + (y - 0.01) * 0.576) * 0.97);
        if (wet) out.hot.copy(inTop(0, MUG + 0.09, 0));
      }
      fillMug(cup);
      out.lean = Math.max(L.w, R.w);
      return out;
    },
    // Turning the mill M, u of the way through (0 to 1), before the brew: the left hand round it, the right on the knob.
    grind(M, u) {
      const R = out[-1], L = out[1], on = smooth(u / 0.12) * (1 - smooth((u - 0.92) / 0.08)), a = u * M.turns * Math.PI * 2;
      dressMill(M); mill.visible = u < 1;
      mill.position.copy(inTop(0, MUG + 0.17, 0)); mill.rotation.z = 0.05 * Math.sin(a); crank.rotation.y = -a;
      L.at.copy(mill.position).add(q.set(0.03, -0.03, 0)); R.at.copy(mill.position).add(q.set(Math.cos(a) * 0.074 * BIG, 0.13, Math.sin(a) * 0.074 * BIG));
      L.w = R.w = out.lean = on; out.pouring = out.pressing = stream.visible = false; out.say = 'grinding the beans'; out.hot.set(0, 0.25, 0);
      return out;
    },
    // The mug picked up: what stood on it is set down on the wood.
    done() { mug.visible = false; top.position.y = ROUND - MUG * BIG; },
    out,
  };
  kit.show();
  kit.burner();
  return kit;
}
