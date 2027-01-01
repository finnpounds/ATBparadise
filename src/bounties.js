// The boards in the towns (Finn, 2026-12-28: "maybe bounty boards in the different little towns", "bring that up to spec"): jobs pinned on a board, each of which has you meet something made on the islands and keep
// a part of it. Rules only, no rendering, no dice of the land's: bountybook.js has the words, bountyMesh.js the looks, main.js calls it. docs/bounties.md.
// Beside the three short written jobs, and a bigger one that goes up once two of them are done, a board has two that change with every delivery (economy.js `restock`): something lost somewhere on the island, which you keep, and a spare of yours for one a grade better.
//
// state.bounty (rider save) = { on: { 'map/board/job': { k, left?, whole?, base?, been? } }, done: { key: 1 }, seen: { 'map/board': 1 } }. k: the step you are on. Nothing can be failed: late or broken pays half.
import * as world from './world.js';
import { MAP_ID, MAPS, HURRY } from './maps.js';
import { BOARDS } from './bountybook.js';
import { place, clear } from './locals.js';
import { PARTS } from './catalogue.js';
import { kept } from './resting.js';
import { gradeOf } from './brands.js';
import { restock, dice } from './economy.js';
import { doneOn } from './awards.js';
import { dupes } from './spares.js';
import { quest } from './pay.js';

export const READ = 3.4, FOUND = 3, HARD = 4.2, WHOLE = 3;      // metres to read a board, to find a thing; m/s of a landing that breaks what you carry (a guess), and how many it takes to break the lot (a guess)
const PACE = 4.4, SLACK = 30;                                   // a job against the clock: metres a second as the crow flies, and seconds to spare (guesses)
export const boards = (map = MAP_ID) => (BOARDS[map] ?? []).filter(b => b.at);
export const near = (x, z, r = READ) => boards().find(b => Math.hypot(b.at[0] - x, b.at[1] - z) < r) ?? null;
const book = s => { const b = s.bounty ??= {}; b.on ??= {}; b.done ??= {}; b.seen ??= {}; return b; };
export const keyOf = (B, j, map = MAP_ID) => `${map}/${B.id}/${j.id}`;
export const partOf = j => PARTS[j.keep[0]].find(p => p.id === j.keep[1]);
export const said = p => p.name.split(',')[0];

