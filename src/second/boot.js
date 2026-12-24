// The story Second Best Day Ever, from the start of the page (cloudboot.js): which part is next, and playing the ones that need no world.
// His room (room.js) and the little world his computer makes (toy.js) are played right here, each on a canvas of its own that is gone
// again before anything else starts. The day outside is the game's own world on The Big Ring, so for that this returns, main.js
// loads as ever, and day.js runs it. Each part is only fetched when it is played.
import { TEST, SAVE_TAG, SLOT, slotTag, playSecond } from '../maps.js';
import { clearSave, riderKey } from '../saves.js';
import { load, keep, forget } from './save.js';

export function leave() { playSecond(false); sessionStorage.removeItem('altbike.menu'); if (TEST) forget(); location.reload(); }
// The controller, sound and picture settings of the save played last, read only.
export function settingsOf() {
  try { return JSON.parse(localStorage.getItem(riderKey(TEST ? '' : slotTag(SLOT))) || 'null')?.settings ?? {}; } catch { return {}; }
}

export async function boot() {
  const loading = document.getElementById('loading'), ask = TEST ? new URLSearchParams(location.search).get('second') : null;   // ?test&second=desk starts there
  let { part = 'morning', step } = load();
  if (ask && ask !== '1' && !load().part) { [part, step] = ask.split('.'); keep(part, step); }
  const settings = settingsOf(), how = p => ({ settings, leave, from: part === p ? step : undefined, each: id => keep(p, id) });
  if (part === 'day') return outside(loading);
  if (loading) loading.style.display = 'none';
  if (part === 'morning' || part === 'over') {
    if (part === 'over') step = undefined;
    part = 'morning';
    await (await import('./room.js')).playRoom('morning', how('morning'));
    keep('day');
    if (loading) loading.style.display = '';
    return outside(loading);
  }
  if (part === 'desk') { await (await import('./room.js')).playRoom('desk', how('desk')); part = 'hill'; step = undefined; keep(part); }
  await (await import('./toy.js')).playToy(how('hill'));
  keep('over');
  leave();
  await new Promise(() => {});
}
// The world is fetched behind the story's own name.
function outside(loading) {
  clearSave(localStorage, SAVE_TAG);           // the day begins the same every time, whatever the game kept of the last one
  localStorage.setItem(riderKey(SAVE_TAG), JSON.stringify({ settings: { ...settingsOf(), daynight: false } }));   // with the picture and controls set as they always are
  if (!loading) return;
  loading.insertAdjacentHTML('afterbegin', '<h1 style="font-size:clamp(34px,8.5vh,92px);margin:0 0 4vh;color:#3a2a1c;text-align:center">Second Best Day Ever</h1>');
  const badge = loading.querySelector('svg.badge');
  if (badge) badge.style.display = 'none';
}
