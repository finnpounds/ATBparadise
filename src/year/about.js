// Back on an island of Story mode for as long as you like (docs/story-islands.md, "The new shape"): as the story has left it, in the month the story is in, with whatever there is to do besides. The train takes you back to where you were, or on to another (trips.js).
import { ask } from '../drawbridges.js';
import { HOBBY } from '../hobbyTowns.js';
import { STATION } from '../venues.js';
import { MAPS, MAP_ID, mapOfPart } from '../maps.js';
import { load } from '../second/save.js';
import { past } from '../second/story.js';
import { yours as island, noted, COAT, atStation, platform } from './kit.js';
import { early, whereTo } from './trips.js';
import { LEVELS } from './lakebed.js';
import { beside } from './dayoff.js';
import { STORM, OUT, holdGates } from '../skytown.js';
import { steps as carry } from './carry.js';
import { steps as low } from './low.js';
import { steps as winds } from './winds.js';
import { TRIP as W } from './words.js';

export const rider = { who: COAT, mark: null };
const gate = () => { const [x, z, face] = STATION.arrive; return { x, z, face }; };
export const start = gate;

export function steps(D) {
  const { S, state } = D, { trip, part } = load(), HOME = part === 'homeward', { month, hour } = trip;
  // How each island stands.
  const DRESS = {
    tutorial() { const M = D.host.mended; ask(() => true); Object.assign(M.show, { lamps: 8, door: 1, signal: true, lift: null, breaker: 3 }); S.par((function* () { for (;;) { M.frame(); yield; } })()); if (HOME) return; const full = part === 'wet' || past('wet', part); carry(D).stand(past('carry', part) && !full, past('hole', part), past('carry', part)); if (full) D.sky('rain', { wind: 4 }); },
    wheelhouse() { D.stopped = new Set(); ask(() => true); if (!past('thaw', part)) { D.skis = true; S.later(() => { D.skis = false; }); } },
    // (the wheel and the lift go till May, and then not till they are mended: fair.js)
    highflange() { const H = window.hobbyTowns, may = part === 'fair' || past('fair', part); if (!HOBBY.cup) return; H.set('cup', { whole: !!noted('fair-ball'), going: !!noted('fair-ball') }); for (const k of ['top', 'chains']) { const on = !may || !!noted(`fair-${k}`); H.set(k, { whole: on, going: on }); } },
    bridges() { if (HOME || past('sky', part)) { D.full = true; STORM.out = OUT; if (!HOME) Object.assign(state.weather, { wet: 1, puddles: 1 }); return; } holdGates(false); S.later(() => holdGates(true)); if (!past('ball', part)) { D.full = D.may = true; return; } D.host.lake(LEVELS.gone); state.weather.wet = 0; low(D).stand(); },
    // (July, before anybody has sent you: no wind at all, and the things to do that don't wait for September)
    fourwinds() { if (!early('fourwinds', part)) { winds(D).stand(); return; } D.still = true; S.par((function* () { for (;;) { if (state.wind) state.wind.speed = 0; yield; } })()); },
  };
  function* about() {
    const g = gate(), main = { goal: W.goal(MAPS[mapOfPart(part)].name), note: W.note }; DRESS[MAP_ID]?.(); D.dress(state.build, { who: COAT, mark: null }); D.place(g.x, g.z, g.face);
    const off = MAP_ID === 'highflange' && HOBBY.cup ? beside(D) : null;      // (what the day off there has had since 2026-12-30)
    island(D, { jobs: () => [...off?.jobs() ?? [], { id: 'train', group: 'Story', title: main.goal, note: main.note, at: platform() }], shop: null, bridge: false });
    yield* D.free(function* () { if (off) S.par(off.missed(hour)); S.par((function* () { yield* S.wait(1); S.say(D.still ? W.still : W.say, 5); })()); D.boarding = true; for (;;) { yield* D.taken(() => { const q = D.me(); return atStation(q.x, q.z) ? q : null; }, W.take, 1, true); if (yield* whereTo(D)) break; } }, { hour, month });
    yield* S.fade(1, 0.8);
  }
  return [{ id: 'about', run: about }];
}
