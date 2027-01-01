// "Find Wren?" (docs/story-arc.md): what you have worked out about where she is, in your own hand, on the back of the envelope the job came in. Finn, 2026-12-31: "there should be better notes you take on "where is wren" and maybe one of
// your tasks when you get to the island is find wren?" You start it on the first evening; each island adds a line of your own, and a wrong guess is crossed out once you know better. It is in your pockets and on the list of missions,
// and a new line is written where you can see it, small and out of the way, as soon as you are free to ride. The words and when each is true are FIND in words.js.
import { YEAR, YEAR_STEPS } from './story.js';
import { load, note, noted } from '../second/save.js';
import { FIND } from './words.js';
import { HAND } from './kit.js';

const PW = 640, PH = 860, ORDER = YEAR.flatMap(p => (YEAR_STEPS[p.id] ?? []).map(([s]) => `${p.id}.${s}`)), at = k => ORDER.indexOf(k);
// The lines there are by now, and which of them are crossed out. now: { part, step }; a line is there once the step it comes from is behind you.
export function lines(now = load()) {
  const n = now.part === 'end' ? Infinity : now.step ? at(`${now.part}.${now.step}`) : ORDER.findIndex(k => k.startsWith(`${now.part}.`)), past = k => n >= 0 && at(k) < n;
  return FIND.notes.filter(q => past(q.after)).map(q => ({ ...q, gone: !!q.not && past(q.not) }));
}
// The newest thing still believed, for the list of missions.
export const latest = () => lines().filter(q => !q.gone).pop()?.says ?? '';
export const looking = () => { const l = lines(); return l.length > 0 && !l.some(q => q.done); };

// One side of the envelope. k: how much of the last `fresh` lines is written yet, 0 to 1.
function side(rows, head, fresh = 0, k = 1, struck = 1, was = []) {
  const el = document.createElement('canvas'), c = el.getContext('2d'); el.width = PW; el.height = PH; c.fillStyle = '#e9dcbc'; c.fillRect(0, 0, PW, PH); c.strokeStyle = '#c9b88e'; c.lineWidth = 3; c.lineCap = 'round';
  c.beginPath(); c.moveTo(0, 0); c.lineTo(PW / 2, 118); c.lineTo(PW, 0); c.moveTo(0, PH); c.lineTo(PW * 0.42, PH - 96); c.moveTo(PW, PH); c.lineTo(PW * 0.58, PH - 96); c.stroke();
  const write = (s, x, y, size, bold, part = 1) => { c.font = `${bold ? 700 : 400} ${size}px ${HAND}`; const w = c.measureText(s).width, room = PW - x - 24; if (w > room) c.font = `${bold ? 700 : 400} ${size * room / w}px ${HAND}`; c.fillStyle = '#2f3f6b'; c.fillText(s.slice(0, Math.ceil(s.length * part)), x, y); return Math.min(PW - 2 * x, c.measureText(s).width); };
  write(head, 44, 176, 62, true); rows.forEach((q, i) => {
    const y = 252 + i * 54, mine = i >= rows.length - fresh ? Math.max(0, Math.min(1, k * fresh - (i - rows.length + fresh))) : 1, w = write(q.says, 52, y, 42, false, mine);
    const cut = was.includes(q.says) ? 1 : struck; if (q.gone && cut > 0 && mine === 1) { c.strokeStyle = '#a8482f'; c.lineWidth = 6; c.beginPath(); c.moveTo(46, y - 12); c.quadraticCurveTo(46 + (6 + w / 2) * cut, y - 12 - 10 * cut, 46 + (12 + w) * cut, y - 11); c.stroke(); }
    if (q.done && mine === 1) { c.strokeStyle = '#a8482f'; c.lineWidth = 9; c.beginPath(); c.moveTo(66 + w, y - 18); c.lineTo(84 + w, y - 2); c.lineTo(118 + w, y - 44); c.stroke(); }
  }); return el;
}
const LONG = 11, sides = l => [l.filter(q => !q.over), l.filter(q => q.over)].filter(r => r.length).map(r => r.slice(0, LONG));
export function findPocket() { const l = lines(); return l.length ? [{ icon: '✉️', name: FIND.name, note: latest(), use: FIND.look, look: () => sides(l).map((r, i) => side(r, i ? FIND.over : FIND.head)) }] : []; }
export const findMission = () => looking() ? [{ id: 'find', group: 'Story', title: FIND.mission, note: latest(), at: null }] : [];

// Written while you look on. big: in the middle, by a button (the first of it, and the last); else small, to one side, and it goes by itself. Gives nothing back; does nothing if there is nothing new.
export function* jotFind({ S, sound, rand = Math.random }, { big = false, words = FIND.write, now = load() } = {}) {
  const l = lines(now), out = l.filter(q => q.gone).map(q => q.says), [had = 0, was = []] = noted('found') ?? [], all = sides(l), page = all[all.length - 1] ?? [], fresh = Math.max(0, Math.min(page.length, l.length - had)), cross = page.some(q => q.gone && !was.includes(q.says)); if (!fresh && !cross) return;
  const wrap = Object.assign(document.createElement('div'), { id: 'jot' }), draw = (k, cut = 0) => wrap.replaceChildren(Object.assign(side(page, all.length > 1 ? FIND.over : FIND.head, fresh, k, cut, was), { style: `display:block;height:${big ? 'min(68vh,120vw)' : 'min(46vh,62vw)'}` })), put = k => { wrap.style.opacity = k; wrap.style.transform = big ? `translate(-50%,${k ? -50 : -40}%) rotate(-1.4deg)` : `translate(${k ? 0 : 24}px,0) rotate(1.6deg)`; };
  Object.assign(wrap.style, { position: 'fixed', ...big ? { left: '50%', top: '46%' } : { right: '4vw', top: '12vh' }, transition: 'opacity .3s, transform .3s', zIndex: 61, pointerEvents: 'none', boxShadow: '0 12px 40px #0008' }); put(0); draw(0); document.body.append(wrap); S.later(() => wrap.remove()); sound.page(); yield; put(1);
  yield* S.wait(0.7); if (big) yield* S.press(words); note('found', [l.length, out]); const T = fresh ? 0.4 + 0.75 * Math.min(4, fresh) : 0; let s = 0; for (let t = 0; t < T;) { const dt = yield; t += dt; draw(Math.min(1, t / T)); if ((s += dt) > 0.09) { s = 0; sound.tone({ noise: true, freq: 3400 + 900 * rand(), len: 0.05, vol: 0.012 }); } }
  if (cross) { yield* S.wait(0.4); sound.tone({ noise: true, freq: 2200, len: 0.3, vol: 0.025 }); for (let t = 0; t < 0.35;) { t += yield; draw(1, Math.min(1, t / 0.35)); } }
  yield* S.wait(big ? 1.1 : 3.4); if (big) yield* S.press(FIND.keep); sound.page(); put(0); yield* S.wait(0.35); wrap.remove();
}
// In a free stretch: whatever is new since you last wrote, once nobody has said anything for a while.
export function* jotting(D) { let still = 0; for (; still < 6;) { const dt = yield; still = D.S.quiet && !D.apart && !D.S.dark ? still + dt : 0; } yield* jotFind(D); }
