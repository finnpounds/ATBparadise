// The town centers put to work (centers.js): who keeps shop, who strolls, and what is there to do where you stand. main.js runs it through the hooks of Homespoke's cozy places, beside whatever else the island has there.
import * as THREE from 'three';
import * as world from './world.js';
import { CENTERS } from './centers.js';
import { centerMesh } from './centersMesh.js';
import { EXTRA } from './centersExtra.js';
import { buildHarbour } from './harbourMesh.js';
import { person, liveFar, act } from './peopleMesh.js';
import { DOORS, CENTER_SHOPS } from './mainstreet.js';

const NEAR = 70, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), kit = o => ({ head: 'none', socks: 'crew-white', shoes: 'docs', ...o }), look = o => ({ skin: 2, hair: 'short', hairColor: 'brown', beard: 'none', height: 172, ...o });
const PASSING = [
  [kit({ top: 'hoodie-grey', bottoms: 'jeans-rolled' }), look({ skin: 4, hair: 'curly', hairColor: 'black', height: 169 })], [kit({ head: 'pom-beanie', top: 'fair-isle', bottoms: 'work-pants' }), look({ skin: 1, hair: 'long', hairColor: 'auburn', height: 165 })],
  [kit({ top: 'tee-cream', over: 'chore-coat', bottoms: 'work-pants' }), look({ skin: 3, hairColor: 'grey', beard: 'moustache', height: 180 })], [kit({ top: 'tee-rust', bottoms: 'shortalls' }), look({ skin: 5, hair: 'bun', hairColor: 'black' })],
];

