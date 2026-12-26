// The Long Road crew about on the island (crews.js; Finn, 2026-12-26: "people on the island who like are very into the different hobbies"): where they stand waiting for the next thing they want to show you,
// and, once you are in, at the top of an afternoon and down on the quay before that; and the four of them coming past you on the road now and then, an arm up. In a story game only (main.js crewsHere).
// The scenes themselves are longroadMoments.js.
import { person, live, act } from './peopleMesh.js';
import { ROAD_CREW, lane, skater, plank } from './boardpack.js';
import { crew, done, isIn, next, here, did } from './crews.js';

const QUAY = [-14, 497], TOP = [36, -590], EVERY = 260, NAMES = ['Marit', 'Teo', 'Pip', 'Duncan'];
export const roadOf = world => lane(world.PATHS.find(p => p.name === 'Long Spoke Road').pts);

export function createLongRoad({ scene, world, state, me, onBike, day, play, skating }) {
  const road = roadOf(world), C = crew('road');
  let stood = null, pack = null, since = EVERY - 40, look = 0, by = null, busy = false;
  // Where they are at this hour, or null: nobody has met them yet, or it is night.
  const place = () => {
    const n = done(state, 'road'); if (!n) return null;
    const m = next(state, C); if (m) return m.at;
    return day() < 0.25 ? null : state.clock >= 15 && state.clock < 19.5 ? TOP : state.clock >= 7 ? QUAY : null;
  };
  function stand(at) {
    const spots = []; for (let k = 0; k < 60 && spots.length < 4; k++) { const a = k * 2.4, r = 1.6 + 0.42 * k ** 0.62, x = at[0] + Math.cos(a) * r, z = at[1] + Math.sin(a) * r; if (!world.blocked(x, z) && !spots.some(q => Math.hypot(q[0] - x, q[1] - z) < 1.5) && Math.abs(road.near(x, z).side) > 4.6) spots.push([x, z]); }
    const cx = spots.reduce((a, q) => a + q[0], 0) / spots.length, cz = spots.reduce((a, q) => a + q[1], 0) / spots.length;
    return { at, folk: spots.map(([x, z], i) => { const g = person(ROAD_CREW[NAMES[i]]), f = Math.atan2(cx - x, cz - z), d = plank(); d.position.set(x + Math.cos(f) * 0.55, world.height(x, z) + 0.108, z - Math.sin(f) * 0.55); d.rotation.y = f + 0.2 * i; scene.add(g, d); return { g, d, want: { x, y: world.height(x, z), z, face: f, rest: i === 1 ? 1 : 0 }, waved: false }; }) };
  }
  const send = s => { const v = 13; pack = NAMES.map((n, i) => skater(world, road, ROAD_CREW[n], { s: Math.max(0, s - 46 - i * 5), side: 1.7, v, scene })); since = 0; };
  const offPack = () => { pack?.forEach(k => k.away()); pack = null; };
  const offStood = () => { stood?.folk.forEach(f => { f.g.removeFromParent(); f.d.removeFromParent(); }); stood = null; };

  // A mission skipped is a mission done: nobody is asked twice.
  const start = id => { busy = true; offPack(); offStood(); play(id, () => { did(state, 'road', id); busy = false; since = 0; }); };

  return { road,
    // on: this is a game with them in it (nobody else riding along).
    frame(dt, free, on) {
      if (busy) return;
      const you = me(); since += dt;
      if (!on || skating.on() && !isIn(state, 'road')) { offPack(); offStood(); return; }
      if ((look -= dt) < 0) {
        look = 0.4; by = road.near(you.x, you.z);
        const n = done(state, 'road'), v = Math.hypot(you.vx ?? 0, you.vz ?? 0), onRoad = Math.abs(by.side) < 5, first = C.missions[0].road;
        if (!n && free && onBike() && onRoad && day() > 0.3 && by.s > first[0] && by.s < first[1]) return start('by');
        if (isIn(state, 'road') && !pack && since > EVERY && onRoad && v > 3.5 && by.s > 80 && by.s < road.long - 500 && day() > 0.2) send(by.s);
        const p = pack ? null : place();
        if (stood && (!p || p[0] !== stood.at[0] || Math.hypot(you.x - p[0], you.z - p[1]) > 170)) offStood();
        if (!stood && p && Math.hypot(you.x - p[0], you.z - p[1]) < 140) stood = stand(p);
      }
      if (stood) for (const f of stood.folk) {
        const d = Math.hypot(f.want.x - you.x, f.want.z - you.z), eye = you.y + 1.5;
        f.want.look = d < 14 ? [you.x, eye, you.z] : undefined; live(f.g, dt, f.want);
        if (d < 14 && !f.waved) { f.waved = true; act(f.g, 'wave'); } else if (d > 40) f.waved = false;
      }
      if (pack && by) {
        const mine = road.near(you.x, you.z, by.s), v = Math.hypot(you.vx ?? 0, you.vz ?? 0); let far = true;
        pack.forEach((k, i) => {
          const gap = k.s - mine.s; k.want.v = gap < 25 ? Math.max(11, v + 5) : 15; k.want.tuck = 1; k.want.side = Math.abs(gap) < 14 ? (mine.side > 0 ? -2.2 : 2.2) : 0.4 * (i % 2 ? 1 : -1);
          k.sign = gap > 1 && gap < 16 ? 'slow' : ''; k.step(dt); if (gap < 150 && k.s < road.long - 3) far = false;
        });
        if (far || Math.hypot(pack[0].x - you.x, pack[0].z - you.z) > 260) offPack();
      }
    },
    offers(x, z) {
      const list = here(state, 'highflange', x, z).map(o => ({ label: o.mission.offer, where: o.crew.name, note: o.mission.note, go: () => start(o.mission.id) }));
      if (isIn(state, 'road') && stood && Math.hypot(stood.at[0] - x, stood.at[1] - z) < 9) {
        if (stood.at === TOP) list.push({ label: 'roll down with them', where: C.name, note: 'All of it, at the hour it is', go: () => start('roll') });
        if (state.crews.road.clip) list.push({ label: 'watch your corner', where: 'Teo’s camera', note: 'He has it on him. He always does', go: () => start('clip') });
      }
      return list;
    },
  };
}
