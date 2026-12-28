// What goes with the cameras and the binoculars (Finn, 2026-12-28: "continue with item analysis as well. guns and such, binoculars, cameras, etc etc", then of the drawn page "your ideas here are all the right ones"):
// a tripod that takes your picture as you ride through it, a bird squeaker and a field notebook. Rules only: photo.js shows them. All the numbers are guesses.
import { MAPS } from './maps.js';

export const KIT = {
  tripod: { icon: '🎬', name: 'Tripod', price: 8, note: 'Stand the camera on it, get on the bike and ride through your own picture' },
  squeaker: { icon: '🐤', name: 'Bird squeaker', price: 4, note: 'Birch and pewter. Twist it, and whatever is shy comes closer for a look' },
  notebook: { icon: '📓', name: 'Field notebook', price: 6, note: 'Every bird you name gets drawn in it, with the place and the weather' },
};
export const kitOf = state => ((state.gear ??= {}).kit ??= []);
export const hasKit = (state, id) => !!state.gear?.kit?.includes(id);
export function giveKit(state, id) { if (KIT[id] && !hasKit(state, id)) kitOf(state).push(id); }

// ---- The tripod: it stays where it is put, and takes one as whoever is in it crosses the middle ----
export const SHOTS = 6, FARTHEST = 160, NEAREST = 1.5, TALL = 0.09;   // pictures before it goes back in the bag; metres off before it does so by itself; how near and how small (of the frame's height) you may be
export const newStand = at => ({ ...at, left: SHOTS, wait: 1.5, side: null, still: 0 });
// Where a point stands in its picture: across (-1 to 1), up, and how much of the height something h tall fills; or null behind it. st: { x, y, z, yaw, pitch }, fov in degrees up the picture.
export function inPicture(st, p, h, fov, aspect) {
  const dx = p[0] - st.x, dy = p[1] - st.y, dz = p[2] - st.z, fx = Math.sin(st.yaw), fz = Math.cos(st.yaw), cp = Math.cos(st.pitch), sp = Math.sin(st.pitch);
  const flat = dx * fx + dz * fz, deep = flat * cp + dy * sp, t = Math.tan(fov * Math.PI / 360);
  if (deep < NEAREST) return null;
  return { across: (dz * fx - dx * fz) / (deep * t * aspect), up: (dy * cp - flat * sp) / (deep * t), fill: h / (2 * deep * t), deep };
}
// A frame of it: does it take one now? Riding, as you cross the middle, or come as near to it as you are going to; on foot, once you have stood still in it for two seconds.
export function standStep(st, dt, q, v) {
  if ((st.wait -= dt) > 0) { st.side = null; return false; }
  if (!q || Math.abs(q.across) > 0.92 || Math.abs(q.up) > 0.95 || q.fill < TALL) { st.side = null; st.off = null; st.still = 0; return false; }
  const side = Math.sign(q.across) || 1, off = Math.abs(q.across);
  const crossed = st.side != null && (side !== st.side || (off > st.off + 0.02 && st.off < 0.45));   // over the middle, or on its way out again without having got there
  const near = v > 1 && off < 0.12 && q.fill > 0.5;                                                       // coming straight at it
  st.still = v < 0.3 ? st.still + dt : 0;
  st.side = side; st.off = Math.min(st.off ?? 9, off);
  if (!(v > 1 && crossed) && !near && st.still < 2) return false;
  Object.assign(st, { wait: st.still >= 2 ? 6 : 2.5, side: null, off: null, still: 0, left: st.left - 1 });
  return true;
}

