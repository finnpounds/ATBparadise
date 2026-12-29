// Quick hands on foot (Finn, 2026-12-24: "I also really like the first person shooter controls. It'd be cool to ... have something like
// that for just the third person or the first person ... if you're able to shoot and throw and smoke and do all that stuff, like much
// easier"): what is in hand works while you walk, the way paintball does, with no mode to go into and none to come out of. Here are the
// sums (how hard a throw is, where the crosshair points, which slot of the wheel) and the wheel's drawing; activities.js runs it
// (handsFirst, handsThen). The sums have no rendering, so check.mjs runs them.
import { sightIn } from './throws.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// A throw on the move: a tap is an easy lob, held for FULL seconds all you have, and it stays there till you let go. (Guesses.)
export const TAP = 0.3, FULL = 0.75;
export const powerAt = t => TAP + (1 - TAP) * clamp(t / FULL, 0, 1);
// How steeply it leaves, from how far up or down you look (footPitch, radians): looking level it is a good flat drive.
export const loftAt = look => clamp(0.12 + 0.9 * look, -0.6, 0.8);

export const HOT = 1.3;                              // s a slingshot or gun stays up after the last shot
export const AIM = { third: 42, first: 40, far: 1.75, side: 0.55 };   // L2 held: how narrow the view, and how close over the shoulder (m)
// A gun that needs work between shots is worked by itself here: a lever or a crossbow as soon as it has gone off, a pump gun kept pumped.
export const quickGun = g => g.type === 'pump' ? { ...g, type: 'pistol', cock: 0.8 } : g.type === 'lever' || g.type === 'crossbow' || g.type === 'rifle' || g.type === 'shotgun' ? { ...g, type: 'pistol' } : g;

// What the crosshair is on: from the camera, cam [x, y, z], along dir (unit), starting `from` metres out so nothing between you and the
// camera counts. free(x, y, z): nothing there. marks: [[x, y, z, r]] small things to hit, which count if the crosshair is within r of them,
// farther out than REACH too if the way there is open as far as that.
export const REACH = 45;                             // m: with nothing nearer, aimed at a point this far out
export function crosshairOn(cam, dir, from, free, marks = []) {
  let far = REACH;
  for (let d = from; d < REACH; d += 0.4) if (!free(cam[0] + dir[0] * d, cam[1] + dir[1] * d, cam[2] + dir[2] * d)) { far = d; break; }
  for (const [x, y, z, r] of marks) {
    const d = (x - cam[0]) * dir[0] + (y - cam[1]) * dir[1] + (z - cam[2]) * dir[2];
    if (d > from && (d < far + 1 || far === REACH) && Math.hypot(cam[0] + dir[0] * d - x, cam[1] + dir[1] * d - y, cam[2] + dir[2] * d - z) < r) far = d;
  }
  return [cam[0] + dir[0] * far, cam[1] + dir[1] * far, cam[2] + dir[2] * far];
}
// Somebody moving under the crosshair ({ x, y, z, r, vx, vy, vz }, horsering.js) is shot at where they will be when it gets there: you hold it on them, and that is enough. Or null.
export function leadOn(marks, cam, dir, eye, g) {
  let best = null, near = 1; for (const o of marks ?? []) { if (o.vx === undefined) continue; const v = [o.x - cam[0], o.y - cam[1], o.z - cam[2]], d = v[0] * dir[0] + v[1] * dir[1] + v[2] * dir[2]; if (d < 2 || d > 60) continue; const off = Math.hypot(v[0] - dir[0] * d, v[1] - dir[1] * d, v[2] - dir[2] * d) / (o.r * 1.15 + 0.012 * d); if (off < near) { near = off; best = o; } }
  if (!best) return null; const t = Math.hypot(best.x - eye[0], best.y - eye[1], best.z - eye[2]) / g.muzzle; return [best.x + best.vx * t, best.y + best.vy * t, best.z + best.vz * t];
}
// The way to shoot g from the eye so a full-power shot goes through that point: { yaw, pitch }. The drop is allowed for.
export function shotAt(eye, to, g) {
  const dx = to[0] - eye[0], dz = to[2] - eye[2], far = Math.max(1, Math.hypot(dx, dz));
  return { yaw: Math.atan2(dx, dz), pitch: sightIn(Math.atan2(to[1] - eye[1], far), g, far), far };
}

// The wheel: which of n slots a stick pushed to (x, y down) is on, the first at the top and on clockwise; -1 let go.
export const slotAt = (n, x, y) => Math.hypot(x, y) < 0.5 ? -1 : Math.round(((Math.atan2(x, -y) / (2 * Math.PI) + 1) % 1) * n) % n;
// What a tap of R1 goes round: empty hands and what you play with. The rest (axe, camera, phone, drinks, cans) is on the wheel and the number keys, so
// the round stays short (Claude's pick). From one of those, a tap is empty hands. With nothing to play with, it goes round all there is.
export const ROUND = ['', 'disc', 'sling', 'rifle', 'shotgun', 'kendama', 'rod'];
export function nextInHand(list, hand) {             // list: [{ id }], what you can hold; hand: the id now. Returns the next one's place in it.
  const short = list.filter(h => ROUND.includes(h.id)), round = short.length > 1 ? short : list;
  return list.indexOf(round[(round.findIndex(h => h.id === hand) + 1) % round.length]);
}
export const SWAP_SHOWN = 1.6;                       // s the sign of what is in hand now stays up (a guess)
export const HOLD = 0.2;                             // s R1 is held before it is the wheel; let go sooner it is a tap
export function makeWheel() {
  const el = document.createElement('div'), R = 150;
  el.className = 'foot-ui';
  Object.assign(el.style, { position: 'fixed', left: '50%', top: '50%', width: `${2 * R + 76}px`, height: `${2 * R + 76}px`, transform: 'translate(-50%,-50%)', borderRadius: '50%', display: 'none',
    background: 'radial-gradient(circle, rgba(20,20,22,.35) 40%, rgba(20,20,22,.82) 46%)', color: '#fff', font: '600 11px system-ui, sans-serif', zIndex: 21, pointerEvents: 'none' });
  document.body.append(el);
  let html = '';
  return {
    show(list, on) {
      const mid = R + 38, next = list.map((h, i) => {
        const a = i / list.length * 2 * Math.PI, x = mid + R * Math.sin(a), y = mid - R * Math.cos(a);
        return `<div style="position:absolute;left:${x.toFixed(0)}px;top:${y.toFixed(0)}px;width:52px;height:52px;margin:-28px;border-radius:10px;display:flex;flex-direction:column;align-items:center;justify-content:center;`
          + `background:${i === on ? '#4a3f12' : '#2b2b30'};border:2px solid ${i === on ? '#facc15' : '#45454c'}"><div style="font-size:24px;line-height:1">${h.icon}</div><div style="font-size:9px;opacity:.85;margin-top:2px">${h.short ?? h.name.split(' ')[0].slice(0, 7)}</div></div>`;
      }).join('') + `<div style="position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:180px;text-align:center;font-size:16px;text-shadow:0 1px 3px #000">${list[on]?.name ?? ''}</div>`;
      if (next !== html) el.innerHTML = html = next;
      el.style.display = 'block';
    },
    hide() { if (el.style.display !== 'none') el.style.display = 'none'; },
  };
}
