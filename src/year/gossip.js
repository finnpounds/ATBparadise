// What people have heard about the other islands (Finn, 2026-12-31: "going back and have people in the story like talking about the stuff that's on other islands. Maybe people in side quests, just to kind of build the world, build a sense of what's
// going forward"). A line or two each, once a game: said as you ride by, by whoever is there for something to do besides, or when you talk to them a second time. Words: NEWS in skyfallwords.js. Who may say what, and what nobody says: docs/story-islands.md,
// "What falls out of the sky". No drawing.
import { MAP_ID } from '../maps.js';
import { NEWS } from './skyfallwords.js';
import { remark } from './dana.js';

const APART = 150, NEAR = 9;      // seconds between one that is called out and the next, whoever it is; and from how far
export const due = (map, name, c, heard) => NEWS.filter(n => n.who === name && n.map === map && n.in.includes(c.part) && !heard.includes(n.id) && (!n.if || n.if(c)));
export function gossip(D, { c, murmur, far, keep }) {
  const { S, V, state } = D, heard = state.heard ??= [], met = new Set(); let since = APART - 40;
  S.par((function* () { for (;;) since += yield; })());
  let bike = false; const next = name => due(MAP_ID, name, c, heard)[0], noticed = name => bike ? null : remark(state, heard, name),      // (one a free stretch about your bike, and before any news)
    had = n => { heard.push(n.id); since = 0; keep(); };
  const free = () => S.quiet && !S.talks && !(+S.el.say.style.opacity > 0) && !(+S.el.hint.style.opacity > 0) && !window.yearCourse?.()?.run && !D.apart;
  return {
    // Called out as you go by: never over somebody else, and never while you are being offered something.
    passing(F, name) {
      if (met.has(name)) return; met.add(name);
      S.par((function* () { for (;;) { yield* S.wait(0.4); if (since < APART || !F.g.visible || far(F.want.x, F.want.z) > NEAR || !free()) continue; const r = noticed(name), n = r ?? next(name); if (!n) continue; if (r) bike = true; had(n); for (const w of n.say) { const m = D.me(); F.see(V(m.x, m.y + 1.5, m.z)); murmur(name, w); S.say(w, 3.6); yield* S.wait(3.7); } F.see(null); } })());
    },
    // What they say when you have already heard what they had to say.
    again(name) { const n = next(name); if (!n) return null; had(n); return n.say; },
  };
}
