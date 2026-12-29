// The story Second Best Day Ever, from the start of the page (cloudboot.js): which part is next, and playing the ones that need no world
// (story.js, kind 'set'), each on a canvas of its own that is gone again before anything else starts. For a part out in the world this
// returns, main.js loads as ever, and outdoors.js runs it. Each part is only fetched when it is played.
import { TEST, SAVE_TAG, AGAIN, VISIT, STORY_ID, mapOfPart } from '../maps.js';
import { clearSave, riderKey } from '../saves.js';
import { sayAt } from '../subtitles.js';
import { load, keep, setOff, finish, more, leave, goBack, goingHome, DONE } from './save.js';
import { firstStep } from './seen.js';
import { settingsOf } from './prefs.js';
import { claim } from '../keeping.js';
import { soundGate } from '../soundgate.js';
import { story, title, partOf, after } from './story.js';

export { leave };

export async function boot() {
  claim(SAVE_TAG);
  if (localStorage.getItem('altbike.cloud')) import('../cloud.js').then(c => c.during()).catch(e => console.warn('cloud save', e));   // signed in: the story goes to the account too
  const loading = document.getElementById('loading'), ask = TEST ? new URLSearchParams(location.search).get(STORY_ID) : null;   // ?test&second=desk starts there
  if (ask && ask !== '1' && !load().part) { const [id, step] = ask.split('.'), t = !story().some(p => p.id === id) && partOf(id); if (t) { keep(t.from ?? 'ball', 'after'); setOff({ part: id, step, map: mapOfPart(id) }); } else keep(id, step); }
  if (VISIT && !AGAIN && partOf(load().part)?.name !== partOf(VISIT.part).name) keep(VISIT.part);        // one chapter, from the suitcase
  const settings = settingsOf(); sayAt(settings);
  if (load().trip) return outside(loading, partOf(load().trip.part));
  for (let part = load().part === 'end' ? null : partOf(load().part) ?? more() ?? story()[0]; part; part = after(part.id)) {   // 'end': outdoors.js has just finished the last there is
    if (load().part === DONE) keep(part.id);
    if (load().part !== part.id) keep(part.id);
    if (goingHome()) await new Promise(() => {});
    if (part.kind === 'world') return outside(loading, part);
    await soundGate(settings.volume);
    if (loading) loading.style.display = 'none';
    await part.play({ settings, leave, from: load().step, each: id => keep(part.id, id) });
    if (AGAIN) await goBack();                       // a scene watched again was the last of its part
    if (loading) loading.style.display = '';
  }
  if (load().part !== 'end') finish();
  if (goingHome()) await new Promise(() => {});
  if (loading) loading.style.display = 'none';
  if (load().last !== { owners: 'you', study: 'final', water: 'eight', train: 'instead', year: 'carry' }[STORY_ID]) await card();   // Seven Owners, Independent Study, Standing Water and The 8:15 are whole, and have had their last picture
  keep(DONE);   // once chapter twelve is in, this is where riding on for the fun of it begins, in place of the menu
  leave();
  await new Promise(() => {});
}
// The last thing seen while there are chapters still to come: two words on black. Any button cuts it short.
function card() {
  const el = document.body.appendChild(Object.assign(document.createElement('div'), { textContent: 'More soon.' }));
  el.style.cssText = 'position:fixed;inset:0;z-index:70;background:#000;color:#f7f1e3;display:grid;place-items:center;font-size:clamp(20px,3.6vh,38px)';
  const words = el.animate([{ color: '#f7f1e300' }, { color: '#f7f1e3', offset: 0.25 }, { color: '#f7f1e3', offset: 0.8 }, { color: '#f7f1e300' }], { duration: 5000, fill: 'forwards' });
  return new Promise(done => {
    const from = performance.now(), end = () => { clearInterval(look); done(); };   // not in the first second: that press belonged to the scene before
    const look = setInterval(() => { if (performance.now() - from > 1000 && [...(navigator.getGamepads?.() ?? [])].some(p => p?.buttons.some(b => b.pressed))) end(); }, 50);
    for (const e of ['keydown', 'pointerdown']) addEventListener(e, () => { if (performance.now() - from > 1000) end(); });
    words.onfinish = end;
  });
}
// The world is fetched behind the story's own name.
function outside(loading, part) {
  // The day begins the same every time, whatever the game kept of the last one; later on, what you find and build stays. Only as it begins: carrying on from the middle of it
  // emptied your pockets too, until 2026-12-28 (the first evening on Little Ringham, 41 caps down to 4).
  const { step } = load().trip ?? load();
  if (part.fresh && (!step || step === firstStep(part.id))) clearSave(localStorage, SAVE_TAG);
  const mine = JSON.parse(localStorage.getItem(riderKey(SAVE_TAG)) || '{}');
  localStorage.setItem(riderKey(SAVE_TAG), JSON.stringify({ ...mine, settings: { ...settingsOf(), daynight: false, goalLine: 'on' } }));   // with the picture and controls set as they always are
  if (!loading) return;
  if (part.cover) return void part.cover(loading);     // a part may have a loading screen of its own (Story mode: a page of the book)
  loading.insertAdjacentHTML('afterbegin', '<h1 style="font-size:clamp(34px,8.5vh,92px);margin:0 0 4vh;color:#3a2a1c;text-align:center">' + title() + '</h1>');
  const badge = loading.querySelector('svg.badge');
  if (badge) badge.style.display = 'none';
}
