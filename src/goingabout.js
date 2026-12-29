// The people on their rounds, seen and met (Finn, 2026-12-28: "have the npc's love their days and stuff"; "I want the world to be lovely at any pace of traversal"): routines.js says where
// each of them is, this draws them there, walking or at what they do (routineMesh.js), and makes something of your coming by. At speed it is a wave from up the hill, or somebody's shape against
// the sky. At a walk it is company: go along with somebody to where they are off to and they are glad of it. Stood still, it is what people do when they think nobody is looking.
//
// A local's `area` (locals.js) has its x and z moved with them, so talking to them, the map and the marks all go to where they are now.
// state.days (the rider's; made only when there is something to note, and nothing here needs it): { [id]: { s: stops seen, w: ways walked together, both a bit a stop }, told: 1 }.
import { person, live, act, doing } from './peopleMesh.js';
import { createRoutines, ON, SEEN } from './routines.js';
import { before, after, carrying, putDown } from './routineMesh.js';
import { buildDog } from './dog.js';
import { pose } from './creature.js';
import { quest } from './pay.js';
import { sip } from './sesh.js';
import { likesOf, keyOf, remembers, owed, inHandAt } from './likes.js';

export const ALONG_PAY = quest(2), DAY_PAY = quest(6);
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), DUMPLING = ['Dumpling', 0xe9d3a8, 0xfaf3e2, 0x5a7fa8];
const EASY = ['sit', 'look', 'nap', 'wave', 'listen'];                  // done as well with something in the hand
const OFF = ['I’m off to PLACE. Come along, if you like.', 'PLACE. There’s a quicker way. I’ve never taken it.', 'Just over to PLACE. Then I expect I’ll look at it for a bit.', 'PLACE, by and by.', 'To PLACE. Walk with me? It’s nicer with somebody to point at things for.'];