// ---- The notebook: a page for each bird, the first time it is seen with the book in the bag ----
export const SKIES = { rain: 'in the rain', snow: 'in the snow', dark: 'after dark', dawn: 'at first light', dusk: 'at dusk', clear: '' };
export function noteBird(state, id, at) {
  const e = state.birds?.[id];
  if (!hasKit(state, 'notebook') || !e || e.note) return false;
  e.note = { map: at.map, month: at.month, sky: SKIES[at.sky] != null ? at.sky : 'clear' };
  return true;
}
export const skyOf = ({ raining, snowing, hour }) => snowing ? 'snow' : raining ? 'rain' : hour < 4.5 || hour > 21 ? 'dark' : hour < 7.5 ? 'dawn' : hour > 18.5 ? 'dusk' : 'clear';
export const noteLine = (n, months) => `${MAPS[n.map]?.name ?? 'Somewhere'}, ${months[n.month] ?? ''}${SKIES[n.sky] ? `, ${SKIES[n.sky]}` : ''}`;
const hex = c => `#${(c >>> 0).toString(16).padStart(6, '0')}`;
// The drawing: the bird from the side in coloured pencil, out of its own colours (birds.js look: back, breast, head, wing, tail, bill, a mark). An SVG, as text.
export function sketch(sp) {
  const [back, breast, head, wing, tail, bill, mark] = sp.look, S = sp.shape ?? {}, legs = 14 + (S.legs ?? 0) * 26, neck = (S.neck ?? 0) * 26, up = 40 - neck, B = 9 + (S.bill?.[0] ?? 1) * 4, by = 58 + legs;
  const line = 'stroke="#4a4038" stroke-width="1" stroke-linejoin="round"', hx = 66 + neck * 0.25;
  const extra = !mark ? '' : mark[0] === 'crest' ? `<path d="M${hx - 3} ${up - 8} l-7 -9 l12 6z" fill="${hex(mark[1])}" ${line}/>`
    : mark[0] === 'cap' ? `<path d="M${hx - 10} ${up - 3} a10 10 0 0 1 19 -2z" fill="${hex(mark[1])}"/>` : mark[0] === 'nape' ? `<circle cx="${hx - 8}" cy="${up - 4}" r="3.4" fill="${hex(mark[1])}"/>`
    : mark[0] === 'collar' ? `<path d="M${hx - 9} ${up + 6} a11 11 0 0 0 17 1 l1 3 a13 13 0 0 1 -19 -1z" fill="${hex(mark[1])}"/>` : mark[0] === 'throat' ? `<circle cx="${hx + 5}" cy="${up + 9}" r="3.6" fill="${hex(mark[1])}"/>`
    : mark[0] === 'shoulder' ? `<ellipse cx="57" cy="50" rx="6" ry="4" fill="${hex(mark[1])}"/>` : `<circle cx="${hx + 1}" cy="${up + 3}" r="4" fill="${hex(mark[1])}"/>`;
  return `<svg viewBox="0 0 110 ${Math.round(by + 8)}" aria-hidden="true"><g ${line}>`
    + `<path d="M44 66 L43 ${by} h-4 h9 M54 67 L54 ${by} h-4 h9" fill="none"/><path d="M34 55 L6 68 l3 5 L38 64z" fill="${hex(tail)}"/>`
    + (neck > 3 ? `<path d="M58 52 L${hx - 5} ${up} L${hx + 5} ${up + 3} L68 56z" fill="${hex(head)}"/>` : '')
    + `<path d="M30 57 C34 42 56 36 68 44 C76 52 68 68 50 70 C40 70 33 66 30 57z" fill="${hex(back)}"/><path d="M44 68 C58 70 72 62 71 50 C64 60 54 64 42 64z" fill="${hex(breast)}" stroke="none"/>`
    + `<path d="M62 48 C52 44 38 50 24 63 C40 64 56 62 62 48z" fill="${hex(wing)}"/><path d="M${hx + 8} ${up - 2} l${B} 3 l-${B} 3z" fill="${hex(bill)}"/><circle cx="${hx}" cy="${up}" r="10" fill="${hex(head)}"/></g>`
    + `${extra}<circle cx="${hx + 4}" cy="${up - 2}" r="1.5" fill="#111"/><path d="M34 60 l14 -8 M40 62 l14 -9 M47 62 l10 -8" stroke="#4a4038" stroke-width=".5" opacity=".6"/></svg>`;
}