// ---- The two that change ----
const DULL = new Set(['frame', 'drivetrain', 'paint', 'brakeHousing', 'shiftHousing', 'frontShifter', 'adapter', 'nipples', 'ferrules', 'ringBolts', 'crankCaps', 'collar', 'frontMech', 'rotors', 'spokes', 'headlamp', 'trailer', 'post', 'rack', 'seatbag', 'framebag', 'stembag']);
const whole = p => p.by && p.id !== 'none' && !p.base && !p.custom && !p.bling && kept(p);
let shelf = null;                                               // [[slot, id, grade]] of all that can turn up
const stock = () => shelf ??= Object.keys(PARTS).filter(s => !DULL.has(s)).flatMap(s => PARTS[s].filter(whole).map(p => [s, p.id, gradeOf(p.id)]));
const seed = (B, n) => [...`${MAP_ID}${B.id}`].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, n * 7919 + 17) % 1e9;
const spots = () => [...world.SIGHTS.map(q => [`sight:${q.n}`, q.n]), ...[...new Set(world.PATHS.map(p => p.name).filter(Boolean))].map(n => [`trail:${n}`, `the ${n}`.replace(/^the (the )/i, '$1')])];
// Something lost: a sound part, now and then a very good one, at a place 150 to 700 m from the board.
export function lost(s, B, n = restock(s)) {
  const roll = dice(seed(B, n)), g = (r => r < 0.5 ? 1 : r < 0.92 ? 2 : 3)(roll()), all = stock().filter(q => q[2] === g), [slot, id] = all[Math.floor(roll() * all.length)];
  const by = spots().map(q => [...q, place(q[0], { x: B.at[0], z: B.at[1] })]).filter(q => q[2] && (d => d > 150 && d < 700)(Math.hypot(q[2].x - B.at[0], q[2].z - B.at[1])) && world.surfaceAt(q[2].x, q[2].z) !== 'water');
  if (!by.length) return null;
  const [at, name] = by[Math.floor(roll() * by.length)], p = PARTS[slot].find(q => q.id === id), what = said(p);
  return { id: `lost${n}`, title: `Lost: ${what}`, note: `Last seen near ${name}. Find it and it’s yours.`, keep: [slot, id], pay: 2, turn: true, steps: [{ kind: 'find', at, what: 'part', goal: `Find the ${what} near ${name}`, ok: 'Under a leaf, more or less. Finders keepers: it says so on the card.' }] };
}
// Your spare for one a grade better, once a delivery. Up to Heirloom: nobody gives a Unicorn away.
export const spares = s => dupes(s).map(([slot, id, c], i) => ({ i, slot, id, c, grade: gradeOf(id) })).filter(q => !DULL.has(q.slot) && q.grade < 3 && stock().some(t => t[0] === q.slot && t[2] === q.grade + 1)).sort((a, b) => b.grade - a.grade);
export const traded = (s, B) => !!book(s).done[`${MAP_ID}/${B.id}/swap${restock(s)}`];
export function swap(s, B, q) {                                 // gives the pile's copy up; returns [slot, id] of what comes back, for main.js to hand over
  const roll = dice(seed(B, restock(s)) + q.i + 5), all = stock().filter(t => t[0] === q.slot && t[2] === q.grade + 1), fresh = all.filter(t => s.owned[t[0]]?.[t[1]] === undefined), from = fresh.length ? fresh : all;
  dupes(s).splice(q.i, 1); tidy(s); book(s).done[`${MAP_ID}/${B.id}/swap${restock(s)}`] = 1;
  return from[Math.floor(roll() * from.length)].slice(0, 2);
}
// What changed long ago is forgotten, so the save doesn't grow.
function tidy(s) { const b = book(s), n = restock(s); for (const k in b.done) { const m = k.match(/\/(?:lost|swap)(\d+)$/); if (m && +m[1] < n) delete b.done[k]; } }

// In No Hurry you ride from one island to the next, and not back (Finn, 2026-12-31, sent from Clearanceville to Monte Cassetta: "I feel like it's not in the game"). A job for another island is not pinned up,
// and one you have on already waits: kept, but not listed or followed, till you are on its island. Everywhere else there are trains to all of them.
let apart = HURRY;
export const oneByOne = on => { apart = on; };                  // for bountycheck.mjs
const beyond = (key, st) => apart && mapOf(key, st) !== MAP_ID;
export const waiting = (s, key) => { const o = s.bounty?.on?.[key], st = o && jobOf(key, o)?.steps[o.k]; return !!st && beyond(key, st); };

