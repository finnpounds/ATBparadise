// How far the story Second Best Day Ever has got: the step it is on, in this browser. Its own key, so no save of the game's is touched.
import { TEST } from '../maps.js';
import { partOf, after } from './story.js';
const KEY = 'altbike.second' + TEST;
export const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) ?? {}; } catch { return {}; } };
// notes: small things a later chapter wants to know (note('lighter', 'gone')); they outlive the step.
export const keep = (part, step) => { try { localStorage.setItem(KEY, JSON.stringify({ ...load(), part, step })); } catch { /* a full or private browser: it just starts over */ } };
export const note = (what, value = true) => { try { const s = load(); localStorage.setItem(KEY, JSON.stringify({ ...s, notes: { ...s.notes, [what]: value } })); } catch { /* as above */ } };
export const noted = what => load().notes?.[what];
export const forget = () => localStorage.removeItem(KEY);
// The end of what there is so far. `last` is the part it ended with, so that whoever comes back once there is more goes on from there.
export const finish = () => { const s = load(); try { localStorage.setItem(KEY, JSON.stringify({ ...s, part: 'end', step: undefined, last: s.part })); } catch { /* as above */ } };
export const more = () => { const s = load(); return s.part === 'over' ? after(s.last ?? 'hill') : null; };   // the first version out ended with chapter two and didn't say so
// What the menu calls where you are; null before it is begun and once it is over.
export const reached = () => { const s = load(); if (more()) return more().name; return partOf(s.part) && !(s.part === 'morning' && !s.step) ? partOf(s.part).name : null; };
