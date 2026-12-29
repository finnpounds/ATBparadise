// Cloud saves (Finn, 2026-12-21: "safely do game saves for people. Like just a little login screen ... simple, safe, easy").
// Sign in with Google and your progress is kept online as well as in this browser, so it follows you to another
// computer or phone. No drawing here; the settings screen has the buttons (Map and save).
//
// What is kept, and nothing else: one row per player in AltBike's own Supabase project (altbike, kept apart from the
// friends relay's; table altbike_saves, tools/cloud_saves.sql), holding all three saves as Export save writes them (saves.js exportAll) and the stories' (storysaves.js). Google checks the
// password, so none is kept here or there. Row level security lets a signed-in player read and write only their
// own row; Delete my account (altbike_delete_me) removes the sign-in and the save with it. Only the real save
// syncs: a test tab (anything after a ? in the address) never touches the cloud.
//
// When it syncs: on load, before the game reads the save (cloudboot.js), a cloud save written since this browser
// last synced came from another device and is loaded (newest wins; this browser's progress is kept in
// altbike.cloud.backup, and its own settings stay). While playing, every minute and when the page is hidden, the
// save goes up if it has changed, unless another device has saved since this one last did: then nothing goes up and a card
// asks which save to keep (load that one, or keep this one and replace it). The first time you sign in on a browser that has progress of its own while the
// cloud has some too, you are asked which to keep; with an empty account, whether to bring this browser's progress or start
// a new game there.
//
// The start screen (Finn, 2026-12-21: "one save for everyone just with their Gmail account"): until a browser has signed in
// or picked Play as guest, the game opens on a card with both (welcome()). Start a new game (settings, and that card's
// choices) downloads this browser's progress as a file first, then clears it (newGame()).
import { exportSaves, exportAll, readAll, importAll, played, clearSave, clearVisits, riderKey } from './saves.js';
import { SAVE_TAG, TEST, SLOTS, slotTag, mapKey, SECOND, STORY_ID, STORY_NOW } from './maps.js';
import { packAll, join } from './storysaves.js';

const API = 'https://icmfbewyruajaujpacqy.supabase.co';
const KEY = 'sb_publishable_G89TWblrVccmwrJebTU0Qg_4DF_I54P';   // public by design: the rules on the table keep each save to its owner
const STORE = 'altbike.cloud', BACKUP = 'altbike.cloud.backup', VERIFIER = 'altbike.cloud.verifier', GUEST = 'altbike.cloud.guest';
export const PRIVACY = './privacy.html', TERMS = './terms.html';
// Cloud saves only for the real save.
export const usable = () => !TEST;

let session = null;   // { access, refresh, expires (ms), email, synced (the cloud row's updated_at last matched), sent (a mark of what was last sent), explore (a mark of the Explore saves last matched), behind (push) }
let last = '';        // the last problem, in words, for the settings screen
const read = () => { try { session = JSON.parse(localStorage.getItem(STORE) || 'null'); } catch { session = null; } };
const keep = () => session ? localStorage.setItem(STORE, JSON.stringify(session)) : localStorage.removeItem(STORE);
read();

