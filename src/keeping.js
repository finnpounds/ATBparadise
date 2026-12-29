// Writing a save down, and what can stop it: a browser with no room left, and the same save open in two tabs, where the older tab would write its old game over the newer one
// every few seconds. Neither was said out loud before 2026-12-28. The line this puts up stays until it is over; it stops nothing.
import { TEST } from './maps.js';
let bar = null;
export const tell = (words, go, secs = 0) => {
  if (typeof document === 'undefined' || bar?.words === words) return;
  bar?.el.remove();
  const el = document.createElement('div'); el.id = 'keeping'; el.textContent = words;
  el.style.cssText = 'position:fixed;left:50%;bottom:18px;transform:translateX(-50%);z-index:98;max-width:min(560px,92vw);background:#14161af2;color:#fff;padding:12px 16px;border-radius:3px;font:600 15px/1.4 system-ui,sans-serif';
  if (go) { const b = document.createElement('button'); b.textContent = 'Play it here'; b.style.cssText = 'margin-left:12px;padding:5px 12px;font:inherit;border:0;border-radius:3px;background:#fff;color:#14161a;cursor:pointer'; b.onclick = go; el.append(b); }
  document.body.append(el); bar = { words, el };
  if (secs) setTimeout(() => { if (bar?.el === el) hush(); }, secs * 1000);
};
const hush = () => { bar?.el.remove(); bar = null; };

// write(): the saving itself. True if it went. With no room, the copy of an old account save (cloud.js, before 2026-12-28) goes first.
export function keepSafe(write) {
  for (const spare of [null, 'altbike.cloud.backup']) {
    if (spare) { if (localStorage.getItem(spare) === null) break; localStorage.removeItem(spare); }
    try { write(); if (bar?.full) hush(); return true; } catch (e) { console.warn('save', e?.message ?? e); }
  }
  tell('This browser has no room left, so your game isn’t being saved. Clear some space, or delete a save from the main menu.'); if (bar) bar.full = true;
  return false;
}

// A save is played in one tab at a time: the last to open it has it.
const me = Math.random().toString(36).slice(2); let mine = null;
export function claim(tag) { mine = 'altbike.open' + (tag || (TEST ? '' : '~1')); try { localStorage.setItem(mine, me); } catch { mine = null; } }
export function held() {
  if (!mine) return true;
  const who = localStorage.getItem(mine);
  if (!who || who === me) return true;
  tell('This save is open in another tab, and it goes on there. Nothing you do here is kept.', () => location.reload());
  return false;
}
