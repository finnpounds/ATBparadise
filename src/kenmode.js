// The start menu's Kendama (Finn, 2026-12-28: "for kendama mode make an awesome world for kendama chilling, no need to make bikes super custom just have a few options ... and it tracks some of
// your stats"): what is on its card, which the pause menu opens. Its island is Earth Turn (docs/earth-turn.md), its save its own (justken.js). A few whole bikes to pick from and every part free,
// so there is nothing to buy or find; the color of your tama; a way to each place to play; and what your kendama has come to (kenstats.js).
import { COMPLETES, buildFor } from './completes.js';
import { KEN_TAMAS, tamaColour } from './bespoke.js';
import { KENS, owned } from './kendamas.js';
import { DAMA, standAt } from './damaspots.js';
import { kendamaDone, TRICKS as GOALS } from './activities.js';
import * as KS from './kenstats.js';

export const BIKES = ['klunker', 'zaskar', 'clem', 'krampus', 'onebyone', 'boom-boat'];
const TIMES = [['Morning', 8, 'Low sun over The Bird'], ['Midday', 13, 'The most light'], ['Golden hour', 18, 'The sun goes down off Small Cup'], ['Night', 22, 'Lamps at every round']];

// d: { state, activities, party, world, bike, setBuild, putBike, save, toast, leave }
export function createKenMode(d) {
  const { state, activities, party } = d, menu = (...a) => activities.menu(...a), dot = c => `<span style="display:inline-block;width:15px;height:15px;border-radius:50%;background:#${c.toString(16).padStart(6, '0')};margin-right:9px;vertical-align:-2px;border:1px solid #fff5"></span>`;
  const back = { back: 'Back', up: () => open() }, nameOf = () => COMPLETES.find(c => c.id === state.kenBike)?.name;
  const guest = () => party.riding() && !party.hosting();                              // the time is the host's

  function ride(id, quiet) {
    state.kenBike = id; state.free = true;                                             // every part is yours here
    d.setBuild(structuredClone(buildFor(id))); d.save();
    if (!quiet) d.toast(`Riding the ${nameOf()}.`, 3);
  }
  const bikes = () => menu('Your bike', BIKES.map(id => COMPLETES.find(c => c.id === id)).map(c => ({ label: c.name, note: c.id === state.kenBike ? 'The one you are on' : c.blurb, go: () => ride(c.id) })), back);
  const colors = () => menu('Your tama', [...owned(state).map(id => ({ label: dot(KENS[id].c) + KENS[id].name, note: 'Your own', go() { delete state.kenTama; state.gear.ken = id; d.save(); open(1); } })), ...Object.entries(KEN_TAMAS).map(([id, [name, c]]) => ({ label: dot(c) + name, go() { state.kenTama = id; d.save(); open(1); } }))], back);
  const times = () => menu('Time of day', TIMES.map(([name, h, note]) => ({ label: name, note, go() { state.clock = h; d.save(); } })), back);
  // To a round, with the bike behind you and the ken in your hand.
  function goTo(S) {
    const at = standAt(S), s = Math.sin(at.facing), c = Math.cos(at.facing);
    d.putBike(at.x - s * 5 + c * 1.5, at.z - c * 5 - s * 1.5, at.facing);
    activities.playKendama(at);
  }
  const places = () => menu('Where to', [DAMA.spot, ...DAMA.more].filter(Boolean).map(S => ({ label: S.title.replace(/ Round$/, ''), go: () => goTo(S) })), back);
  // Your numbers: a page of them, two columns.
  function numbers() {
    const esc = t => String(t).replace(/[<&]/g, ''), done = `${kendamaDone(state).length} of ${GOALS.length}`;
    const page = KS.sheet(KS.statsOf(state), done).map(([head, rows]) => `<div style="break-inside:avoid;margin-bottom:12px"><div style="color:#fcd34d;font-weight:700;margin-bottom:4px">${head}</div>${rows.map(([k, v]) => `<div style="display:flex;justify-content:space-between;gap:16px"><span style="opacity:.8">${esc(k)}</span><b>${esc(v)}</b></div>`).join('')}</div>`).join('');
    menu(`Your numbers<div style="font-size:14px;font-weight:400;line-height:1.5;text-align:left;columns:2 210px;column-gap:28px;margin-top:10px">${page}</div>`, [], { back: 'Back', up: () => open(2) });
  }
  function open(sel = 0) {
    const at = activities.standing() ?? { x: d.bike.x, z: d.bike.z, yaw: d.bike.heading }, s = KS.statsOf(state), won = s.ken.played ? ` · KEN ${s.ken.won} of ${s.ken.played} won` : '';
    menu('Kendama', [
      { label: 'Play here', note: 'Wherever you are. On foot it is in your bag too', go: () => activities.playKendama({ x: at.x, z: at.z, facing: at.yaw ?? at.rotation?.y ?? 0 }) },
      { label: 'Play KEN with friends', note: party.riders.size ? 'Match the line or take a letter. You set how many prove-its' : 'Send a link, and up to four of you are here together', go: () => party.riders.size ? party.games('dama') : party.open() },
      { label: 'Your numbers', note: `${kendamaDone(state).length}/${GOALS.length} tricks · best line ${Math.max(s.line, state.kendamaBest?.line ?? 0)} moves${won}`, go: numbers },
      { label: 'Where to', note: 'A place to play at every end of the stick', go: places },
      { label: 'Your bike', note: nameOf() ?? 'Pick one', go: bikes },
      { label: 'Your tama', note: 'What color it is', go: colors },
      ...(guest() ? [] : [{ label: 'Time of day', note: 'It goes on from there', go: times }]),
      { label: 'Main menu', note: 'What you learned is kept', go: d.leave },
    ], { sel, back: 'Close' });
  }
  if (!BIKES.includes(state.kenBike)) ride(BIKES[0], true);
  // Once, when the kendama is first put away: that there is an island here.
  function tell() {
    if (state.kenTold || activities.game() !== 'foot') return;
    state.kenTold = 1; d.toast('The island is yours: ride, walk, borrow a horse, open the paraglider. Kendama on the pause menu has KEN with friends, your numbers and other bikes.', 9);
  }
  return { open, tell };
}
