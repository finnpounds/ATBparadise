// The cat on its rounds (catround.js has the rules and the list of stops): drawing it, and running it. It is his ginger cat, on Homespoke only.
// Nobody mentions it and nothing on the screen points at it: it looks at you, says something, goes, and looks back to see if you're coming.
// window.rounds.on(true or false): the story Second Best Day Ever says when it may be out (docs/second.md); out of the story it always is.
import { SECOND } from './maps.js';
import { catProp } from './creature.js';
import { music } from './music.js';
import { quest } from './pay.js';
import { PET, cat as petted } from './petting.js';
import { round, createCat, goTo, step, shown } from './catround.js';
import { load, note, DONE } from './second/save.js';

const TAU = Math.PI * 2, SHOW = 90, wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), ease = (a, b, k) => a + (b - a) * Math.min(1, k);

// me(): { x, z } of you, or null in the air. hour(): { h, still, month }. away(): the cat is somewhere else just now (a scene's, or in the helicopter).
export function createRounds({ scene, world, state, sound, earn, save, me, hour, away = () => false }) {
  const cat = catProp('ginger'), root = cat.root, kept = state.rounds ??= { seen: [] };
  const c = createCat(kept.seen), q = { sit: 1, lie: 0, swing: 0, phase: 0, bound: 0, headYaw: 0, headDown: 0, tail: 0.3 };
  let R = null, out = !SECOND, was = null, yaw = 0, t = 0, said = 0, fresh = true, pet = null;
  root.visible = false; scene.add(root);

  function tick(dt) {
    const H = hour(), you = me();
    if (!out || away()) { root.visible = false; was = null; fresh = true; return; }
    dt = Math.min(dt, 0.1); t += dt; said -= dt;
    const way = round(H.month); if (R && R !== way) fresh = true; R = way;                                       // a stop more or less, with the time of year
    if (!R.stops.length) return;
    if (fresh) { fresh = false; goTo(c, R, H.still ? 0 : H.h); if (H.still) c.done = false; }                       // out again: with a stopped clock it begins at the gate
    if (pet && !(pet.on && you)) pet = null;
    if (pet) {                                                                                                    // stopped with, on foot, and petted: the round waits
      was = { x: you.x, z: you.z, v: 0 };
      const p = petted(pet.t, pet.how), k = dt * 7;
      yaw += wrap(pet.face - yaw) * Math.min(1, dt * 5);
      for (const n of ['sit', 'lie', 'tail', 'headYaw', 'headDown', 'swing']) q[n] = ease(q[n], p[n] ?? 0, k);
      cat.pose({ ...q, pitch: p.pitch }); root.position.set(c.x, world.height(c.x, c.z), c.z); root.rotation.y = yaw;
      return;
    }
    const v = you && was ? Math.min(20, Math.hypot(you.x - was.x, you.z - was.z) / dt) : 0;
    was = you && { x: you.x, z: you.z, v: was ? ease(was.v, v, dt * 4) : 0 };
    const x = c.x, z = c.z, ev = step(c, R, dt, was, H.h, H.still), d = you ? Math.hypot(you.x - c.x, you.z - c.z) : Infinity;
    if (ev === 'go' || (ev === 'back' && d < 45)) { if (said <= 0) { said = 12; sound.chirrup(); music.cue('cat'); } }
    if (ev === 'leave' && c.seen.size > kept.seen.length) { kept.seen = [...c.seen]; save(); }
    if (ev === 'home' && d < 40) {
      sound.purr(); kept.seen = [...c.seen];
      if (!kept.done && shown(c, R)) { kept.done = 1; if (SECOND) note('rounds', true); earn(quest(20), 'The cat has left something on the step.'); }
      save();
    }
    draw(dt, x, z, d, you);
  }
  function draw(dt, x, z, d, you) {
    root.visible = d < SHOW; if (!root.visible) return;
    const v = Math.hypot(c.x - x, c.z - z) / dt, going = c.how === 'going' && v > 0.05 && v < 20, stop = R.stops[c.k], at = c.how === 'there' ? stop.does ?? 'sit' : c.how === 'home' ? 'nap' : 'sit';
    // Which way it faces: where it's going; at a stop what there is to see; waiting, you.
    const face = going ? Math.atan2(c.x - x, c.z - z) : c.how === 'there' ? stop.face : c.how === 'back' && you ? Math.atan2(you.x - c.x, you.z - c.z) : yaw;
    yaw += wrap(face - yaw) * Math.min(1, dt * (going ? 9 : 5));
    const toYou = you ? Math.max(-1.2, Math.min(1.2, wrap(Math.atan2(you.x - c.x, you.z - c.z) - yaw))) : 0;
    let sit = 0, lie = 0, head = 0, down = 0, tail = 0.35 + 0.15 * Math.sin(t * 1.7);
    if (going) { tail = v > 3.5 ? 0.5 : 1.2; head = Math.sin(t * 0.9) > 0.8 ? toYou : 0; }                       // tail up, and a look over its shoulder now and then
    else if (at === 'nap') { lie = 1; down = d < 6 ? 0.1 : 0.5; head = d < 6 ? toYou : 0.6; tail = -0.3; }
    else if (at === 'watch') { lie = 0.75; head = 0.12 * Math.sin(t * 0.7); down = 0.05; tail = -0.1 + 0.3 * Math.sin(t * 5) * (Math.sin(t * 0.8) > 0 ? 1 : 0.15); }
    else if (at === 'wash') { sit = 1; down = 0.9 + 0.15 * Math.sin(t * 6); head = 0.5; }
    else if (at === 'sniff' || at === 'drink') { down = 0.85 + 0.06 * Math.sin(t * (at === 'drink' ? 16 : 5)); }
    else { sit = 1; if (c.how === 'back') head = 0; else if (c.t > 3 && Math.sin(c.t * 1.1) > 0.35) head = toYou; }   // looks at it, looks at you, looks at it
    q.sit = ease(q.sit, sit, dt * 6); q.lie = ease(q.lie, lie, dt * 4); q.headYaw = ease(q.headYaw, head, dt * 5); q.headDown = ease(q.headDown, down, dt * 6); q.tail = ease(q.tail, tail, dt * 6);
    q.bound = v > 3 ? 1 : 0; q.swing = ease(q.swing, going ? (v > 3 ? 0.75 : 0.45) : 0, dt * 9);
    if (going) q.phase = (q.phase + dt * v / (0.35 + 0.12 * v) * TAU) % (TAU * 2);                               // longer strides the faster it goes
    cat.pose(q);
    root.position.set(c.x, world.height(c.x, c.z) + (going && v > 3 ? 0.06 * Math.abs(Math.sin(q.phase / 2)) : 0), c.z); root.rotation.y = yaw;
  }
  const api = {
    on(yes = true) { out = !!yes; }, get out() { return out; },
    get free() { return !SECOND || load().part === DONE; },          // the story is over, or this isn't it
    // On foot, right up to it while it sits: it can be petted as any cat can (activities.js). Not a word about its rounds.
    petHere: (x, z) => root.visible && !pet && c.how !== 'going' && Math.hypot(c.x - x, c.z - z) < PET.reach ? c : null,
    pet() {
      const you = me(), side = Math.atan2(you.x - c.x, you.z - c.z), asleep = c.how === 'home';
      sound.chirrup(); sound.purr();
      return pet = { name: 'the cat', body: cat, x: c.x, z: c.z, t: 0, on: true, had: Infinity, how: { asleep }, face: asleep ? yaw : side + (wrap(yaw - side) < 0 ? -1 : 1) * 1.35 };
    },
    frame: tick, cat: c, root, get way() { return R; },
  };
  window.rounds = api;
  window.dispatchEvent(new Event('extras'));                          // the story tells whoever turns up late where it stands
  return api;
}