// ---- The cards ----
// Everything on a board: [{ key, job, on (the step's words, or undefined), done }], what is done last.
export function cards(s, B) {
  const b = book(s), turn = lost(s, B), held = Object.entries(b.on).filter(([k, o]) => o.job && k.startsWith(`${MAP_ID}/${B.id}/`)).map(([, o]) => o.job);     // one from an older delivery that you still have on
  const two = B.jobs.filter(j => !j.big && b.done[keyOf(B, j)]).length >= 2;                    // the big one is pinned up once you've shown willing
  return [...B.jobs.filter(j => !j.big || two || b.on[keyOf(B, j)]), ...held, ...(turn && !held.length ? [turn] : [])].map(j => { const key = keyOf(B, j), o = b.on[key]; const st = o && j.steps[o.k], waits = !!st && beyond(key, st); return { key, job: j, on: waits ? `it waits till you get to ${MAPS[st.map].name}` : st?.goal, waits, done: !!b.done[key] }; }).filter(c => !(c.done && c.job.turn) && (c.on || c.done || !c.job.steps.some(t => beyond(c.key, t)))).sort((p, q) => p.done - q.done);
}
const jobOf = (key, o) => { const [map, id, j] = key.split('/'); return o?.job ?? BOARDS[map]?.find(b => b.id === id)?.jobs.find(q => q.id === j); };
export const boardOf = key => { const [map, id] = key.split('/'); return BOARDS[map]?.find(b => b.id === id); };
const mapOf = (key, st) => st.map ?? key.split('/')[0];
export const read = (s, B) => { const b = book(s), k = `${MAP_ID}/${B.id}`, was = b.seen[k]; b.seen[k] = 1; return !was; };
export const seen = (s, B) => !!s.bounty?.seen?.[`${MAP_ID}/${B.id}`];
export function take(s, B, j) { const o = book(s).on[keyOf(B, j)] = { k: 0, ...(j.turn && { job: j }) }; begin(s, keyOf(B, j), o); return keyOf(B, j); }
export function drop(s, key) { delete book(s).on[key]; }
function begin(s, key, o) {
  const st = jobOf(key, o).steps[o.k];
  for (const k of ['left', 'base', 'been', 'whole']) delete o[k];
  if (st.gentle) o.whole = WHOLE;
  if (st.kind === 'act') o.base = countOf(s, key, st);
}
// A clock waits until the job is the one you follow and you are off from the board: you can take every job there is, and they don't all run at once (Finn, 2026-12-31).
const wind = (o, st, x, z) => { const p = place(st.at, { x, z }); o.left = p ? Math.round(Math.hypot(p.x - x, p.z - z) / PACE + SLACK) : 120; };
const countOf = (s, key, st) => doneOn(s, mapOf(key, st), st.id)?.n ?? 0;

