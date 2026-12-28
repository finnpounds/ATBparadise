// The main menu (Finn, 2026-12-22: "a few different saves", and a story mode one day beside the game as it is): Explore, the whole
// game as it has always been, in any of three saves, and Tales: Second Best Day Ever (src/second/), which has a save of its own. It opens over the loading screen
// before any island is made (cloudboot.js), once a visit: a reload, a crossing, a friend's ride or a shared bike goes straight on.
// Main menu on the pause menu comes back to it. A save is what saves.js keeps under one ending (maps.js slotTag); a pick that isn't
// what this page loaded for starts the page again, which costs nothing yet. Test tabs have one save and no menu.
import { MAPS, MAP_ID, TEST, SLOT, SLOTS, slotTag, mapOf, useSlot, SECOND, STORY_ID, STORY_SLOT, SECOND_ON, OWNERS_ON, STUDY_ON, WATER_ON, TRAIN_ON, YEAR_ON, tellStory } from './maps.js';
import { played, clearSave, clearVisits, riderKey, loadSaves, splitState } from './saves.js';
import { choose, download, newGame } from './cloud.js';
import * as US from './units.js';

// The longboard and ski pages are on the menu only on Finn's own computer (Finn, 2026-12-28: "hide longboard and ski simulator links in the site main menu. I'll use localhost for tweaks"). ?board and ?ski open them anywhere.
const DESK = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
const KEY = 'altbike.menu';   // sessionStorage: this tab is past the menu
const rider = n => { try { return JSON.parse(localStorage.getItem(riderKey(slotTag(n))) || 'null'); } catch { return null; } };
const has = n => played(localStorage, slotTag(n));
const nameOf = n => rider(n)?.saveName || `Save ${n}`;
function about(n) {
  const r = rider(n) ?? {}, bikes = (r.garage?.length ?? 0) + 1;
  return `${MAPS[mapOf(slotTag(n))].name} · ${US.miles(r.odo ?? 0)} miles ridden · ${bikes} bike${bikes > 1 ? 's' : ''} · ${r.caps ?? 0} caps`;
}

// Back to the menu from the game, once it has saved.
export function toMenu() {
  if (SECOND) return void import('./second/save.js').then(m => m.leave());   // out of the story, or of a scene of it being watched again
  sessionStorage.removeItem(KEY);
  if (/^\?(ski|kendama)$/.test(location.search)) { location.search = ''; return; }   // from a page of its own, which has no menu: back to the game's
  location.reload();
}

export async function menu() {
  if (TEST) return;
  const linked = /^#(ride|bike)=/.test(location.hash), begun = localStorage.getItem(riderKey(slotTag(SLOT))) || has(SLOT);
  let slot = SLOT;
  if (SLOTS.some(has) && !linked && !(sessionStorage.getItem(KEY) && begun)) slot = await front();
  sessionStorage.setItem(KEY, '1');
  if (slot !== SLOT) for (const k of ['altbike.back', 'altbike.train']) sessionStorage.removeItem(k);   // the other save's crossing
  useSlot(slot);
  // This page was loaded for another save, or for an island that the save (or the account's, just brought down) isn't on.
  if (slot !== SLOT || (!location.search && mapOf(slotTag(slot)) !== MAP_ID)) {
    location.reload();
    await new Promise(() => {});
  }
}

// The first card. Resolves to the save to play.
async function front() {
  const head = document.querySelector('#loading svg.badge')?.outerHTML ?? '';
  const watched = sessionStorage.getItem('altbike.watched');   // a scene picked here is over: its list again, where it was
  if (watched) { const [id, scene] = watched.split(':'), was = STORY_ID; sessionStorage.removeItem('altbike.watched'); tellStory(id); await (await import('./second/pick.js')).pickScene('menu', scene); if (id === 'year') { await tale('', true); tellStory(was); } else await stories(); }
  for (;;) {
    const now = has(SLOT) ? SLOT : SLOTS.find(has);
    if (!now) { newGame(slotTag(SLOT)); return SLOT; }   // every save deleted
    // Four things to play (Finn, 2026-12-28: "just story, explore, stories (or tales or something), and kendama mode"), Explore lit, and small under them what is only now and then wanted.
    const rows = [...(YEAR_ON ? [['year', 'Story', 'A train, a book and a new job. One big story, from the start']] : []),
      ['game', 'Explore', `Every island open, every lift running. ${nameOf(now)}: ${about(now)}`],
      ...(SECOND_ON ? [['stories', 'Tales', TALES.map(t => t[1]).join(', ').replace(/, (?=[^,]*$)/, TALES.length > 2 ? ', and ' : ' and ')]] : []),
      ['kendama', 'Kendama', 'Straight into it, in the kendama town. What you learn counts in Explore too'],
      ...[['saves', 'Saves'], ...(DESK ? [['board', 'Kingpin Pass'], ['ski', 'Ski Four Winds']] : [])].map(([id, label]) => [id, label, '', false, true])];
    const pick = rows[await choose('', '', rows.map(r => r.slice(1)), '', { head, start: rows.findIndex(r => r[0] === 'game') })][0];
    if (pick === 'game') return now;
    if (pick === 'board') { location.search = '?board'; await new Promise(() => {}); }   // boarding.js, a page to itself (index.html)
    if (pick === 'ski') { location.search = '?ski'; await new Promise(() => {}); }   // Explore on a save of its own, held in winter, on skis (main.js)
    if (pick === 'kendama') { useSlot(now); location.search = '?kendama'; await new Promise(() => {}); }   // the ken in your hand in Big Cup, and nothing else (justken.js, main.js)
    if (pick === 'stories') { await stories(); continue; }
    if (pick === 'year') { const was = STORY_ID; tellStory('year'); await tale('', true); tellStory(was); continue; }   // Story mode (docs/story-mode.md); the others stay the ones the menu speaks of
    const slot = await saves(now);
    if (slot) return slot;
  }
}

