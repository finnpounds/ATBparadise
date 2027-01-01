// The towns' boards at work in Explore (bounties.js has the rules, bountyMesh.js the looks, bountyCards.js the papers close up): draws the boards here and what lies about to be found, opens one, keeps count of the jobs you
// have on, and says what came of them. main.js calls it once a frame and asks it what is here, what to mark and what to list.
import * as world from './world.js';
import * as B from './bounties.js';
import { boardMesh, thingMesh } from './bountyMesh.js';
import { pinned } from './bountyCards.js';
import { MAP_ID } from './maps.js';
import { PARTS } from './catalogue.js';
import { gradeOf, short } from './brands.js';
import { GRADES } from './makers.js';
import { quest } from './pay.js';

const REACH = 150;
export function createBountyTown({ scene, state, sound, menu, award, speak, toast, save, track, letGo = () => {}, book, station }) {
  const meshes = new Map(), things = new Map(); let since = 0;
  const looks = b => B.cards(state, b).filter(c => !c.job.turn && (!c.job.big || !c.done)).sort((p, q) => b.jobs.indexOf(p.job) - b.jobs.indexOf(q.job)).map(c => ({ title: c.job.title, done: c.done })).concat({ title: 'Lost' }, { title: 'One for one', done: B.traded(state, b) });
  function build(b) {
    const g = boardMesh(b.name, looks(b)); g.position.set(b.at[0], world.height(b.at[0], b.at[1]), b.at[1]); g.rotation.y = b.at[2]; scene.add(g); meshes.set(b, g); return g;
  }
  const redraw = b => { const g = meshes.get(b); if (g) g.userData.redraw(looks(b)); };
  const named = p => `${short(p.by)} ${p.name}`;

  // Taking a job leaves you at the board, on the same paper, so you can go along and take the lot (Finn, 2026-12-31: "make it so you can like accept them all"). The first is followed if nothing else is; the rest wait in the mission book.
  const idOf = key => `bounty:${key}`, mine = key => state.tracked === idOf(key);
  function open(b, sel = 0) {
    const first = B.read(state, b), all = B.cards(state, b), traded = B.traded(state, b), spare = B.spares(state), held = B.open(state).length;
    if (first) redraw(b);
    const list = all.map(c => ({ title: c.job.title, note: c.job.note, on: c.on && `${mine(c.key) ? '★ Following' : '✓ On your list'}: ${c.on}`, verb: c.on ? 'Follow or pin back' : c.done ? 'Done' : 'Accept', done: c.done, keep: c.job.keep, pay: quest(c.job.pay),
      go: () => {
        if (c.done) return toast(`Done. You kept the ${named(B.partOf(c.job))}.`);
        if (c.on) return onIt(b, c);
        const key = B.take(state, b, c.job); sound.pickup(); track(idOf(key), false, true); redraw(b); save();
        open(b, list.findIndex(o => o.key === c.key));
      }, key: c.key }));
    list.splice(all.filter(c => !c.done).length, 0, { title: 'One for one', note: traded ? 'Taken today. Somebody pins up a new one with the next delivery.' : spare.length ? 'Any spare of yours for one of the same kind, a grade better. Surprise me and I’ll surprise you.' : 'Any spare part for one a grade better. You have no spares yet: find a second of something.', done: traded, verb: 'Trade',
      go: () => traded ? toast('A new one goes up with the next delivery.') : spare.length ? setTimeout(() => trade(b, spare)) : toast('A spare is a second copy of a part. They pile up in your garage.') });
    menu(`${b.name} board`, list, { sel, pins: pinned(list), back: held ? 'Ride on' : 'Leave it', other: held ? { what: `Your missions (${held})`, go: () => book(B.GROUP) } : null });
  }
  function onIt(b, c) {
    const back = () => open(b, Math.max(0, B.cards(state, b).filter(q => !q.done).findIndex(q => q.key === c.key)));
    setTimeout(() => menu(c.job.title, [...c.waits ? [] : [{ label: mine(c.key) ? 'You’re following this one' : 'Follow this one', note: c.on, go: () => { track(idOf(c.key), true); back(); } }], { label: 'Pin it back up', note: c.waits ? 'Somebody who is going there might' : 'Somebody else might. You can take it again', go: () => { const q = B.open(state).find(t => t.key === c.key); B.drop(state, c.key); if (mine(c.key)) letGo(idOf(c.key), q?.at); redraw(b); save(); back(); } }], { up: back }));
  }
  function trade(b, mine) {
    menu('Which spare will you give?', mine.slice(0, 14).map(q => { const p = PARTS[q.slot].find(t => t.id === q.id), g = GRADES[q.grade], h = GRADES[q.grade + 1];
      return { label: named(p), note: `<span style="color:${g.colour}">${g.name}</span>, for one that is <span style="color:${h.colour}">${h.name}</span>`, go: () => { const [slot, id] = B.swap(state, b, q); redraw(b); award({ slot, id, condition: 0.95 }, `${b.name} board`); } }; }), { up: () => open(b) });
  }

  // What lies about, for the jobs that have you look for it.
  function lay(x, z) {
    const want = new Map(B.open(state).filter(q => q.at && q.step.kind === 'find').map(q => [q.key, q]));
    for (const [k, g] of things) if (!want.has(k)) { scene.remove(g); g.traverse(o => o.geometry?.dispose()); things.delete(k); }
    for (const [k, q] of want) if (!things.has(k) && Math.hypot(q.at.x - x, q.at.z - z) < REACH) { const g = thingMesh(q.step.what, q.job.keep); g.position.set(q.at.x, world.height(q.at.x, q.at.z), q.at.z); g.rotation.y = q.at.x; scene.add(g); things.set(k, g); }
  }
  return {
    here(x, z) { const b = B.near(x, z); return b ? [{ name: `${b.name} board`, label: 'read the board', say: 'reads the board', go: () => open(b) }] : []; },
    marks: (full, H) => B.boards().filter(b => full || Math.hypot(b.at[0] - H.x, b.at[1] - H.z) < 200).map(b => { const n = B.cards(state, b).filter(c => !c.done && !c.on).length; return { x: b.at[0], z: b.at[1], color: '#a9794a', icon: '📌', kind: 'places', label: full && `${b.name} board: ${n} job${n === 1 ? '' : 's'} up, a part to keep from each` }; }),
    missions: () => B.missions(state, station),
    thump(impact) { const hit = B.thump(state, impact); const gone = hit.filter(q => !q.whole), left = hit.filter(q => q.whole), all = l => l.map(q => q.step.gentle).join(' and the ');      // several jobs' worth, in one line
      if (hit.length) toast([gone.length && `That’s the end of the ${all(gone)}. Take what’s left: it still counts, for half the caps.`, left.length && `Mind the ${all(left)}! ${left.some(q => q.whole === 1) ? 'One more like that and it’s gone.' : 'That was a hard landing.'}`].filter(Boolean).join(' '), 5); if (hit.length) save(); },
    frame(dt, x, z, free = true, night = 0) {
      for (const b of B.boards()) { const d = Math.hypot(b.at[0] - x, b.at[1] - z), g = meshes.get(b) ?? (d < REACH ? build(b) : null); if (g && (g.visible = d < REACH + 60)) g.userData.night(night); }
      if ((since += dt) < 0.25) return; const step = since; since = 0;
      lay(x, z);
      if (!free) return;
      const out = B.tick(state, x, z, step, night > 0.5, state.tracked?.startsWith('bounty:') ? state.tracked.slice(7) : null), was = state.tracked;
      for (const e of out) {
        if (e.kind === 'late') toast('Late! Take it anyway: half the caps, and the part is still yours.', 6);
        else if (e.kind === 'early') toast('Too light. Come back when it’s dark, or sleep till then.', 6);
        else if (e.kind === 'stay') toast('Stay a while.', 4);
        else if (e.kind === 'step') { sound.pickup(); speak('', e.job.title, e.step.ok, 7); toast(`${e.next.goal}.${e.next.gentle ? ' Easy on the landings.' : ''}`, 6); if (was === idOf(e.key)) track(was, true); }
        else {
          const b = B.boardOf(e.key), [slot, id] = e.keep; award({ slot, id, condition: 1 }, `${b.name} board`); if (e.key.startsWith(`${MAP_ID}/`)) redraw(b);
          speak('', e.job.title, `${e.step.ok} +${e.pay} caps${e.half ? ', half of it' : ''}`, 10); sound.caps();
          if (was === idOf(e.key)) { const far = q => q.at ? Math.hypot(q.at.x - x, q.at.z - z) : 1e9, next = B.open(state).sort((p, q) => far(p) - far(q))[0]; letGo(was, e.at); if (next) track(idOf(next.key), true); }      // on to the nearest other you took
        }
      }
      if (out.length) save();
    },
    open, boards: B.boards,
    // No Hurry, as it starts: the job you follow is let go if it has to wait for its island.
    settle() { if (state.tracked?.startsWith('bounty:') && B.waiting(state, state.tracked.slice(7))) letGo(state.tracked, station && { x: station.x, z: station.z }); },
  };
}
