// The story Second Best Day Ever, from the start of the page (cloudboot.js): which part is next, and playing the ones that need no world
// (story.js, kind 'set'), each on a canvas of its own that is gone again before anything else starts. For a part out in the world this
// returns, main.js loads as ever, and outdoors.js runs it. Each part is only fetched when it is played.
import { TEST, SAVE_TAG, SLOT, slotTag, playSecond } from '../maps.js';
import { clearSave, riderKey } from '../saves.js';
import { load, keep, forget } from './save.js';
import { STORY, partOf, after } from './story.js';

export function leave() { playSecond(false); sessionStorage.removeItem('altbike.menu'); if (TEST) forget(); location.reload(); }
// The controller, sound and picture settings of the save played last, read only.
export function settingsOf() {
  try { return JSON.parse(localStorage.getItem(riderKey(TEST ? '' : slotTag(SLOT))) || 'null')?.settings ?? {}; } catch { return {}; }
}

export async function boot() {
  const loading = document.getElementById('loading'), ask = TEST ? new URLSearchParams(location.search).get('second') : null;   // ?test&second=desk starts there
  if (ask && ask !== '1' && !load().part) keep(...ask.split('.'));
  const settings = settingsOf();
  for (let part = partOf(load().part) ?? STORY[0]; part; part = after(part.id)) {
    if (load().part !== part.id) keep(part.id);
    if (part.kind === 'world') return outside(loading, part);
    if (loading) loading.style.display = 'none';
    await part.play({ settings, leave, from: load().step, each: id => keep(part.id, id) });
    if (loading) loading.style.display = '';
  }
  keep('over');
  leave();
  await new Promise(() => {});
}
// The world is fetched behind the story's own name.
function outside(loading, part) {
  if (part.id === 'day') clearSave(localStorage, SAVE_TAG);   // the day begins the same every time, whatever the game kept of the last one; later on, what you find and build stays
  const mine = JSON.parse(localStorage.getItem(riderKey(SAVE_TAG)) || '{}');
  localStorage.setItem(riderKey(SAVE_TAG), JSON.stringify({ ...mine, settings: { ...settingsOf(), daynight: false } }));   // with the picture and controls set as they always are
  if (!loading) return;
  loading.insertAdjacentHTML('afterbegin', '<h1 style="font-size:clamp(34px,8.5vh,92px);margin:0 0 4vh;color:#3a2a1c;text-align:center">Second Best Day Ever</h1>');
  const badge = loading.querySelector('svg.badge');
  if (badge) badge.style.display = 'none';
}