const b64url = bytes => btoa(String.fromCharCode(...new Uint8Array(bytes))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const here = () => location.origin + location.pathname + location.search;

async function auth(path, body) {
  const r = await fetch(`${API}/auth/v1/${path}`, { method: 'POST', headers: { apikey: KEY, 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(new Error(j.error_description || j.msg || j.message || `sign-in failed (${r.status})`), { status: r.status });
  return j;
}
const took = j => {
  session = { ...session, access: j.access_token, refresh: j.refresh_token, expires: Date.now() + (j.expires_in ?? 3600) * 1000, email: j.user?.email ?? session?.email ?? '' };
  keep();
};

// A good access token, refreshed when it is within a minute of running out. A refresh the server turns down
// (signed out elsewhere, account deleted) signs out here too.
async function token() {
  if (!session?.refresh) return null;
  if (Date.now() < session.expires - 60e3) return session.access;
  try { took(await auth('token?grant_type=refresh_token', { refresh_token: session.refresh })); }
  catch (e) { if (e.status >= 400 && e.status < 500) { session = null; keep(); last = 'Signed out: sign in again to keep saving to the cloud.'; } throw e; }
  return session.access;
}

async function rest(path, init = {}) {
  const t = await token();
  if (!t) throw new Error('not signed in');
  const r = await fetch(`${API}/rest/v1/${path}`, { ...init, headers: { apikey: KEY, Authorization: `Bearer ${t}`, 'Content-Type': 'application/json', ...init.headers } });
  if (!r.ok) throw new Error(`the cloud said no (${r.status})`);
  return r.status === 204 ? null : r.json();
}

// The cloud's row, or null if there is none yet.
const pull = async () => (await rest('altbike_saves?select=save,updated_at'))[0] ?? null;

// Another device's save, seen on the account since this browser last synced (Finn, 2026-12-21: two devices at once must
// not quietly write over each other). While it is set nothing goes up, until the player picks which save to keep.
let clash = null, onClash = null;

// Everything that goes up: the three saves of Explore as Export writes them, and every story's (storysaves.js).
const whole = () => ({ ...exportAll(localStorage), stories: packAll(localStorage) });
// Told apart by a short mark, not kept whole (that filled a second copy's room in the browser). The account's database puts keys in an order of its own, so they are sorted first.
function mark(it) {
  const flat = v => Array.isArray(v) ? `[${v.map(flat)}]` : v && typeof v === 'object' ? `{${Object.keys(v).filter(k => v[k] !== undefined).sort().map(k => k + ':' + flat(v[k]))}}` : JSON.stringify(v) ?? 'null', s = flat(it);
  let a = 0xdeadbeef, b = 0x41c6ce57;
  for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); }
  return `${s.length}.${(a >>> 0).toString(36)}.${(b >>> 0).toString(36)}`;
}
const marks = save => { const { exported, stories, ...explore } = save; return { explore: mark(explore), all: mark({ explore, stories }) }; };
// The account's stories joined with the ones here: none is lost, so nobody is asked.
const takeStories = save => { try { return join(localStorage, save?.stories, { playing: SECOND && typeof STORY_NOW === 'number' ? STORY_ID + slotTag(STORY_NOW) : null }); } catch (e) { console.warn('stories from the cloud', e); return 0; } };

// Sends the save up if it has changed since it was last sent (force: even if not). keepalive lets it finish as the page goes.
// First it asks the account when it was last saved: if that isn't the save this browser last saw, another device has played since. Its stories are joined with
// the ones here. If it is Explore that has moved on there, nothing is sent and the player is asked (overwrite: send all the same, once the player has said so);
// but in the middle of a story nobody is asked: the story goes up beside that device's Explore, and this browser takes that Explore the next time the menu opens (session.behind).
export async function push(force = false, keepalive = false, overwrite = false) {
  if (!usable()) return false;
  read();   // another tab, playing another of the saves, may have saved since
  if (!session) return false;
  if (clash && !overwrite) return false;
  let save = whole(), is = marks(save), behind = false;
  if (!force && is.all === session.sent) return false;
  const now = (await rest('altbike_saves?select=updated_at', { keepalive }))[0];
  if (now && (now.updated_at !== session.synced || session.behind)) {
    const row = await pull();
    takeStories(row.save); save = whole(); is = marks(save);
    const theirs = marks(row.save).explore;
    if (!overwrite && theirs !== session.explore && theirs !== is.explore) {
      if (!SECOND) {
        clash = now;
        last = 'Another device has saved to your account since: pick which save to keep.';
        onClash?.();
        return false;
      }
      save = { ...row.save, stories: save.stories }; behind = true;
    }
  }
  const body = JSON.stringify({ user_id: me(), save });   // (a browser refuses keepalive over 64 KB, and the whole save with it)
  const rows = await rest('altbike_saves?on_conflict=user_id&select=updated_at', { method: 'POST', keepalive: keepalive && body.length < 6e4, headers: { Prefer: 'resolution=merge-duplicates,return=representation' }, body });
  session.synced = rows?.[0]?.updated_at ?? session.synced;
  session.sent = is.all;
  session.behind = behind;
  if (!behind) session.explore = is.explore;
  session.at = Date.now();
  keep();
  last = '';
  return true;
}

// The player's id, from the access token.
const me = () => JSON.parse(atob(session.access.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))).sub;

// Whether this browser holds progress, in any of the saves.
export const hasLocal = () => SLOTS.some(n => played(localStorage, slotTag(n)));

// Puts the account's saves in this browser, keeping what was here as a backup, and this browser's own settings
// (view distance, sharpness and the rest suit a device, not a player).
function land(row) {
  const got = readAll(row.save);
  localStorage.removeItem(BACKUP);
  try {
    // A backup too big to leave the game room to save in (a browser gives a page about 5 MB) is not kept.
    const here = hasLocal() ? JSON.stringify(exportAll(localStorage)) : '';
    if (here && here.length + JSON.stringify(row.save).length < 3.5e6) localStorage.setItem(BACKUP, here);
  } catch { /* no room to keep it twice: the cloud copy wins all the same */ }
  importAll(localStorage, got);
  seen(row);
  session.at = Date.now();
  keep();
}
// This browser now has what the account has, and maybe a story more, which then goes up.
function seen(row) {
  const mine = whole(), is = marks(mine);
  session.synced = row.updated_at; session.behind = false; session.explore = marks(row.save).explore;
  session.sent = mark(mine.stories.games) === mark(row.save.stories?.games ?? {}) ? is.all : '';
}
const wordsOf = save => { try { return readAll(save).summary.join('\n') || 'a new game'; } catch { return 'a save'; } };

// Called by cloudboot.js before the game loads: finishes a sign-in, then brings down a newer save.
export async function boot() {
  const code = sessionStorage.getItem('altbike.cloud.code');
  const failed = sessionStorage.getItem('altbike.cloud.error');
  sessionStorage.removeItem('altbike.cloud.code'); sessionStorage.removeItem('altbike.cloud.error');
  if (failed) last = `Sign-in didn't work: ${failed}`;
  let first = false;
  if (code) {
    const verifier = sessionStorage.getItem(VERIFIER);
    sessionStorage.removeItem(VERIFIER);
    if (!verifier) { last = 'Sign-in didn\'t finish (it was started in another tab). Try again.'; return; }
    try { session = {}; took(await auth('token?grant_type=pkce', { auth_code: code, code_verifier: verifier })); first = true; }
    catch (e) { session = null; keep(); last = `Sign-in didn't work: ${e.message}`; return; }
  }
  if (!session || !usable()) return;
  // The game waits for this, so it gives up after a few seconds and plays from this browser.
  const row = await Promise.race([pull(), new Promise((_, no) => setTimeout(() => no(new Error('the cloud took too long')), 5000))])
    .catch(e => { last = `Couldn't reach the cloud (${e.message}); playing from this browser.`; return undefined; });
  if (row === undefined) return;
  const up = () => push(true, false, true).catch(e => { last = `Couldn't save to the cloud: ${e.message}`; });
  if (!row) {
    // A new account. Nothing here: the new game goes up once it has started (start()). Progress here: bring it, or start afresh.
    if (!hasLocal()) { session.fresh = true; keep(); return; }
    if (first && await choose('Your Google account is new', `This browser already has progress:\n${summaryHere()}`, [
      ['Bring this progress to my account', 'It goes up now, and follows you to any device you sign in on.'],
      ['Start a new game on my account', 'This browser\'s progress is downloaded to you as a file first, so it isn\'t lost.']]) === 1) {
      newGame(); return;
    }
    return void up();
  }
  takeStories(row.save);
  if (first) {
    if (!hasLocal()) return land(row);
    const words = wordsOf(row.save);
    const pick = await choose('Your Google account already has a save', words, [
      ['Play my account\'s save', 'This browser\'s progress is kept here as a backup.'],
      ['Keep this browser\'s progress', 'It replaces the save on your account.'],
      ['Start a new game', 'Both saves are downloaded to you as files first; the new game replaces the one on your account.']]);
    if (pick === 0) land(row);
    else if (pick === 1) await up();
    else { downloadRow(row); newGame(); session.synced = row.updated_at; keep(); }   // seen, and to be replaced: not another device's
    return;
  }
  // Another device saved since this one last did: newest wins. If only stories moved on there, Explore here is as new as it gets and stays.
  if (session.explore ? marks(row.save).explore !== session.explore : row.updated_at !== session.synced) land(row);
  else { session.synced = row.updated_at; session.behind = false; keep(); }
  push().catch(() => {});                          // what was saved here with nobody to send it: a story left by closing the page
}

// The same while a story is told (second/boot.js), where there is no game to ask to save first.
export function during() {
  if (!usable()) return;
  const up = keepalive => push(false, keepalive).catch(e => { last = `Couldn't save to the cloud: ${e.message}`; });
  setInterval(() => up(false), 60e3);
  addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') up(true); });
}

// Starts saving to the cloud while playing. save() writes the game to this browser first.
// freeze() stops the game writing its save, for when another device's save is loaded in its place.
export function start(save, freeze) {
  if (!usable()) return;
  let asking = false;
  onClash = async () => {
    if (asking) return;
    asking = true;
    try {
      const row = await pull();
      if (!row) { clash = null; return; }
      const words = wordsOf(row.save);
      const pick = await choose('You\'ve played on another device since', `Your account now has:\n${words}\n\nThis browser has:\n${summaryHere()}`, [
        ['Load that save', 'Picks up where the other device left off. This browser\'s progress is kept here as a backup.'],
        ['Keep playing this one', 'This browser\'s progress replaces the save on your account.']]);
      if (pick === 0) { freeze(); land(row); clash = null; location.reload(); return; }
      clash = null; save();
      await push(true, false, true);
    } catch (e) { last = `Couldn't save to the cloud: ${e.message}`; }
    finally { asking = false; }
  };
  const up = keepalive => { if (!session) return; save(); push(false, keepalive).catch(e => { last = `Couldn't save to the cloud: ${e.message}`; }); };
  setInterval(() => up(false), 60e3);
  // A new game on a signed-in account goes up as soon as it is going, so another device finds it.
  if (session?.fresh) setTimeout(() => { save(); push(true).then(() => { if (session) { delete session.fresh; keep(); } }).catch(e => { last = `Couldn't save to the cloud: ${e.message}`; }); }, 5000);
  addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') up(true); });
}

// Off to Google, and back to this page signed in. PKCE: only this browser can trade the code that comes back.
export async function signIn() {
  const verifier = b64url(crypto.getRandomValues(new Uint8Array(32)));
  const challenge = b64url(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier)));
  sessionStorage.setItem(VERIFIER, verifier);
  location.href = `${API}/auth/v1/authorize?provider=google&redirect_to=${encodeURIComponent(here())}&code_challenge=${challenge}&code_challenge_method=s256`;
}

