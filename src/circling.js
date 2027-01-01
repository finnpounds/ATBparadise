// The kendama circle, drawn and run (Finn, 2026-12-24: "The kendama circle is really, really good"): while you play, whoever is about
// comes over one at a time, stands in a ring with you and plays, each in their own time. What they play and when is in circle.js.
//
//   circle.frame(dt, { at, facing, k, input, events })   your own game's frame (activities.js): who comes next, the beat, the sounds.
//                                                        Returns { facing: the way to turn, or null; pop: words to show, or '' }
//   circle.dress(r, want, me)     what a rider in it does with their body, laid over what main.js had for them
//   circle.stand(who, want, dt)   the same for someone who stands about (a local, somebody who wants a bike): true if they are in it
//   ... with game: something else than the kendama, played in the same ring (pocketPlay.js, the footbag): { own: how much of it you have done, says, body(m, want, k, dt) }
//   circle.end()                  you put yours away: so do they, and each goes back to what they were at
//
// People come from the hangout you are at first, then whoever stands or rides by. Where there is a fire they stay in the ring round it.
import * as THREE from 'three';
import { createCircle } from './circle.js';
import { createFilmPhone, HOLD } from './filmphone.js';
import { HAND, kenModel, kenPose, kenEvent, poseKen, hangString, knock, fromFeet } from './kenMesh.js';
import { dice } from './filming.js';
import { act } from './peopleMesh.js';
import * as world from './world.js';

const MOST = 6;                                    // people with you at once
const R = 2, SLOTS = [0, 0.66, -0.66, 1.32, -1.32, 1.98, -1.98];   // the ring's radius, m; where they stand round it, radians from straight across, the ones you see first
const COMES = 16, CALLED = 40, BY = 2;             // m: who walks over, who pulls over off the trail; and how many of those
const FIRST = 1.2, NEXT = [3.5, 6];                // seconds till somebody comes once you have it going, and from one to the next
const TAMAS = [0x2f6fb0, 0xe0a526, 0x3f8f5a, 0xe5e1d6, 0x7a4fa3, 0xd9642c, 0x1f2937];
const SAYS = {
  join: ['Room for one more?', "Ha, hang on, I've got mine on me.", 'Oh, we are doing this.', 'Do not stop. I am coming in.', 'I heard that from over there.', 'Okay, okay. Make some room.'],
  copy: ['Ooh. I want that one.', 'That one. Let me try that.', 'I am having that.', 'Hang on. Like this?'],
  film: ['Doubles! Hold still, I am filming.', 'Okay, doubles. Rolling.', 'Get in close, you two. Doubles.'],
  got: ['Got it! That is the clip.', 'One big clack. Love that.', 'Yes! Both of you!'],
  again: ['So close. Keeping it anyway.', 'Ha, who was that?'],
  locked: ['You are locked in.', 'Nobody blink.', 'I could do this all day.'],
  end: ['That was so good.', 'Same again tomorrow?', 'My wrist. Worth it.', 'Best part of my day, that.'],
};
const pick = list => list[Math.floor(Math.random() * list.length)];
const turn = a => Math.atan2(Math.sin(a), Math.cos(a));

