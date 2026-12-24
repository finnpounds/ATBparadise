// How far the story Second Best Day Ever has got: the step it is on, in this browser. Its own key, so no save of the game's is touched.
import { TEST } from '../maps.js';
const KEY = 'altbike.second' + TEST;
// Every step's part, and what the menu calls it.
export const PARTS = { morning: 'Chapter 1: The day', day: 'Chapter 1: The day', desk: 'Chapter 2: Bloop', hill: 'Chapter 2: Bloop', over: '' };
export const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) ?? {}; } catch { return {}; } };
export const keep = (part, step) => { try { localStorage.setItem(KEY, JSON.stringify({ part, step })); } catch { /* a full or private browser: it just starts over */ } };
export const forget = () => localStorage.removeItem(KEY);
export const reached = () => { const s = load(); return s.part && s.part !== 'over' && !(s.part === 'morning' && !s.step) ? PARTS[s.part] : null; };