// Signs out here; the progress stays in this browser and in the cloud.
export async function signOut() {
  const t = session?.access;
  session = null; keep();
  if (t) await fetch(`${API}/auth/v1/logout?scope=local`, { method: 'POST', headers: { apikey: KEY, Authorization: `Bearer ${t}` } }).catch(() => {});
}

// Deletes the account and its cloud save for good. The progress in this browser stays.
export async function deleteAccount() {
  await rest('rpc/altbike_delete_me', { method: 'POST', body: '{}' });
  session = null; keep();
  localStorage.removeItem(BACKUP);
}

// What this browser holds, in words.
const summaryHere = () => wordsOf(exportAll(localStorage));

// Downloads this browser's progress as a save file (the same file Export save writes).
export function download(suffix = SAVE_TAG) {
  const blob = new Blob([JSON.stringify(exportSaves(localStorage, suffix), null, 1)], { type: 'application/json' });
  const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: `altbike-save-${new Date().toISOString().slice(0, 10)}.json` });
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  return a.download;
}

// Downloads the account's save as a file.
function downloadRow(row) {
  const blob = new Blob([JSON.stringify(row.save, null, 1)], { type: 'application/json' });
  const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: `altbike-account-save-${new Date().toISOString().slice(0, 10)}.json` });
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}