// The stories. Picking one starts the page again as that story (maps.js SECOND); Main menu, on its pause card, comes back here. It has three
// saves too (second/save.js): starting again, or going back to a chapter, takes an empty one if there is one, so where you were is kept.
const TALES = [['second', 'Second Best Day Ever', 'Twelve chapters, one winter', 'Twelve chapters, one winter.'],
  ...(OWNERS_ON ? [['owners', 'Seven Owners', 'Seven chapters, one bike, from 1974 to now', 'One bike, from 1974 to now, and everybody who had it.']] : []),
  ...(STUDY_ON ? [['study', 'Independent Study', 'Eight problem sets, one bike, September to May', 'You need one more class, and there is only one left.']] : []),
  ...(WATER_ON ? [['water', 'Standing Water', 'Eight chapters, eight potholes, and what is in them', 'A job with the road crew. It has rained all week.']] : []),
  ...(TRAIN_ON ? [['train', 'The 8:15', 'Six chapters, on a horse, on the railway', 'You are the new conductor. The morning train is a horse.']] : [])];
async function stories() {
  for (let at = Math.max(0, TALES.findIndex(t => t[0] === STORY_ID)); ;) {
    if (TALES.length > 1) {
      at = await choose('Tales', '', [...TALES.map(t => [t[1], t[2]]), ['Back']], '', { start: at, back: TALES.length });
      if (at === TALES.length) return;
      tellStory(TALES[at][0]);
    }
    await tale(`${TALES[at][3]} A controller is best.`);
    if (TALES.length < 2) return;
  }
}
// quick: with nothing begun it starts at once, no card between.
async function tale(about, quick = false) {
  const S = await import('./second/save.js'), { chapters } = await import('./second/seen.js'), title = (await import('./second/story.js')).title();
  const said = n => S.begun(n) ? S.reached(n) ?? (S.load(n).part === 'over' ? 'Finished' : 'Just begun') : 'Empty';
  // Which save a new start goes in: an empty one, or the one you say. null for none.
  const room = async what => {
    if (S.empty()) return S.empty();
    const pick = await choose(what, 'All three saves of the story are in use. Which one should it take the place of?', [...SLOTS.map(n => [S.nameOf(n), said(n)]), ['Back']], '', { back: SLOTS.length });
    if (pick === SLOTS.length) return null;
    return await choose(`Replace ${S.nameOf(pick + 1)}?`, `${said(pick + 1)}. Where it had got to is gone for good.`, [['Keep it'], ['Replace it']], '', { back: 0 }) === 1 ? pick + 1 : null;
  };
  const back = async n => {
    const list = chapters(S.load(n)), pick = await choose('Go back to a chapter', 'From its start, with the bike, caps and parts you have now.', [...list.map(p => [p.name]), ['Back']], '', { back: list.length });
    if (pick === list.length) return;
    const where = await choose(list[pick].name, '', [['In a save of its own', `${S.nameOf(n)} stays where it is`], [`In ${S.nameOf(n)}`, 'It goes on from there, and loses its place'], ['Back']], '', { back: 2 });
    const to = where === 0 ? await room(list[pick].name) : where === 1 ? n : null;
    if (!to) return;
    try { S.rewind(n, to, list[pick].id); } catch { await choose('No room for another save', 'This browser is out of room. Delete a save, or go back in the one you have.', [['Back']], '', { back: 0 }); return; }
    await S.play(to);
  };
  let n = S.begun(STORY_SLOT) ? STORY_SLOT : SLOTS.find(S.begun);
  if (!n) {                                                                  // nothing begun, though scenes seen in a save since started over may still be watched
    const old = S.seen().length, k = quick && !old ? 0 : await choose(title, about, [['Start'], ...(old ? [['Watch a scene again']] : []), ['Back']], '', { back: old ? 2 : 1 });
    if (k === 0) { S.restart(STORY_SLOT); await S.play(STORY_SLOT); }
    if (k === 1 && old) await (await import('./second/pick.js')).pickScene('menu');
    return;
  }
  for (;;) {
    const rows = [['go', S.load(n).part === 'over' && !S.more(n) ? null : 'Carry on', SLOTS.filter(S.begun).length > 1 ? `${S.nameOf(n)}: ${said(n)}` : said(n)],
      ['new', 'Start again', S.empty() ? 'In a save of its own: this one stays where it is' : 'In the place of one of your three saves'],
      ['back', chapters(S.load(n)).length ? 'Go back to a chapter' : null, 'Any you have reached'],
      ['watch', S.seen().length ? 'Watch a scene again' : null, 'Any you have seen. Nothing in it changes your story'],
      ['saves', 'Saves', 'Play another, rename or delete'], ['out', 'Back']].filter(r => r[1]);
    const pick = rows[await choose(title, '', rows.map(r => r.slice(1)), '', { back: rows.length - 1 })][0];
    if (pick === 'out') return;
    if (pick === 'go') await S.play(n);
    if (pick === 'new') { const to = await room('Start again'); if (to) { S.restart(to); await S.play(to); } }
    if (pick === 'back') await back(n);
    if (pick === 'watch') await (await import('./second/pick.js')).pickScene('menu');
    if (pick === 'saves') {
      const at = await choose('Saves of the story', 'Each is a playing of it from the start.', [...SLOTS.map(k => [S.nameOf(k), said(k)]), ['Back']], '', { start: n - 1, back: SLOTS.length });
      if (at === SLOTS.length) continue;
      const k = at + 1;
      if (!S.begun(k)) { if (await choose(S.nameOf(k), 'Empty', [['Start the story in it'], ['Back']], '', { back: 1 }) === 0) { S.restart(k); await S.play(k); } continue; }
      const what = await choose(S.nameOf(k), said(k), [['Play'], ['Rename'], ['Delete', 'For good: the story\u2019s saves aren\u2019t in Export save'], ['Back']], '', { back: 3 });
      if (what === 0) await S.play(k);
      if (what === 1) { const name = prompt('Name this save', S.nameOf(k))?.trim().slice(0, 24); if (name) S.rename(k, name); }
      if (what === 2 && await choose(`Delete ${S.nameOf(k)}?`, said(k), [['Keep it'], ['Delete it']], '', { back: 0 }) === 1) { S.remove(k); n = S.begun(n) ? n : SLOTS.find(S.begun); if (!n) return; }
    }
  }
}