function create(d, T) {
  const { state, scene, camera } = d, M = centerMesh(T, world.height, EXTRA[T.id]?.bind(null, T)), all = new THREE.Group(); all.add(M.root); let t = 0, shown = '';
  const H = T.harbour ? buildHarbour({ QUAYS: T.walls ?? [], HARBOUR: T.harbour, WATERS: world.WATERS, BUILDINGS: [], PLAZAS: [], height: world.height, nearestPath: world.nearestPath, facing: world.facing }) : null; if (H) all.add(H.mesh);
  scene.add(all); if (d.mirror !== undefined) all.traverse(o => o.layers.enable(d.mirror));
  for (const [x, z, a] of T.seats ?? []) d.activities.seat({ x, z, a, n: T.name });
  const you = () => d.activities.walker()?.position ?? d.bike, folk = T.folk.map(F => ({ F, me: null, i: 0, talk: 0 }));
  for (const { F } of folk) if (F.sign) { const h = T.houses.find(q => q.name === F.sign.toUpperCase()), x = h.x + Math.sin(h.a) * (h.d / 2 + 1.2), z = h.z + Math.cos(h.a) * (h.d / 2 + 1.2); DOORS.push({ sign: F.sign, folk: true, x, z, b: { x, z }, shop: { ...CENTER_SHOPS[F.sign], who: { name: F.n, at: { walk: [F.x, F.z] } } } }); }
  const chat = w => { const words = w.F.say[w.i++ % w.F.say.length]; d.speak(w.F.n, words); w.talk = 1.4 + words.length * 0.05; };
  const strolls = (T.strolls ?? []).map((P, i) => { const L = [0]; for (let j = 1; j < P.length; j++) L.push(L.at(-1) + Math.hypot(P[j][0] - P[j - 1][0], P[j][1] - P[j - 1][1])); return { P, L, s: L.at(-1) * (0.2 + 0.3 * i % 1), dir: i % 2 ? 1 : -1, wait: 0, me: null, w: PASSING[i % PASSING.length] }; });
  const leave = w => { if (w.me) { w.me.removeFromParent(); w.me.geometry?.dispose?.(); w.me = null; } }, gone = new Set();
  function people(dt, p, open) {
    const eye = [p.x, p.y + 1.55, p.z]; let made = 0;
    for (const w of folk) {
      const { x, z, a, id } = w.F, f = Math.hypot(x - p.x, z - p.z), want = f < NEAR && open && !gone.has(id);
      if (!want) { if (f > NEAR + 15 || !open || gone.has(id)) leave(w); else if (w.me) w.me.visible = false; continue; }
      if (!w.me) { if (made++) continue; w.me = person({ kit: w.F.kit, look: w.F.look }); scene.add(w.me); } w.me.visible = true; w.talk = Math.max(0, w.talk - dt);
      if (f < 5 && !w.met) { w.met = true; act(w.me, 'wave'); } if (f > 25) w.met = false;
      liveFar(w.me, dt, { x, y: world.height(x, z), z, face: a, look: f < 5 ? eye : null, talk: w.talk > 0 }, f);
    }
    for (const w of strolls) {
      let j = 1; while (j < w.L.length - 1 && w.L[j] < w.s) j++; const k = (w.s - w.L[j - 1]) / (w.L[j] - w.L[j - 1]), [ax, az] = w.P[j - 1], [bx, bz] = w.P[j], x = ax + (bx - ax) * k, z = az + (bz - az) * k, f = Math.hypot(x - p.x, z - p.z);
      if (f > NEAR || !open) { if (f > NEAR + 15 || !open) leave(w); else if (w.me) w.me.visible = false; } else { if (!w.me) { if (made++) continue; w.me = person({ kit: w.w[0], look: w.w[1] }); scene.add(w.me); } w.me.visible = true; liveFar(w.me, dt, { x, y: world.height(x, z), z, face: Math.atan2((bx - ax) * w.dir, (bz - az) * w.dir), look: f < 4 ? eye : null }, f); }
      w.wait -= dt; if (f > 1.7 && w.wait <= 0) { w.s += w.dir * 1.15 * dt; if (w.s <= 0 || w.s >= w.L.at(-1)) { w.s = clamp(w.s, 0, w.L.at(-1)); w.dir = -w.dir; w.wait = 3 + Math.random() * 6; } }
    }
  }
  return {
    T, mesh: M, folk, all, hide(id, yes = true) { gone[yes ? 'add' : 'delete'](id); },
    marks: () => [{ x: T.mark[0], z: T.mark[1], color: T.color, icon: T.icon, kind: 'places', label: T.name }],
    here(x, z) { if (Math.hypot(x - T.mid[0], z - T.mid[1]) > T.r) return []; const out = []; for (const w of folk) { const q = Math.hypot(w.F.x - x, w.F.z - z); if (w.me?.visible && q < 3) out.push({ q, name: w.F.n, say: `talks to ${w.F.n}`, label: `talk to ${w.F.n}`, go: () => chat(w), ...(w.F.sign ? { shop: () => d.activities.openShop(w.F.sign) } : null) }); } return out.sort((a, b) => a.q - b.q); },
    // (as slackfolk.js.) Dressed here, and by the year, not the clock: a scene has no world(), and a story holds the hour and changes the month under it. Its flowers stood in the December snow.
    near() {
      if (!(all.visible = Math.hypot(camera.position.x - T.mid[0], camera.position.z - T.mid[1]) < 520 + T.r)) return false;
      const sky = d.day(), L = d.look(...T.mid), snow = clamp(d.snowLies()), key = `${L.t} ${snow.toFixed(1)}`; M.look(1 - sky.day, sky.day); if (key !== shown) { shown = key; M.snow(snow); M.year?.(L); } return true;
    },
    world(dt, now) {
      t += dt; if (!this.near()) return;
      const h = state.clock ?? 12, sky = d.day(); H?.frame(now ?? t); M.frame?.(dt, 0.25 + 0.75 * sky.day);
      const was = world.feetAt(null); people(dt, you(), !state.settings?.daynight || h > 6.5 && h < 22.5); world.feetAt(was);      // where there is a way under, they stay up on theirs
    },
  };
}
// All of this island's, as one, over whatever `was` there before.
export function createCenters(d, was) {
  const list = CENTERS.map(T => create(d, T)), base = was ?? { on: () => false, abandon() {}, here: () => [], marks: () => [], world() {}, holds: () => false, lights: () => 0 };
  return Object.assign(Object.create(base), { centers: list, here: (x, z) => [...list.flatMap(c => c.here(x, z)), ...base.here(x, z)], marks: () => [...base.marks(), ...list.flatMap(c => c.marks())], near() { base.near?.(); for (const c of list) c.near(); }, world(dt, now) { base.world(dt, now); for (const c of list) c.world(dt, now); } });
}
