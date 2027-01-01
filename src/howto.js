// How to get about the game's own screens: the map, the missions, what you carry (Finn, 2026-12-28: "make sure that there's something that lets you learn how to use your map and navigate the menu").
// Each is one line at the foot of the picture, with the button drawn, at a moment when there is a use for it, and it is learnt by doing it: opened once, however you came to it, and it is never mentioned
// again. Nothing waits for it. Ignored, it goes after a while, comes back once later on, and then lets it be. The rules are here without a page, for check.mjs; createHowto draws them.
import { capped } from './pad.js';

export const CALM = 3, SHOWN = 12, GAP = 25, AGAIN = 120, TIMES = 2;      // seconds, but the last: nothing else going on for so long first; how long it stays; between two different ones; before the same one again; how often at most (all guesses)

// knows: { map: 1 } what has been opened, told: { 'menu:map': times }, both kept in the save. can(id): whether there is a use for it yet. Gives the id to show now, or null.
export function createLessons(ids, { knows, told, can }) {
  let now = null, calm = 0, t = 0, gap = 0; const wait = {};
  return (dt, quiet) => {
    calm = quiet ? calm + dt : 0; gap -= dt; for (const id in wait) wait[id] -= dt;
    if (now && knows()[now]) { now = null; gap = GAP; }
    if (now) { if (quiet && (t -= dt) <= 0) { wait[now] = AGAIN; now = null; gap = GAP; } return quiet ? now : null; }
    if (calm < CALM || gap > 0) return null;
    now = ids.find(id => !knows()[id] && (told()[`menu:${id}`] ?? 0) < TIMES && !(wait[id] > 0) && can(id)) ?? null;
    if (now) { t = SHOWN; told()[`menu:${now}`] = (told()[`menu:${now}`] ?? 0) + 1; }
    return now;
  };
}

// What they say, in every story and in Explore.
export const MENUS = {
  lamp: { pad: '[D-pad ◀] for your headlamp', keys: '[L] for your headlamp', touch: 'Tap here for your headlamp' },
  map: { pad: 'Hold [Create] for the map', keys: '[M] for the map', touch: '[Map] is along the top' },
  isles: { pad: 'Off this island: [L3] on the map', keys: 'Off this island: [E] on the map', touch: 'Off this island: every island is in the corner of the map' },
  jobs: { pad: '[Options] then Missions: what there is to do', keys: '[O] for what there is to do', touch: '[Menu] then Missions: what there is to do' },
  bike: { pad: '[Create] to change or adjust your bike', keys: '[B] to change or adjust your bike', touch: '[Parts] to change or adjust your bike' },
  roll: { pad: '[Create] then [L1] for your tools', keys: '[I] for your tools', touch: '[Bag] has your tools in it' },
};

// words: { map: { pad, keys, touch } }, buttons in [square brackets]; a function is asked each time it comes up. using(): which of the three.
export function createHowto({ state, words, can, using }) {
  const el = document.createElement('div'), next = createLessons(Object.keys(words), { knows: () => state.knows ??= {}, told: () => state.settings.told ??= {}, can });
  el.id = 'howto'; el.className = 'plainwords'; document.body.append(el);
  let was = '';
  return {
    el, now: null,      // now: the one that is up
    // say: { text, done, long } from whoever is teaching you something just now (coach.js), which goes before the menus; done: you have done it, and it goes with a tick.
    frame(dt, quiet, say = null) {
      if (state.settings.hints === false && !say?.must) say = null;      // must: the first ride, which has nowhere else to say it
      const id = this.now = state.settings.hints === false || say ? null : next(dt, quiet); el.classList.toggle('up', !!(id || say)); el.classList.toggle('done', !!say?.done); if (id || say) el.classList.toggle('long', !!say?.long);
      if (say) { el.style.pointerEvents = ''; const html = (say.done ? '<i>✓</i> ' : '') + capped(say.text); if (html !== was) el.innerHTML = was = html; return; }
      el.style.pointerEvents = id === 'lamp' ? 'auto' : ''; if (!id) return;
      const w = words[id], q = typeof w === 'function' ? w() : w, html = capped(q[using()] ?? q.keys); if (html !== was) el.innerHTML = was = html;
    },
  };
}