// Where the thing you look for lies: on clear ground beside its place, always the same.
const lies = new Map();
export function lieOf(at) {
  if (lies.has(at)) return lies.get(at);
  const p = place(at); let got = null;
  for (let r = 4; p && r <= 16 && !got; r += 2) for (let k = 0; k < 12 && !got; k++) { const a = k * 2.4 + r, x = p.x + Math.sin(a) * r, z = p.z + Math.cos(a) * r; if (clear(x, z, 0.8, 0.7)) got = { x, z }; }
  lies.set(at, got ?? (p && { x: p.x, z: p.z })); return lies.get(at);
}
// The jobs you have on, as things to do here: [{ key, job, step, k, of, at (or null: anywhere), away (the island it is on, if not this), left, whole }].
export function open(s) {
  return Object.entries(s.bounty?.on ?? {}).map(([key, o]) => {
    const job = jobOf(key, o); if (!job?.steps[o.k] || beyond(key, job.steps[o.k])) return null;
    const st = job.steps[o.k], map = mapOf(key, st), here = map === MAP_ID, at = here && st.at ? st.kind === 'find' ? lieOf(st.at) : place(st.at) : null;
    return { key, job, step: st, k: o.k, of: job.steps.length, at, r: st.kind === 'find' ? FOUND : Math.max(6, Math.min(12, at?.r ?? 6)), away: here ? null : map, left: o.left, whole: o.whole, been: o.been, got: st.kind === 'act' && here ? countOf(s, key, st) - o.base : 0 };
  }).filter(Boolean);
}
// A few times a second, with where you are: [{ kind: 'step' | 'done' | 'late', ...open, next, pay, half, keep }]. main.js hands the part over and says it. on: the key of the one you follow.
export function tick(s, x, z, dt, dark = false, on = null) {
  const out = [];
  for (const q of open(s)) {
    const o = s.bounty.on[q.key], st = q.step;
    if (st.clock && o.left === undefined && q.key === on && !q.away && !near(x, z)) wind(o, st, x, z);
    if (o.left > 0 && (o.left -= dt) <= 0) { o.left = 0; out.push({ kind: 'late', ...q }); }
    if (q.away) continue;
    if (st.kind === 'act') { if (q.got < st.n) continue; }
    else { if (!q.at || Math.hypot(q.at.x - x, q.at.z - z) > q.r) { delete o.been; continue; } if (st.dark && !dark) { if (!o.been) { o.been = dt; out.push({ kind: 'early', ...q }); } continue; } if (st.stay && (o.been = (o.been ?? 0) + dt) < st.stay) { if (o.been === dt) out.push({ kind: 'stay', ...q }); continue; } }
    if (o.left === 0 || o.whole === 0) o.half = 1;
    const next = q.job.steps[++o.k];
    if (next) { begin(s, q.key, o); out.push({ kind: 'step', ...q, next }); continue; }
    delete s.bounty.on[q.key]; tidy(s); s.bounty.done[q.key] = 1;
    const pay = Math.round(quest(q.job.pay) * (o.half ? 0.5 : 1)); s.caps += pay;
    out.push({ kind: 'done', ...q, pay, half: !!o.half, keep: q.job.keep });
  }
  return out;
}
// A landing: what you carry may not have liked it. Returns the jobs that lost something.
export function thump(s, impact) {
  if (impact < HARD) return [];
  return open(s).filter(q => q.whole > 0 && !q.away).map(q => { const o = s.bounty.on[q.key]; o.whole--; return { ...q, whole: o.whole }; });
}
// What the mission book lists. station: where the trains go from, or null.
export function missions(s, station) {
  const out = open(s).map(q => ({ id: `bounty:${q.key}`, group: GROUP, title: q.away ? `${q.step.goal}` : q.step.goal + (q.step.n > 1 ? ` ${Math.min(q.got, q.step.n)}/${q.step.n}` : ''),
    note: [q.away && `By train, from ${station?.name ?? 'the station'}`, q.step.dark && 'After dark', q.whole !== undefined && (q.whole ? 'Easy on the landings' : 'It didn’t survive. Take it anyway'), q.step.clock && q.left === undefined && 'The clock starts when you follow it and set off', q.left !== undefined && (q.left ? `${Math.ceil(q.left)} s` : 'Late, but take it anyway')].filter(Boolean).join(' · ') || q.job.title,
    at: q.away ? station && { x: station.x, z: station.z } : q.at && { x: q.at.x, z: q.at.z }, page: { where: `${boardOf(q.key).name} board`, say: q.job.note, pay: quest(q.job.pay), steps: q.job.steps.map((t, i) => [t.goal, i < q.k ? 'done' : i === q.k ? 'now' : 'later']) } }));
  for (const B of boards()) if (!seen(s, B)) out.push({ id: `bounty:board:${B.id}`, group: GROUP, title: `Read the board in ${B.name}`, note: 'Small jobs. You keep a part from each', at: { x: B.at[0], z: B.at[1] }, page: {} });
  return out;
}
export const GROUP = 'From the boards';
export const tally = s => ({ got: Object.entries(BOARDS).reduce((n, [m, list]) => n + list.reduce((k, B) => k + B.jobs.filter(j => s.bounty?.done?.[keyOf(B, j, m)]).length, 0), 0), of: Object.values(BOARDS).flat().reduce((n, B) => n + B.jobs.length, 0) });
// Each board is solid, and nothing hangs in front of it. Last of all that is laid (main.js, check.mjs), in Explore.
let laid = false;
export function layBoards() {
  if (laid) return; laid = true;
  world.asLaidOut(() => { for (const B of boards()) { const [x, z, a] = B.at; world.addSolid(x, z, Math.sin(a), Math.cos(a), 1.2, 0.12, 2.5, world.height(x, z, false) + 2.5); world.clearLanes([[x, z, x + Math.sin(a) * 3, z + Math.cos(a) * 3, 1.5]]); } });
}
