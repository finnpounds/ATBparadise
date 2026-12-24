// Chapter one, outside, of Second Best Day Ever: the last good day of fall, in the game's own world (outdoors.js). This is the ride through
// town; the stops are in dayplay.js and the evening and the corner in dayend.js.
import * as THREE from 'three';
import { bus as makeBus, broom, solid } from './props.js';
import { stops } from './dayplay.js';
import { evening } from './dayend.js';

// Where he is set down when the day is picked up at a step.
const AT = { disc: 'disc', kendama: 'kendama', bird: 'bird', fish: 'pond', cans: 'cans', glide: 'launch', sandwich: 'sandwich', fire: 'fire', corner: 'morning' };
export const start = (D, step) => D.P[AT[step]] ?? { x: D.P.street.route[0][0], z: D.P.street.route[0][1], face: 0 };

export function steps(D) {
  const { S, P, V, lerp, clamp, ease, height, input, sound, b, clock, spread, cam, near, ground, TOWN, CITY } = D;
  // The cat in the basket, down the street and out past the last house.
  function* town() {
    clock(8.6);
    const way = spread(P.street.route), last = way.reduce((a, p, i) => { const d = Math.hypot(p[0] - P.lasthouse.x, p[1] - P.lasthouse.z); return d < a[0] ? [d, i] : a; }, [Infinity, 0])[1];
    const loop = D.there(way.slice(4, Math.max(8, last - 2)));   // everybody else turns round at the last house
    const people = [['shopper', 0], ['uncle', 1], ['librarian', 2]].map(([w, i], k) => { const c = D.cyclist(TOWN[w], CITY[i]); c.go(loop, { v: 3 + 0.35 * k, loop: true, at: 0 }); c.s = c.len * (0.16 + 0.31 * k); return c; });
    // The man sweeping his step.
    const sw = P.sweeper, man = D.folk(TOWN.sweeper, sw.x, sw.z, sw.face), br = broom(); S.add(br); let st = 0;
    man.tick = dt => {
      st += dt; const k = Math.sin(st * 2.6), near1 = Math.hypot(b.x - man.want.x, b.z - man.want.z);
      man.want.hands = near1 < 9 ? null : [[-0.12 + 0.06 * k, 1.02, 0.3], [0.1 + 0.16 * k, 0.78, 0.4]];
      if (near1 < 9) { man.see([b.x, b.y + 1.5, b.z]); if (!man.said) { man.said = 1; man.do('wave'); } } else man.see(null);
      const f = man.want.face, c = Math.cos(f), s = Math.sin(f), o = (x, y, z, v) => v.set(man.want.x + x * c + z * s, man.want.y + y, man.want.z - x * s + z * c);
      const foot = o(0.12 + 0.3 * (near1 < 9 ? 0 : k), 0.02, 0.62, V(0, 0, 0)), top = o(near1 < 9 ? -0.05 : -0.14 + 0.05 * k, 1.32, 0.24, V(0, 0, 0));
      br.position.copy(foot); br.quaternion.setFromUnitVectors(V(0, 1, 0), top.sub(foot).normalize());
      if (near1 > 9 && near1 < 40 && Math.floor(st * 0.83) !== man.beat) { man.beat = Math.floor(st * 0.83); sound.tone({ type: 'triangle', freq: 90, len: 0.22, vol: 0.02 * (1 - near1 / 40), noise: 1 }); }
    };
    // And next door, ten feet along, the pharmacist with her mail. They have lived there for years and have never said a word to each other.
    const nx = Math.cos(sw.face) * 3.2, nz = -Math.sin(sw.face) * 3.2, her = D.folk(TOWN.pharmacist, sw.x + nx, sw.z + nz, sw.face + 0.7, { hands: [[-0.1, 1.2, 0.3], [0.08, 1.22, 0.3]] }), post = solid([[new THREE.BoxGeometry(0.2, 0.012, 0.13), 0xf2ede0], [new THREE.BoxGeometry(0.17, 0.012, 0.11), 0xd8b45a, 0.01, 0.012, 0.004, 0, 0.3, 0]]); S.add(post);
    her.tick = () => { her.want.look = [her.want.x + Math.sin(sw.face + 0.7), her.want.y + 1.05, her.want.z + Math.cos(sw.face + 0.7)]; const f = her.want.face; post.position.set(her.want.x + Math.sin(f) * 0.34, her.want.y + 1.2, her.want.z + Math.cos(f) * 0.34); post.rotation.set(0.5, f, 0, 'YXZ'); };
    // The bus, to the second.
    const big = makeBus({ to: '44  Harbor' }), stop = P.busstop, near2 = way.reduce((a, p, i) => { const d = Math.hypot(p[0] - stop.x, p[1] - stop.z); return d < a[0] ? [d, i] : a; }, [Infinity, 0])[1];
    S.add(big.root);
    const lane = spread(P.street.bus ?? P.street.route, 1).map((p, i, L) => { const a = L[Math.max(0, i - 2)], c = L[Math.min(L.length - 1, i + 2)], d = Math.hypot(c[0] - a[0], c[1] - a[1]) || 1; return [p[0] - (c[1] - a[1]) / d * 1.75, p[1] + (c[0] - a[0]) / d * 1.75]; }), stopAt = lane.reduce((a, p, i) => { const d = Math.hypot(p[0] - stop.x, p[1] - stop.z); return d < a[0] ? [d, i] : a; }, [Infinity, 0])[1];
    let bs = Math.min(24, stopAt), bv = 7, wait = 0, off = 0, door = 0;
    big.root.visible = false; const near3 = V(0, 0, 0);
    const busAt = s => { const i = clamp(Math.floor(s), 0, lane.length - 2), k = s - i; return [lerp(lane[i][0], lane[i + 1][0], k), lerp(lane[i][1], lane[i + 1][1], k)]; };
    const busStep = dt => {
      if ((off += dt) < 0.1) return;
      big.root.visible = bs < lane.length - 3;
      if (!big.root.visible) return;
      const here = bs < stopAt ? Math.sqrt(2 * 1.6 * Math.max(0, stopAt - bs)) : 9, mine = bs + 4 < lane.length && [5, 8, 11, 14].some(q => { const [bx, bz] = busAt(bs + q); return Math.hypot(b.x - bx, b.z - bz) < 3.6; });       // never through him, nor through the camera behind him
      if (bs >= stopAt - 0.25 && wait < 9) { wait += dt; bv = 0; door += ((wait > 0.8 && wait < 7.7 ? 1 : 0) - door) * Math.min(1, dt * 4); big.door(door); if (wait >= 0.8 && !big.hiss) { big.hiss = 1; sound.tone({ type: 'sine', freq: 200, len: 0.5, vol: 0.05, noise: 1 }); } }
      else { bv += clamp((mine ? 0 : Math.min(9, here)) - bv, -4 * dt, 1.3 * dt); big.door(0); }
      bs += bv * dt; big.roll(bv * dt);
      const f = busAt(bs + 3), r = busAt(Math.max(0, bs - 3)), yf = height(...f), yr = height(...r);
      big.root.position.set((f[0] + r[0]) / 2, (yf + yr) / 2, (f[1] + r[1]) / 2); big.root.rotation.set(-Math.atan2(yf - yr, 6), Math.atan2(f[0] - r[0], f[1] - r[1]), 0, 'YXZ');
      { const q = big.root.worldToLocal(near3.copy(cam)); if (Math.abs(q.x) < 1.7 && Math.abs(q.z) < 7 && q.y < 3.6) big.root.visible = false; }   // never the inside of it: the camera, behind him, can end up in there
      const d = Math.hypot(b.x - big.root.position.x, b.z - big.root.position.z);
      if ((big.hum = (big.hum ?? 0) - dt) < 0 && d < 60) { big.hum = 0.16; sound.tone({ type: 'sawtooth', freq: 46 + bv * 4, len: 0.24, vol: 0.05 * (1 - d / 60) }); }
    };
    S.title('Second Best Day Ever'); S.par((function* () { yield* S.wait(4.5); S.title(''); })());
    const lessons = [
      { after: 0.6, words: () => S.btn('pedal', 'Pedal'), done: () => Math.hypot(b.vx, b.vz) > 2.5 },
      { after: 0, words: () => S.btn('stick', 'Steer'), done: (i, dt) => (steered += Math.abs(i?.steer ?? 0) * dt) > 0.6 },
      { after: 0, words: () => S.btn('brakes', 'Front and back brake'), done: (i, dt) => (i?.front ?? 0) + (i?.rear ?? 0) + (i?.brake ?? 0) > 0.3 || (braked += dt) > 7 },
    ];
    let steered = 0, braked = 0, at = 0, since = 0, bell = 0;
    const words = { after: 0.6, words: () => lessons[at].words(), done: (i, dt) => { since += dt; if (since > 1.2 && lessons[at].done(i, dt)) { since = 0; if (++at >= lessons.length) return true; } return false; } };
    S.par((function* () { for (;;) { const dt = yield; busStep(dt); for (const c of people) { const d = Math.hypot(c.x - b.x, c.z - b.z), ahead = Math.sin(c.heading) * (b.x - c.x) + Math.cos(c.heading) * (b.z - c.z); c.hold = d < 3.2 && ahead > 0; if (d < 9 && !c.rung && bell <= 0) { c.rung = 1; bell = 3; sound.bell(2300 + 200 * people.indexOf(c)); } } bell -= dt; } })());
    S.dark = 1; S.par(S.fade(0, 1.4));
    yield* D.rideTo({ way, name: 'Through town, past the last house', lesson: words, within: 9, stop: false, during: () => {} });
    // Past the last house. The others have all turned round.
    const v = Math.hypot(b.vx, b.vz), h = Math.atan2(b.vx, b.vz), up = cam.clone();
    people[0].go([[people[0].x, people[0].z], [people[0].x, people[0].z]]);
    const c0 = people[0], back = way[Math.max(0, way.length - 22)], bk = D.toward(back[0], back[1], b.x, b.z);
    c0.line = null; Object.assign(c0, { x: back[0], z: back[1] }); c0.go([[back[0], back[1]], [back[0] + Math.sin(bk) * 1.6, back[1] + Math.cos(bk) * 1.6]], { v: 1 });
    S.wide(true);
    const e = [back[0] - Math.sin(bk) * 3.6 + Math.cos(bk) * 1.1, back[1] - Math.cos(bk) * 3.6 - Math.sin(bk) * 1.1];
    S.par((function* () { for (;;) { const dt = yield; D.ride(dt, { change: i => { i.steer = 0; i.pedal = 0.5; i.front = i.rear = i.brake = 0; } }); } })());
    for (let t = 0; t < 4.4;) { t += yield; near(false); S.look(ground(e[0], e[1], 1.9), [b.x, b.y + 1, b.z], lerp(44, 34, ease(t / 4.4))); }
    yield* S.fade(1, 0.8); S.wide(false); D.hush();
  }
  return [{ id: 'town', run: town }, ...stops(D), ...evening(D)];
}
