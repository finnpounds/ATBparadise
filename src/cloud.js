// Cloud saves (Finn, 2026-12-21: "safely do game saves for people. Like just a little login screen ... simple, safe, easy").
// Sign in with Google and your progress is kept online as well as in this browser, so it follows you to another
// computer or phone. No drawing here; the settings screen has the buttons (Map and save).
//
// What is kept, and nothing else: one row per player in AltBike's own Supabase project (altbike, kept apart from the
// friends relay's; table altbike_saves, tools/cloud_saves.sql), holding what Export save writes to a file. Google checks the
// password, so none is kept here or there. Row level security lets a signed-in player read and write only their
// own row; Delete my account (altbike_delete_me) removes the sign-in and the save with it. Only the real save
// syncs: a test tab (anything after a ? in the address) never touches the cloud.
//
// When it syncs: on load, before the game reads the save (cloudboot.js), a cloud save written since this browser
// last synced came from another device and is loaded (newest wins; this browser's progress is kept in
// altbike.cloud.backup, and its own settings stay). While playing, every minute and when the page is hidden, the
// save goes up if it has changed. The first time you sign in on a browser that has progress of its own while the
// cloud has some too, you are asked which to keep.
import { exportSaves, readSaveFile, importSaves, riderKey, keyFor } from './saves.js';
import { MAPS, SAVE_TAG } from './maps.js';

const API = 'https://icmfbewyruajaujpacqy.supabase.co';
const KEY = 'sb_publishable_G89TWblrVccmwrJebTU0Qg_4DF_I54P';   // public by design: the rules on the table keep each save to its owner
const STORE = 'altbike.cloud', BACKUP = 'altbike.cloud.backup', VERIFIER = 'altbike.cloud.verifier';
export const PRIVACY = './privacy.html';
// Cloud saves only for the real save.
export const usable = () => SAVE_TAG === '';

let session = null;   // { access, refresh, expires (ms), email, synced (the cloud row's updated_at last matched), sent (what was last sent) }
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

// Sends the save up if it has changed since it was last sent. keepalive lets it finish as the page goes.
export async function push(force = false, keepalive = false) {
  if (!session || !usable()) return false;
  const save = exportSaves(localStorage, '');
  const { exported, ...same } = save;
  const sig = JSON.stringify(same);
  if (!force && sig === session.sent) return false;
  const rows = await rest('altbike_saves?on_conflict=user_id', { method: 'POST', keepalive, headers: { Prefer: 'resolution=merge-duplicates,return=representation' }, body: JSON.stringify({ user_id: me(), save }) });
  session.synced = rows?.[0]?.updated_at ?? session.synced;
  session.sent = sig;
  session.at = Date.now();
  keep();
  last = '';
  return true;
}

// The player's id, from the access token.
const me = () => JSON.parse(atob(session.access.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))).sub;

const hasLocal = () => !!localStorage.getItem(riderKey('')) || Object.keys(MAPS).some(id => localStorage.getItem(keyFor(id, '')));

// Puts the cloud's save in this browser, keeping what was here as a backup, and this browser's own settings
// (view distance, sharpness and the rest suit a device, not a player).
function land(row) {
  const got = readSaveFile(JSON.stringify(row.save));
  try { if (hasLocal()) localStorage.setItem(BACKUP, JSON.stringify(exportSaves(localStorage, ''))); } catch { /* too big to keep twice: the cloud copy wins all the same */ }
  const mine = JSON.parse(localStorage.getItem(riderKey('')) || 'null');
  if (got.rider && mine?.settings) got.rider = { ...got.rider, settings: mine.settings };
  importSaves(localStorage, got, '');
  const { exported, ...same } = exportSaves(localStorage, '');
  session.synced = row.updated_at;
  session.sent = JSON.stringify(same);
  session.at = Date.now();
  keep();
}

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
  if (!row) return void push(true).catch(e => { last = `Couldn't save to the cloud: ${e.message}`; });
  if (first) {
    if (!hasLocal()) return land(row);
    let words;
    try { words = readSaveFile(JSON.stringify(row.save)).summary.join('\n'); } catch { words = 'a save'; }
    if (confirm(`Your Google account already has a save:\n\n${words}\n\nOK: play that save here (this browser's progress is kept as a backup).\nCancel: keep this browser's progress and put it in the cloud instead.`)) land(row);
    else await push(true).catch(e => { last = `Couldn't save to the cloud: ${e.message}`; });
    return;
  }
  if (row.updated_at !== session.synced) land(row);   // another device saved since this one last did: newest wins
}

// Starts saving to the cloud while playing. save() writes the game to this browser first.
export function start(save) {
  if (!usable()) return;
  const up = keepalive => { if (!session) return; save(); push(false, keepalive).catch(e => { last = `Couldn't save to the cloud: ${e.message}`; }); };
  setInterval(() => up(false), 60e3);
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

// For the settings screen.
export const status = () => ({ signedIn: !!session, email: session?.email ?? '', at: session?.at ?? null, problem: last });