// A new game: this browser's progress is downloaded as a file, then cleared, keeping this browser's settings (they suit
// the device) and saved rigs. A new rider starts on Starling Island, as anyone does. Signed in, the new game goes up to the
// account a few seconds after it starts, replacing the save there. The caller reloads the page (or, at boot, the game
// simply reads the cleared save).
export function newGame(suffix = SAVE_TAG) {
  if (played(localStorage, suffix)) download(suffix);
  const mine = JSON.parse(localStorage.getItem(riderKey(suffix)) || localStorage.getItem(riderKey(SAVE_TAG)) || 'null');
  clearSave(localStorage, suffix); clearVisits(localStorage, suffix);
  if (mine?.settings) localStorage.setItem(riderKey(suffix), JSON.stringify({ settings: mine.settings, ...(mine.saveName && suffix === SAVE_TAG ? { saveName: mine.saveName } : {}) }));
  if (TEST) return;
  localStorage.setItem(mapKey(suffix), 'tutorial'); for (const k of ['altbike.back', 'altbike.train', 'altbike.night']) sessionStorage.removeItem(k);
  if (session) { session.fresh = true; keep(); }
}

// How such a card looks (and the stories' settings card, second/options.js).
export const CARD = `
  #choose { position: fixed; inset: 0; z-index: 60; display: flex; align-items: center; justify-content: center; background: rgba(40, 26, 14, .35); font-family: 'Avenir Next', 'Helvetica Neue', Arial, sans-serif; }
  #choose .card { width: min(440px, 90vw, 100vw - 72px); max-height: 90vh; overflow: auto; background: #f6ead2; color: #3a2a1c; border-radius: 16px; padding: 22px 22px 16px;
    box-shadow: 0 12px 30px rgba(60, 35, 15, .35); }
  #choose h2 { margin: 0 0 8px; font-size: 19px; }
  #choose p { margin: 0 0 14px; font-size: 14px; line-height: 1.4; white-space: pre-line; color: #5a4430; }
  #choose button { display: block; width: 100%; text-align: left; margin: 0 0 10px; padding: 11px 14px; border-radius: 10px; border: 2px solid #c9a46a;
    background: #fffaf0; color: #3a2a1c; font: inherit; font-size: 15px; font-weight: 600; cursor: pointer; }
  #choose button small { display: block; font-weight: 400; font-size: 12.5px; color: #7a5a3a; margin-top: 3px; }
  #choose button:focus, #choose button:hover { outline: none; border-color: #b5541c; background: #fff1dc; }
  #choose button.small { display: inline-block; width: auto; margin: 0 6px 0 0; padding: 6px 12px; font-size: 13px; background: none; border-color: transparent; color: #7a5a3a; }
  #choose button.small:focus, #choose button.small:hover { border-color: #b5541c; }
  #choose .foot { font-size: 12px; color: #7a5a3a; margin: 4px 0 0; }
  #choose .foot a { color: #9a4a1a; }
  #choose button:disabled { opacity: .55; cursor: default; background: none; border-style: dashed; border-color: #c9a46a; }
  #choose.main { background: #f3dfb8; }
  #choose.main svg { display: block; width: min(230px, 40vh); height: auto; margin: 0 auto 10px; }
  @media (max-height: 480px) { #choose.main .card { display: grid; grid-template-columns: auto 1fr; column-gap: 20px; align-items: center; width: min(720px, 94vw); padding: 14px 18px; } #choose.main svg { margin: 0; } #choose button { padding: 8px 12px; margin-bottom: 8px; } }
`;
// A card over the loading screen with a few choices ([label, note, off, small]: off is shown but can't be picked, small is a quiet word under the rest); resolves to the one
// picked. Mouse, touch, keys (arrows, Enter) or a controller (d-pad, Cross). start: the one lit first; back: the one Esc or
// Circle picks; head: a picture over the title, on a plain ground.
export function choose(title, text, options, foot = '', { start = 0, back = -1, head = '' } = {}) {
  return new Promise(done => {
    const esc = t => String(t).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
    const card = document.createElement('div');
    card.id = 'choose';
    if (head) card.className = 'main';
    card.innerHTML = `<style>${CARD}</style><div class="card">${head}<div>${title ? `<h2>${esc(title)}</h2>` : ''}${text ? `<p>${esc(text)}</p>` : ''}${options.map(([l, n, off, small], i) =>
      `<button data-i="${i}"${off ? ' disabled' : ''}${small ? ' class="small"' : ''}>${esc(l)}${n ? `<small>${esc(n)}</small>` : ''}</button>`).join('')}${foot ? `<p class="foot">${foot}</p>` : ''}</div></div>`;
    document.body.append(card);
    const buttons = [...card.querySelectorAll('button')];
    let at = 0, held = {}, live = true;
    const focus = (i, step = 1) => { at = (i + buttons.length) % buttons.length; if (buttons[at].disabled) focus(at + step, step); else buttons[at].focus(); };
    const pick = i => { if (!live) return; live = false; card.remove(); removeEventListener('keydown', key, true); done(i); };
    buttons.forEach((b, i) => b.addEventListener('click', () => pick(i)));
    const key = e => {
      if (e.key === 'ArrowDown' || e.key === 's') { focus(at + 1); e.preventDefault(); }
      else if (e.key === 'ArrowUp' || e.key === 'w') { focus(at - 1, -1); e.preventDefault(); }
      else if (e.key === 'Enter' || e.key === ' ') { pick(at); e.preventDefault(); }
      else if (e.key === 'Escape' && back >= 0) { pick(back); e.preventDefault(); }
      e.stopPropagation();
    };
    addEventListener('keydown', key, true);
    focus(start);
    // A controller: d-pad or stick up and down, Cross picks.
    const poll = () => {
      if (!live) return;
      for (const p of navigator.getGamepads?.() ?? []) {
        if (!p) continue;
        const now = { down: p.buttons[13]?.pressed || p.axes[1] > 0.6, up: p.buttons[12]?.pressed || p.axes[1] < -0.6, go: p.buttons[0]?.pressed, back: p.buttons[1]?.pressed };
        if (now.down && !held.down) focus(at + 1);
        if (now.up && !held.up) focus(at - 1, -1);
        if (now.go && !held.go && held.seen) { pick(at); return; }
        if (now.back && !held.back && held.seen && back >= 0) { pick(back); return; }
        held = { ...now, seen: true };
        break;
      }
      requestAnimationFrame(poll);
    };
    requestAnimationFrame(poll);
  });
}

// The start screen: until this browser has signed in or chosen to play as a guest, ask once.
export async function welcome() {
  if (!usable() || session || localStorage.getItem(GUEST)) return;
  const pick = await choose('Welcome to AltBike', 'A story across a chain of islands. Endless parts to find. Endless bikes to build. Sign in with Google and your progress follows you to any computer or phone.', [
    ['Sign in with Google', 'Only your save and your Google sign-in are kept: no password, nothing else.'],
    ['Play as guest', 'Your game is kept in this browser only. You can sign in later under Settings, Map and save.']],
    `For players 13 and older. <a href="${PRIVACY}" target="_blank" rel="noopener">What is kept, and how to delete it</a>. <a href="${TERMS}" target="_blank" rel="noopener">Terms</a>.`);
  if (pick === 0) { await signIn(); return new Promise(() => {}); }   // off to Google: the game doesn't start here
  localStorage.setItem(GUEST, '1');
}

// For the settings screen.
export const status = () => ({ signedIn: !!session, email: session?.email ?? '', at: session?.at ?? null, problem: last });
