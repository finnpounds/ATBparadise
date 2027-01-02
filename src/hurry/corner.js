// Draws and runs No Hurry's last ride (leg6.js has where and the words; dreamroad.js the road, dreaming.js its shape; docs/no-hurry.md, "The corner you know"). Made only with ?hurry, on Old Chainstay: fog comes down, the road you have all
// dreamed a stretch of is there where Fern Gully bends, and whichever way you go the other two come after you.
import * as world from '../world.js';
import * as R from './dreamroad.js';
import * as S from './leg6.js';
import { roadMesh } from './dreaming.js';
import { disposeBike } from '../bikeMesh.js';

const { sin, cos, min, max, hypot: hyp } = Math;
export function createCorner(k) {
  const { d, H, scene, say, keep, junk, ridden, fair } = k, { bike, state } = d, C = S.CORNER; let on = null, far = false;
  const veil = document.createElement('div'); veil.style.cssText = 'position:fixed;inset:0;z-index:97;background:#eef0ee;opacity:0;pointer-events:none;transition:opacity 1.4s';
  const css = document.createElement('style'); css.textContent = 'body.onroad #goal { opacity: 0 !important; }'; document.head.append(css);
  // mates: who was riding with you, as play.js had them, still standing at the end of way. None of them once it has been ridden: then it is only there.
  function begin(way = null, mates = []) {
    const y0 = world.height(C.x, C.z, false), road = R.laid(C.x, C.z, y0, C.turn, S.LAND, world.roadsNow(), (x, z) => world.height(x, z, false)), c = cos(C.turn), s = sin(C.turn); const g = roadMesh(k, { LAND: S.LAND, lie: (x, z) => world.height(C.x + x * c + z * s, C.z - x * s + z * c, false) - y0 });
    world.setRoads(road); g.position.set(C.x, y0, C.z); g.rotation.y = C.turn; scene.add(g);
    const P = []; if (way) for (let u = max(0, way.long - 60); u <= way.long; u += 1) { const q = way.at(u); P.push([q.x, q.z]); }
    on = { road, g, P, t: 0, said: 0, over: false, best: 0, mates: mates.map((f, i) => ({ who: f.who, g: f.g, b: f.b, s: max(0, P.length - 1 - (way.long - f.l.r.u)), v: 0, gap: 7 + 4.5 * i, side: i % 2 ? 1 : -1 })) };
    Object.assign(state.weather, { raining: false, kind: null, sky: 'fog', next: 1800 }); d.hour(state.clock); if (way) { d.sound.ting?.(660, 0.06); setTimeout(() => say(...S.KNOW, 4), 900); }
  }
  // They come along where you have been, whatever way that is; and on the road itself each goes in front for the stretch they dreamed, and the last of it is yours.
  function follow(f, dt) {
    const P = on.P, last = P.length - 1, v = hyp(bike.vx, bike.vz), you = on.road.on(bike.x, bike.z), me = on.road.on(f.b.x, f.b.z); if (f.u === undefined && you?.d < 3 && you.u > 20 && me?.d < 2 && me.u > 2) { f.u = me.u; f.off = 0.7 * f.side; }
    if (f.u !== undefined) {
      const u = you ? you.u : f.u, M = S.LEADS[f.who], ahead = u > M[0] && u < M[1] ? 6.5 : M[2], want = max(0, min(13, v + (u + ahead - f.u) * 0.5)); f.v += ((u + ahead - f.u > 0.3 || v > 1 ? want : 0) - f.v) * min(1, dt * 2.5); f.u = max(0, min(R.LONG - 3, f.u + f.v * dt));
      f.off += ((Math.abs(f.u - u) < 4.5 ? 1.35 : 0.5) * f.side - f.off) * min(1, dt * 1.5); const q = on.road.at(f.u, f.off); ridden(f.b, q, f.v, dt, f.g); return;
    }
    const want = max(0, min(13, v + (last - f.gap - f.s) * 0.6)); f.v += (((last - f.gap - f.s) > 0.3 ? want : 0) - f.v) * min(1, dt * 2.5); f.s = min(last, f.s + f.v * dt);
    const i = min(last - 1, Math.floor(f.s)), t = f.s - i, p = P[i], q = P[i + 1], j = P[max(0, i - 2)], e = P[min(last, i + 3)], a = Math.atan2(e[0] - j[0], e[1] - j[1]), o = 0.7 * f.side;
    ridden(f.b, { x: p[0] + (q[0] - p[0]) * t + cos(a) * o, z: p[1] + (q[1] - p[1]) * t - sin(a) * o, a }, f.v, dt, f.g); f.g.visible = true;
  }
  function away() {
    document.body.classList.remove('onroad');
    world.setRoads(on.road.under); scene.remove(on.g); junk(on.g); for (const f of on.mates) { scene.remove(f.g); disposeBike(f.g); } const first = H.step === 'road'; on = null; far = false; world.feetAt(null);
    const q = S.ENDS6; d.putBike(q.x, q.z, Math.atan2(C.x - q.x, C.z - q.z)); fair(); H.step = 'echelon'; keep(); setTimeout(() => { veil.style.opacity = 0; if (first) setTimeout(() => d.card(...S.CARD), 1200); }, 400); setTimeout(() => veil.remove(), 2400);
  }
  function frame(dt) {
    if (!on) { const r = hyp(bike.x - C.x, bike.z - C.z); if (r > 120) far = true; if (H.step === 'echelon' && far && r < 45) begin(); return; }
    on.t += dt; const P = on.P, e = P.at(-1); if (!e) P.push([bike.x, bike.z]); else { const m = hyp(bike.x - e[0], bike.z - e[1]), b = P.at(-2), ahead = !b || (bike.x - e[0]) * (e[0] - b[0]) + (bike.z - e[1]) * (e[1] - b[1]) > 0 || on.gone; if (m >= 1 && ahead) { on.gone = true; for (let u = 1; u <= m; u++) P.push([e[0] + (bike.x - e[0]) * u / m, e[1] + (bike.z - e[1]) * u / m]); } }
    if (P.length > 2) for (const f of on.mates) follow(f, dt);
    const q = on.road.on(bike.x, bike.z); if (!q || q.d > 4) { if (hyp(bike.x - C.x, bike.z - C.z) > 300 && !on.mates.length) { world.setRoads(on.road.under); scene.remove(on.g); junk(on.g); on = null; fair(); document.body.classList.remove('onroad'); } return; }
    on.best = max(on.best, q.u); document.body.classList.toggle('onroad', on.best > 15); const next = on.mates.length && S.ROAD_SAID[on.said]; if (next && q.u >= next[0]) { on.said++; say(next[1], next[2], 4.5); }
    if (q.u > S.OVER && !on.over) { on.over = true; document.body.append(veil); requestAnimationFrame(() => { veil.style.opacity = 1; }); setTimeout(away, 2600); }
  }
  return { begin, frame, now: () => on };
}