// The three saves. Resolves to the one to play, or null for back.
async function saves(now) {
  let at = now - 1;
  for (;;) {
    const n = 1 + await choose('Saves', 'Each has its own bikes, parts, caps and progress on every island.', [
      ...SLOTS.map(n => has(n) ? [nameOf(n), about(n)] : [`Save ${n}: empty`, `Start a new game on ${MAPS.tutorial.name}`]),
      ['Back']], '', { start: at, back: SLOTS.length });
    if (n > SLOTS.length) return null;
    at = n - 1;
    if (!has(n)) { newGame(slotTag(n)); return n; }
    const what = await choose(nameOf(n), about(n), [['Play'], ['Rename'], ['Delete', 'It is downloaded to you as a file first'], ['Back']], '', { back: 3 });
    if (what === 0) return n;
    if (what === 1) {
      const name = prompt('Name this save', nameOf(n))?.trim().slice(0, 24);
      const r = rider(n) ?? splitState(loadSaves(localStorage, mapOf(slotTag(n)), slotTag(n))).rider;   // one from before the train has no rider yet
      if (name) localStorage.setItem(riderKey(slotTag(n)), JSON.stringify({ ...r, saveName: name }));
    }
    if (what === 2 && await choose(`Delete ${nameOf(n)}?`, about(n), [['Keep it'], ['Delete it', 'Import save, in Settings, brings the file back']], '', { back: 0 }) === 1) {
      download(slotTag(n));
      clearSave(localStorage, slotTag(n)); clearVisits(localStorage, slotTag(n));
    }
    if (!SLOTS.some(has)) return null;
  }
}
