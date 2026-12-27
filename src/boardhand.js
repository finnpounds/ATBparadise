// A sip or a drag on the hill (?board): the drink and the smoke of the main game (handheld.js, sidehand.js) on a page that has no bag, no shop and no save of yours
// to take one from. So they are on the house: a Narragansett and a Marlboro, or whichever you last had, a fresh one when this is done, and nothing is written
// anywhere. V a sip, N a drag, held for a longer one; L3 the one you had last, and twice quickly the other one. The times are activities.js's own (UP, DOWN, MOUTH).
import { createSideHand } from './sidehand.js';
import { createSmoke } from './smoke.js';
import { BEERS, SMOKES, HOUSE_BEER, HOUSE_SMOKE, sipsOf } from './snacks.js';
import { BURN } from './economy.js';

const UP = 0.4, DOWN = 0.45, MOUTH = { beer: 0.75, smoke: 0.95 };
export function createBoardHand(scene, now = {}) {
  const side = createSideHand(scene, { friends: false }), smoke = createSmoke(scene), left = {}, who = {};
  const id = { beer: BEERS[now.beer] ? now.beer : HOUSE_BEER, smoke: SMOKES[now.smoke] ? now.smoke : HOUSE_SMOKE };
  const SIPS = { beer: sipsOf(id.beer), smoke: SMOKES[id.smoke].drags ?? 8 };
  let what = null, last = 'beer', t = 0, down = -1, took = 0, was = null, lit = false, wasLast = false, click = 9;
  return {
    get what() { return what; }, side, smoke,
    // held: 'beer', 'smoke', 'last' or null, what is pressed. b: the board (its speed carries the smoke). out: what poseAll gave back. After poseAll.
    frame(dt, held, rider, b, out) {
      const pressed = held === 'last' && !wasLast; wasLast = held === 'last'; click += dt;
      if (pressed && click < 0.35) { last = last === 'beer' ? 'smoke' : 'beer'; if (what && t < UP) what = null; }
      if (pressed) { click = 0; was = null; }
      const busy = !!b.fall || out.gloveDown > 0.35, want = busy ? null : held === 'last' ? last : held;
      if (want && want !== was && !what) { what = last = want; t = took = 0; down = -1; if (!(left[what] > 0)) left[what] = 1; if (what === 'smoke') lit = true; }
      was = want; if (busy) what = null;
      let lift = 0;
      if (what) {
        t += dt;
        if (down < 0 && t > UP) {
          const n = Math.min(t - UP, dt) / MOUTH[what]; took += n; left[what] -= n / SIPS[what];
          if (left[what] <= 0 || (took >= 1 && want !== what)) { down = t; if (what === 'smoke') smoke.breathe(p => { const a = side.smokeAt(); if (!a) return false; p.at.copy(a.mouth); p.dir.set(a.dir[0], 0.1, a.dir[1]); p.vel.set(b.vx, 0, b.vz); return true; }, { big: Math.min(2.2, 0.8 + 0.25 * took), wait: 0.35 }); }
        }
        const u = down < 0 ? Math.min(1, t / UP) : Math.max(0, 1 - (t - down) / DOWN); lift = u * u * (3 - 2 * u);
        if (down >= 0 && t - down >= DOWN) what = null;
      }
      if (lit) { left.smoke -= dt * BURN * SMOKES[id.smoke].burn; if (left.smoke <= 0 && what !== 'smoke') { lit = false; left.smoke = 0; } }
      const it = busy ? null : what ?? (lit ? 'smoke' : null);
      side.step(rider, it && { what: it, id: id[it], left: Math.max(0.02, left[it]), lift }, dt, out.arm);
      const at = side.smokeAt(); if (at && !SMOKES[id.smoke].vape) smoke.wisp(who, at.tip, dt);
      smoke.frame(dt, () => [0, 0]);
    },
    clear() { what = null; lit = false; left.smoke = 0; side.clear(); },
  };
}