// from: what main.js lends: scene, state, world, hour() (0 to 24), stand(who, want, dt) (the kendama circle has them), talks(name), eyeY, toast, say(name, heading, words, at), earn, save,
// quiet() (nothing on screen being read), hidden() (a scene is on: nobody of ours in it), still(p) (this one is to stay at home).
export function createGoingAbout(from) {
  const { scene, state, world } = from;
  let on = ON, still = 0, spoke = -60, t = 0, ready = !ON;
  const R = createRoutines({ still: p => !on || from.still(p), hidden: from.hidden, keep: from.keep }), seen = p => (state.days ??= {})[p.id] ??= { s: 0, w: 0 }, byArea = new Map(R.all.filter(p => p.area).map(p => [p.area.id, p]));
  const place = s => s.name || 'the water', noted = new Map();
  function heard(events, you) {
    for (const e of events) {
      const p = e.p, n = p.stops.indexOf(e.stop), far = Math.hypot(p.x - you.x, p.z - you.z);
      if (e.kind === 'off' && far < 34 && !state.days?.told && from.quiet()) { (state.days ??= {}).told = 1; from.toast(`${p.name} is off somewhere. Go along, if you like.`, 5); }
      if (e.stop.trip) continue;                               // out with you because they asked (comealong.js says what is said)
      if (e.kind === 'there' && e.along && !e.stop.home) {
        const d = seen(p);
        act(p.me, 'laugh');
        if (!(d.w & 1 << n)) { d.w |= 1 << n; from.earn(ALONG_PAY, `Went along with ${p.name} to ${place(e.stop)}.`); from.say(p.name, 'You went along', e.stop.say, p); p.told = n; from.save(); }
      }
      if (e.kind === 'seen' && !(seen(p).s & 1 << n)) {
        const d = seen(p), all = p.stops.reduce((m, s, i) => s.home || s.trip || p.stops.findIndex(q => q.say === s.say) !== i ? m : m | 1 << i, 0);
        d.s |= 1 << n;
        if ((d.s & all) === all && !d.all) { d.all = 1; from.earn(DAY_PAY, `You’ve seen the whole of ${p.name}’s day, one bit and another. They wouldn’t change it.`); }
        from.save();
      }
    }
  }
  // What they would be drawn doing this frame, for one of them near enough to see. you: { x, z, v }.
  function draw(p, me, who, you, dt) {
    const far = Math.hypot(p.x - you.x, p.z - you.z), now = performance.now(), talking = from.talks(p.name), s = p.stops[p.i] ?? {}, moving = !!p.way && !(p.rest > 0) && !(p.hold > 0), k = me.userData.life.k;
    me.castShadow = far < 34;
    if (far > 60 && who.posed && !moving && !p.way && now - who.posed < 400) return;          // too far to see more than that they are there
    who.posed = now; who.x = p.x; who.z = p.z; p.me = me;
    if (talking) p.hold = Math.max(p.hold, 0.8);
    // Somebody going by quickly gets a wave, from as far off as they'd know you; and whoever walks up gets a look. Stand about, and they forget you are there.
    const by = you.v > 3.5 && far < 48, to = Math.atan2(you.x - p.x, you.z - p.z), up = far < 9 && (still < 5 || far < 2.4);
    if (((by && far > 7) || (far < 13 && far > 2 && still < 1)) && now - (who.waved ?? -1e9) > 75e3) { who.waved = now; who.turned = by ? now : 0; act(me, 'wave'); }
    const wave = now - (who.turned || -1e9) < 1900, face = talking || (up && !moving) || (wave && !moving) ? to : p.rest > 0 ? p.face + 1.1 * Math.sin(p.rest * 1.3) : p.face;
    const want = { x: p.x, y: world.height(p.x, p.z), z: p.z, face, look: talking || wave || (far < 22 && (up || still < 5)) ? [you.x, from.eyeY(you.x, you.z), you.z] : null, talk: talking, dt };
    const busy = talking || up || doing(me) === 'wave', kit = p.tool ?? (p.easel ? 'folded' : null);
    // What you gave them, or, sat down of an afternoon, something of their own (likes.js): had a sip or a bite at a time, till it is gone.
    if (s.act === 'sit' && !p.way && p.had !== p.i) { p.had = p.i; p.mine ??= inHandAt(likesOf(p.id, !!p.area), from.hour()); }
    const has = p.mine && !(p.way && kit) ? p.mine : null;
    if (has) { has.clock = now / 1000; want.sesh = has; want.lift = busy && doing(me) ? 0 : sip(has, dt); if (has.left <= 0.02) p.mine = null; }
    if (p.held = !!from.stand?.(who, want, dt)) { putDown(me); live(me, dt, want); return; }
    if (p.way) { if (kit) carrying(me, kit, far, want); else putDown(me); live(me, dt, want); if (kit) carrying(me, kit, far); return; }
    if (p.stilled) { putDown(me); live(me, dt, want); return; }
    if (!has || EASY.includes(s.act)) before(me, s.act, p.t, want, { busy, seed: p.id.length + p.i }); else putDown(me);
    live(me, dt, want);
    if (s.wet === undefined && s.act === 'skim') { const r = 10, x = p.x + Math.sin(p.face) * r, z = p.z + Math.cos(p.face) * r; s.wet = (world.waterAt(x, z) >= 0 ? world.WATERS[world.waterAt(x, z)].y : world.height(x, z)) - world.height(p.x, p.z); }
    if (!has || EASY.includes(s.act)) after(me, far, scene, { x: p.x, z: p.z, face: p.face, key: p.i, wet: s.wet, ground: world.height });
  }
  // Osgood's dog: at his heel or a little ahead, off after a smell and back; sat by him when he stops, and lain down when he stays.
  function dog(p, dt, far) {
    const D = p.pup ??= { a: buildDog(DUMPLING), x: p.x, z: p.z, yaw: 0, v: 0, ph: 0, sit: 0, lie: 0 }, a = D.a;
    if (!a.root.parent) scene.add(a.root);
    a.root.visible = true;
    const w = p.way ? 1.6 + 2.4 * Math.max(0, Math.sin(t * 0.35)) : 0.9, side = Math.sin(t * 0.23) * 1.3 + 0.4, s = Math.sin(p.face), c = Math.cos(p.face);
    const tx = p.x + s * w + c * side * (p.way ? 1 : 0.5), tz = p.z + c * w - s * side * (p.way ? 1 : 0.5), dx = tx - D.x, dz = tz - D.z, d = Math.hypot(dx, dz);
    if (d > 25) { D.x = tx; D.z = tz; }
    const go = !p.way && d < 0.7 ? 0 : Math.min(3.6, d * 1.3); D.v += (go - D.v) * Math.min(1, dt * 4);
    if (d > 0.05 && D.v > 0.1) { D.yaw += wrap(Math.atan2(dx, dz) - D.yaw) * Math.min(1, dt * 5); const m = Math.min(d, D.v * dt); D.x += dx / d * m; D.z += dz / d * m; }
    const go2 = D.v > 0.3, run = D.v > 2.6; if (go2) D.ph += dt * D.v / 0.75 * Math.PI * 2;
    D.sit += ((!go2 && p.t < 30 ? 1 : 0) - D.sit) * Math.min(1, dt * 4); D.lie += ((!go2 && p.t >= 30 ? 1 : 0) - D.lie) * Math.min(1, dt * 3);
    pose(a, { sit: D.sit, lie: D.lie, swing: go2 ? 0.5 : 0, phase: D.ph, headYaw: go2 ? 0 : 0.5 * Math.sin(t * 0.7), headDown: go2 && !run && Math.sin(t * 0.35) > 0.3 ? 0.8 : 0, tail: go2 ? 0.5 : 0.2 - D.lie * 0.7 });
    a.tail.rotation.z = Math.sin(t * 16) * (far < 8 ? 0.6 : 0.3);
    a.root.position.set(D.x, world.height(D.x, D.z), D.z); a.root.rotation.y = D.yaw;
  }
  let made = false;
  const api = {
    routines: R, all: R.all, SEEN,
    // On and off, for a story that wants them for a stretch: off, they go home or turn in when nobody can see it, and come out again the same way.
    set(v) { on = ON && !!v; }, get on() { return on; },
    // Everybody out of sight at once, for a scene in Story mode; frame() has them back.
    away() { for (const p of R.all) { if (!p.me) continue; putDown(p.me); p.me.visible = false; if (p.pup) p.pup.a.root.visible = false; } },
    of: area => byArea.get(area.id) ?? null,
    // Every frame of play. you: { x, z, v }.
    frame(dt, you) {
      if (!ON) return;
      t += dt; still = you.v < 0.35 ? still + dt : 0;
      if (R.work(0.8) === false) ready = true;
      heard(R.step(dt, from.hour(), you), you);
      for (const p of byArea.values()) { p.area.x = p.x; p.area.z = p.z; }
      made = false;
      for (const p of R.regulars()) {
        const far = Math.hypot(p.x - you.x, p.z - you.z), here = p.ready && !p.gone && !p.aboard && far < 170 && !from.hidden();
        if (here && !p.me && !made) { made = true; p.me = person({ look: p.look, kit: p.kit }); p.who = { me: p.me, name: p.name, x: p.x, z: p.z, facing: p.face }; scene.add(p.me); }
        if (!p.me) continue;
        p.me.visible = here;
        if (!here) { putDown(p.me); if (p.pup) p.pup.a.root.visible = false; continue; }
        draw(p, p.me, p.who, you, dt);
        if (p.dog) if (far < 90) dog(p, dt, far); else if (p.pup) p.pup.a.root.visible = false;
      }
      // Said as you go by slowly enough to hear it: one of them at a time, now and then, a thing a day.
      if (t - spoke > 75 && you.v < 6 && from.quiet()) {
        const p = R.all.find(q => q.ready && !q.gone && !q.way && !q.stilled && q.told !== q.i && q.stops[q.i]?.say && Math.hypot(q.x - you.x, q.z - you.z) < 8 && (noted.get(q.id) ?? -1e9) < t - 900);
        if (p) { spoke = t; noted.set(p.id, t); p.told = p.i; from.toast(`${p.name}: “${p.stops[p.i].say}”`, 5); }
      }
    },
    // A local drawn where they are (main.js buildLocal has their figure): false if they have no round, and stand as they always did.
    draw(area, who, you, dt) { const p = byArea.get(area.id); if (!p?.begun) return false; draw(p, who.me, who, you, dt); return true; },
    // Small things done by whoever stands in one place all day (shopkeepers, people by the trails): a cup of coffee, a hand over the eyes, a stretch, a step or two to see round the
    // corner. Only while you are not taking up their time: past about 9 m, or stood about long enough to be forgotten. A few seconds of each and a good deal of nothing.
    habit(who, want, dt, far) {
      const me = who.me, tyre = !!me.userData.arms;
      if (!ON || who.still || who.moved || want.talk || (tyre && me.userData.arms[0])) return;
      if (far > 45 || (far < 9 && (still < 5 || far < 2.4))) { if (me.userData.does || who.at) { putDown(me); who.at = null; who.step = 0; } return; }
      const n = who.name.length * 7 + who.name.charCodeAt(0), u = t + n * 5, slot = Math.floor(u / 22), in_ = u % 22, what = (tyre ? [null, 'coffee', 'pace', 'look', null, 'coffee', 'pace'] : [null, 'coffee', 'pace', 'stretch', 'look', 'write', 'pace', 'pick'])[(slot * 5 + n) % (tyre ? 7 : 8)];
      want.dt = dt; want.face = who.facing;
      if (who.at && who.at !== what) putDown(me);
      who.at = what;
      if (what === 'pace') {
        const a = who.facing + (n % 2 ? 1.35 : -1.35), k = in_ < 2 ? in_ / 2 : in_ < 12 ? 1 : in_ < 14 ? (14 - in_) / 2 : 0, x = who.x + Math.sin(a) * 1.3, z = who.z + Math.cos(a) * 1.3;
        who.room ??= !world.walkBlocked(x, z, world.height(x, z)) && Math.abs(world.height(x, z) - who.y) < 0.35;
        if (!who.room) return;
        want.x += Math.sin(a) * 1.3 * k; want.z += Math.cos(a) * 1.3 * k; want.y = world.height(want.x, want.z); want.face = in_ < 2 ? a : in_ >= 12 && in_ < 14 ? a + Math.PI : who.facing; want.look = null;
      } else if (what) { if (far > 9) want.look = null; before(me, what, in_, want, { seed: n, tyre }); who.posing = !tyre; }
    },
    habitDone(who, far) { if (who.posing) { who.posing = false; after(who.me, far); } },
    near: (x, z, d) => on ? R.near(x, z, d) : null,
    // What somebody says about what they are at, asked. A local's own business comes first, and then this, once a stop.
    tell(p) {
      p.hold = 6;
      if (p.way) return OFF[(p.id.length + p.to) % OFF.length].replace('PLACE', place(p.stops[p.to])).replace(/^./, c => c.toUpperCase());
      const L = likesOf(p.id, !!p.area), say = p.stops[p.i]?.say;
      if (p.told === p.i && p.own !== p.i && L) { p.own = p.i; return L.own; }                  // stay a while, and it is something about them
      p.told = p.i;
      return say || 'I’m not doing a thing. It’s going very well.';
    },
    fresh(area) { const p = byArea.get(area.id); return on && p?.begun && !p.stilled && (p.way ? p.toldWay !== p.way : (p.told !== p.i && p.stops[p.i]?.say || p.own !== p.i)) ? (p.toldWay = p.way, api.tell(p)) : null; },
    // What you gave them the last time, if they haven't said (likes.js): { say, got: what they have for you, now it is in your bag }. person: { id, area }, area only for a local.
    recall({ id, area }) {
      const key = keyOf(id, !!area), say = remembers(state, key), p = area ? byArea.get(id) : R.all.find(q => q.id === id && !q.area);
      if (!say) return null;
      if (p) { p.hold = 6; if (p.me) act(p.me, 'cheer'); }
      return { say, got: owed(state, key) };
    },
    // You held something out: taken, it is in their hand; not, a hand goes up.
    took({ id, area }, t, ok) {
      const p = area ? byArea.get(id) : R.all.find(q => q.id === id && !q.area);
      if (!p) return;
      p.hold = 8;
      if (p.me) act(p.me, ok ? 'take' : 'shrug');
      if (ok) p.mine = { hold: t.what === 'smoke' && /^(joint|spliff)/.test(t.id) ? 'joint' : t.what, id: t.id, left: 1 };
    },
    hold(area) { const p = byArea.get(area.id); if (p) p.hold = 6; },
    people: () => R.all.filter(p => p.begun && !p.gone).map(p => [p.x, p.z]),
    marks: (full, x, z) => on ? R.regulars().filter(p => p.ready && !p.gone && (full ? state.days?.[p.id] : Math.hypot(p.x - x, p.z - z) < 150)).map(p => ({ x: p.x, z: p.z, color: '#f9fafb', kind: 'people', label: full && `${p.name}: ${p.does.toLowerCase()}` })) : [],
    busy: () => !ready,
  };
  return api;
}