// film: filmgame.js (who is being filmed puts that down first). about: main.js: { riders: [riders.js riders], hang(r, [x, z]), leave(r), busy(r),
// fire(x, z): { at: [x, z], logs: [[x, z, yaw]] } or null, music(x, z): { beats, period } or null }.
export function createCircling({ scene, camera, sound, toast, talked, film, about }) {
  const seen = new Map();                          // people who stand about, seen this last moment: who -> when (stand)
  const models = [], off = [];                     // kendamas made; passers-by about to ride on: { r, at }
  let G = null, step = 0, phone = null;
  const now = () => performance.now() / 1000;
  const model = i => models.find(m => !m.of) ?? models[models.push(kenModel(TAMAS[i % TAMAS.length])) - 1];

  // ---- Where they stand ----
  function free(x, z, y0, fire) {
    const y = world.height(x, z);
    if (Math.abs(y - y0) > 0.5 || world.surfaceAt(x, z) === 'water' || world.walkBlocked(x, z, y)) return false;
    if (!fire) return true;
    return Math.hypot(fire.at[0] - x, fire.at[1] - z) > 1.2 && !(fire.logs ?? []).some(([lx, lz, a]) => { const dx = x - lx, dz = z - lz; return Math.abs(dx * Math.sin(a) + dz * Math.cos(a)) < 1 && Math.abs(dx * Math.cos(a) - dz * Math.sin(a)) < 0.35; });
  }
  // The ring: in front of you if there is room, or turned to where there is, and rather toward the people about.
  function lay(at, facing, folk) {
    const fire = about().fire(at.x, at.z);
    let best = null, most = -Infinity;
    for (const by of [0, 0.45, -0.45, 0.9, -0.9, 1.5, -1.5, 2.2, -2.2, Math.PI]) {
      const f = facing + by, x = at.x + Math.sin(f) * R, z = at.z + Math.cos(f) * R;
      const slots = SLOTS.map(a => [x + Math.sin(f + a) * R, z + Math.cos(f + a) * R]).filter(([sx, sz]) => free(sx, sz, at.y, fire));
      let score = slots.length - 0.5 * Math.abs(by);
      for (const p of folk.slice(0, 5)) score += 0.4 * Math.cos(Math.atan2(p.x - at.x, p.z - at.z) - f);
      if (fire && Math.hypot(fire.at[0] - x, fire.at[1] - z) > 1 && Math.hypot(fire.at[0] - x, fire.at[1] - z) < R + 1) score -= 1.5;     // round the fire, or clear of it
      if (score > most) { most = score; best = { x, z, f, slots, fire }; }
    }
    return best;
  }
  function slotFor(p) {
    const O = G.ring, taken = [...G.in.values()].map(m => m.slot), room = ([x, z]) => taken.every(t => Math.hypot(t[0] - x, t[1] - z) > 0.85);
    // Already stood about there: they stay where they are.
    const d = Math.hypot(p.x - O.x, p.z - O.z), side = Math.abs(turn(Math.atan2(p.x - G.at.x, p.z - G.at.z) - O.f)), own = [p.x, p.z];
    if (d > R - 0.5 && d < R + 0.7 && side < 0.95 && Math.hypot(p.x - G.at.x, p.z - G.at.z) > 1.3 && room(own) && free(...own, G.at.y, O.fire)) return own;
    const cost = s => O.slots.indexOf(s) * 0.7 + Math.hypot(s[0] - p.x, s[1] - p.z) * 0.4;
    return O.slots.filter(room).sort((a, b) => cost(a) - cost(b))[0] ?? null;
  }
  // The next bit of the way there: straight, or round the outside when that would be through the middle of it (or the fire).
  function toward([x, z], [sx, sz]) {
    const O = G.ring, dx = sx - x, dz = sz - z, l = dx * dx + dz * dz || 1, u = Math.max(0, Math.min(1, ((O.x - x) * dx + (O.z - z) * dz) / l));
    if (Math.hypot(x + dx * u - O.x, z + dz * u - O.z) > 1.1 || l < 1) return [sx, sz];
    const a = Math.atan2(x - O.x, z - O.z), to = turn(Math.atan2(sx - O.x, sz - O.z) - a), b = a + Math.sign(to) * Math.min(0.5, Math.abs(to));
    return [O.x + Math.sin(b) * (R + 0.9), O.z + Math.cos(b) * (R + 0.9)];
  }

  // ---- Who comes ----
  const here = r => r.at && !r.at.roll && !r.at.leaving && r.at.off >= 1;
  function candidates(at) {
    const A = about(), out = [], t = now();
    for (const r of A.riders) {
      if (G?.in.has(r.id) || r.broken || r.group || r.race || r.quest || A.busy(r)) continue;
      if (r.at) {
        if (!here(r) || r.at.dance || r.at.raced || r.at.hub === 'swap' || r.at.hub === 'show' || !['hang', 'kendama', 'coffee'].includes(r.at.venue)) continue;
        const [x, z] = r.at.walk, d = Math.hypot(x - at.x, z - at.z);
        if (d < COMES) out.push({ id: r.id, name: r.name, r, x, z, d });
      } else if (Math.hypot(r.x - at.x, r.z - at.z) < CALLED) out.push({ id: r.id, name: r.name, r, x: r.x, z: r.z, d: 20 + Math.hypot(r.x - at.x, r.z - at.z), passing: true });
    }
    for (const [who, at2] of seen) {
      const d = Math.hypot(who.x - at.x, who.z - at.z);
      if (t - at2 < 0.5 && !who.still && !who.shop && d < COMES && !G?.in.has(who)) out.push({ id: who, name: who.name, who, x: who.x, z: who.z, d: d + 3 });
    }
    return out.sort((a, b) => a.d - b.d);
  }
  function bring() {
    for (const p of candidates(G.at)) {
      if (p.passing && [...G.in.values()].filter(m => m.passing).length >= BY) continue;
      const slot = slotFor(p);
      if (!slot) continue;
      const m = { ...p, slot, face: Math.atan2(G.ring.x - slot[0], G.ring.z - slot[1]), here: false, J: null, S: null, M: null, K: null, t: 0, up: 0, look: 0, n: G.n++ };
      if (p.r) {
        film.release(p.r);
        if (p.passing) about().hang(p.r, slot);
        else { m.home = [p.r.at.stand, p.r.at.face, p.r.at.venue]; if (p.r.at.venue !== 'hang') Object.assign(p.r.at, { venue: 'hang', left: Infinity }); m.guest = m.home[2] !== 'hang'; }
        p.r.at.stand = toward([p.x, p.z], slot); p.r.at.face = m.face;
      } else m.pos = [p.x, p.z];
      G.in.set(p.id, m);
      if (p.passing) say(m, 'join');
      return true;
    }
    return false;
  }
  function say(m, what) {
    if (!m || (!['film', 'got', 'again'].includes(what) && now() < (G?.hush ?? 0))) return;
    const text = pick(G?.game?.says[what] ?? SAYS[what]);
    if (G) G.hush = now() + 5;
    toast(`${m.name}: “${text}”`, 3); talked(m.name, `“${text}”`);
  }
  const gest = (m, g) => { if (m.r) m.r.gest = g; else act(m.who.me, g); };
  const playing = () => [...G.in.values()].filter(m => m.J);
  function drop(m) { if (m.phone) { m.phone = false; phone.hide(); } G?.in.delete(m.id); G?.C.remove(m.id); if (m.M) { m.M.of = null; m.M.g.visible = m.M.on = false; m.M = null; } }
  function arrive(m) {
    m.here = true; m.t = 0;
    const seed = (m.r?.i ?? m.name.length * 7) + 11;
    if (G.game) { m.J = { skill: dice(seed)() }; gest(m, 'nod'); m.look = 1.2; if (!m.passing) say(m, 'join'); G.top = Math.max(G.top, playing().length); return; }
    m.J = G.C.add(m.id, 0.15 + 0.75 * dice(seed)());
    m.S = kenPose(); m.M = model(m.n); m.M.of = m; if (!m.M.g.parent) scene.add(m.M.g);
    gest(m, 'nod'); m.look = 1.2;
    if (!m.passing) say(m, 'join');
    G.top = Math.max(G.top, playing().length);
  }

  // ---- A frame of your game ----
  const hearing = p => Math.max(0, Math.min(1, 1.3 / Math.max(1, p.distanceTo(camera.position)) - 0.1)) * 0.8;
  function frame(dt, { at, facing, k, input, events = [], game = null }) {
    G ??= { C: createCircle({ where: id => G.in.get(id)?.slot }), in: new Map(), at: at.clone(), ring: null, t: 0, wait: FIRST, own: 0, n: 0, top: 0, hush: 0, game };
    G.t += dt;
    if (!game) G.C.you(dt, input, events, k);
    const mine = game ? Math.max(0, game.own - G.own) : events.filter(e => e.type === 'land').length;
    G.own += mine;
    // Somebody comes once you have a couple of catches in, or have just stood there with it a while; sooner the more you land.
    if ((G.own >= 2 || G.t > 8) && G.in.size < MOST && (G.wait -= dt + 0.3 * mine) <= 0) {
      if (!G.in.size) { const folk = candidates(G.at); G.ring = folk.length ? lay(G.at, facing, folk) : null; }
      G.wait = G.ring && bring() ? NEXT[0] + Math.random() * (NEXT[1] - NEXT[0]) : 1.5;
    }
    let pop = '';
    if (game) return { facing: G.in.size ? G.ring.f : null, pop };
    for (const o of G.C.step(dt, about().music(at.x, at.z))) {
      const m = o.id != null && G.in.get(o.id);
      if (m) {
        kenEvent(o.e, m.J.k, m.S);
        const s = knock(o.e, m.J.k), v = m.K ? hearing(m.K.H) : 0;
        if (s && v > 0.03) s.ken ? sound.ken(s.ken, s.pitch, v) : sound.tock(v);
        if (o.e.type === 'miss') { gest(m, 'laugh'); m.look = 1.5; }
      } else if (o.copy) { const m = G.in.get(o.who); if (m) { m.look = 1.4; say(m, 'copy'); } }
      else if (o.copied) { const m = G.in.get(o.who); if (m && o.landed) { m.up = 0.9; m.look = 1.4; } }
      else if (o.doubles) { for (const id of [...o.who, o.by]) { const m = G.in.get(id); if (m && o.landed && id !== o.by) m.up = 0.9; } say(G.in.get(o.by), o.landed ? 'got' : 'again'); if (o.landed) { sound.go?.(); pop = 'Doubles!'; }
      } else if (o.together >= 16 && Math.log2(o.together) % 1 === 0) say(pick(playing()), 'locked');
    }
    { const D = G.C.doubles; if (D !== G.pair) { G.pair = D; if (D) say(G.in.get(D.by), 'film'); } }
    return { facing: G.in.size ? G.ring.f : null, pop };
  }

  // ---- Their bodies ----
  function play(m, want, k) {
    if (G.game) { m.t += step; m.look -= step; want.face = m.face; want.sesh = null; want.lift = 0; want.beat = null; m.at = [want.x, want.y, want.z]; G.game.body(m, want, k, step); return want; }
    const { M, J, S } = m, at = new THREE.Vector3(want.x, want.y, want.z);
    m.t += step; m.look -= step; m.up -= step;
    want.face = m.face; want.sesh = null; want.lift = 0; want.beat = null;
    const D = G.C.doubles, films = D?.by === m.id, pair = D && (D.a === m.id || D.b === m.id), spot = id => G.in.get(id).slot;
    if (films) { const a = spot(D.a), b = spot(D.b); m.to = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; } else m.to = pair ? spot(D.by) : null;
    m.by = (m.by ?? 0) + ((m.to ? turn(Math.atan2(m.to[0] - want.x, m.to[1] - want.z) - m.face) : 0) - (m.by ?? 0)) * Math.min(1, 4 * step);
    want.face = m.face + m.by;
    const K = m.K = poseKen(J.k, S, at, want.face, step, { hand: HAND.map(v => v * k), x: J.x });
    M.ken.position.copy(K.kenAt); M.ken.quaternion.copy(K.kenQ); M.tama.position.copy(K.tamaAt); M.tama.quaternion.copy(K.tamaQ);
    hangString(M.string, M.rope, K.tie, K.tamaAt, step, S, K);
    M.g.visible = M.on = true;
    want.hands = [fromFeet(K.fist, at, want.face, k), films ? HOLD : m.up > 0 ? [0.3, 1.78, 0.2] : null];      // the other fist up when they land it
    if (films) { (phone ??= createFilmPhone(scene)).hold(at, want.face, k, D.going); m.phone = true; } else if (m.phone) { m.phone = false; phone.hide(); }
    want.look = films ? [m.to[0], at.y + 1.15, m.to[1]] : m.look > 0 ? [G.at.x, G.at.y + 1.6, G.at.z] : K.tamaAt.toArray();
    want.squat = J.knees();                        // with their own trick, nobody else's
    return want;
  }
  function dress(r, want, me) {
    const m = G?.in.get(r.id);
    if (!m) return want;
    if (!r.at || r.at.leaving) { drop(m); return want; }
    if (r.at.stay != null) r.at.stay = Math.max(r.at.stay, 30);        // nobody walks out of it (hangouts.js)
    if (!m.here) {
      if (here(r)) r.at.stand = toward(r.at.walk, m.slot);
      if (here(r) && Math.hypot(r.at.walk[0] - m.slot[0], r.at.walk[1] - m.slot[1]) < 0.4) { r.at.stand = m.slot; arrive(m); } else { want.sesh = null; return want; }
    }
    return play(m, want, me.userData.life.k);
  }
  // Someone main.js has standing about: walked over, and walked home after.
  const homing = new Map();                        // who -> [x, z], on the way back to where they stand
  function stand(who, want, dt) {
    seen.set(who, now());
    const m = G?.in.get(who), p = m?.pos ?? homing.get(who);
    if (!p) return false;
    const to = m ? toward(p, m.slot) : [who.x, who.z], dx = to[0] - p[0], dz = to[1] - p[1], d = Math.hypot(dx, dz), go = Math.min(d, 1.4 * dt);
    if (d > 0.02) { p[0] += dx / d * go; p[1] += dz / d * go; }
    if (!m && d < 0.05) homing.delete(who);
    Object.assign(want, { x: p[0], z: p[1], y: world.height(...p) });
    if (m && !m.here && Math.hypot(m.slot[0] - p[0], m.slot[1] - p[1]) < 0.1) arrive(m);
    if (m?.here) play(m, want, who.me.userData.life.k);
    else if (d > 0.1) { want.face = Math.atan2(dx, dz); want.look = null; }
    return true;
  }
  // Before everybody is posed: kendamas nobody is drawn with are not drawn, and passers-by who have said goodbye ride on.
  function fresh(dt) {
    step = dt;
    if (G) for (const m of G.in.values()) if (m.M) { m.M.g.visible = !!m.M.on; m.M.on = false; }      // drawn since the last time, by main.js's riders or before them
    for (const o of [...off]) if (now() > o.at) { off.splice(off.indexOf(o), 1); if (o.r.at && !o.r.at.leaving) about().leave(o.r); }
  }
  // Returns who was in it and for how long: [{ r, name, t }].
  function end() {
    if (!G) return null;
    const was = G, all = [...G.in.values()], played = playing().map(m => ({ r: m.r, name: m.name, t: m.t }));
    if (played.length && G.t > 15) say(pick(playing()), 'end');
    for (const m of all) {
      drop(m);
      if (m.here) gest(m, 'nod');
      if (m.passing || m.guest) off.push({ r: m.r, at: now() + 4 + Math.random() * 3 });
      else if (m.r?.at) [m.r.at.stand, m.r.at.face] = m.home;
      else if (m.pos) homing.set(m.who, m.pos);
    }
    G = null;
    return { top: was.top, most: was.C.most, played };
  }
  return { frame, dress, stand, fresh, end, has: r => !!G?.in.has(r.id),
    names: () => G ? playing().map(m => m.name) : [], members: () => G ? playing() : [], together: () => G?.C.together ?? 0, poking: () => G };
}
