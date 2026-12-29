// Runs first of all, before any module reads the address or the save (index.html imports it, then main.js).
// Coming back from signing in with Google, the address carries ?code=...: it is taken out here, before maps.js
// reads location.search (anything after a ? names a separate save), and handed to cloud.js. Then, when you are
// signed in, cloud.js brings a newer save down from the cloud before game.js reads the save from this browser, and the
// main menu asks which save to play.
import './soundwake.js';   // from the first card on, so that a click in the start menu is the one the sound needs
if (typeof location !== 'undefined') {
  const q = new URLSearchParams(location.search);
  const code = q.get('code');
  if (code || q.has('error_description')) {
    if (code) sessionStorage.setItem('altbike.cloud.code', code);
    else sessionStorage.setItem('altbike.cloud.error', q.get('error_description'));
    q.delete('code'); q.delete('error'); q.delete('error_code'); q.delete('error_description');
    const rest = q.toString();
    history.replaceState(null, '', location.pathname + (rest ? '?' + rest : '') + location.hash);
  }
  // What a link picks up on its way (Instagram's, a newsletter's) is dropped, or it would open a save of its own (maps.js TEST). And ?year, or another story's word and nothing
  // else, is that story as the menu opens it, on your own save: it had one of its own, which Main menu threw away (Finn, 2026-12-28: "story is now fully restarted me").
  const bare = new URLSearchParams(location.search), had = bare.size;
  for (const k of [...bare.keys()]) if (/^(utm_\w+|fbclid|gclid|igsh|igshid|mc_cid|mc_eid)$/.test(k)) bare.delete(k);
  const [word, more] = [...bare.keys()];
  if (!more && ['second', 'owners', 'study', 'water', 'train', 'year'].includes(word) && !bare.get(word)) { sessionStorage.setItem('altbike.second.on', word === 'second' ? '1' : word); bare.delete(word); }
  if (bare.size !== had) history.replaceState(null, '', location.pathname + (bare.size ? '?' + bare : '') + location.hash);
  // Before anything else reads a save: one that is damaged goes back to the last good copy, and each is copied as this version of the game finds it (backups.js).
  try {
    const { heal, copy, everyGame } = await import('./backups.js'), did = await Promise.race([heal(), new Promise(r => setTimeout(r, 2500, []))]);
    if (did.length) { sessionStorage.setItem('altbike.healed', did[0].at); location.reload(); await new Promise(() => {}); }
    for (const [id, n] of everyGame()) copy(id, n);
    const at = +sessionStorage.getItem('altbike.healed');
    if (at) { sessionStorage.removeItem('altbike.healed'); (await import('./keeping.js')).tell(`Your save was damaged, so it is back as it was at ${new Date(at).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}.`, null, 15); }
  } catch (e) { console.warn('backups', e); }
  // The story Second Best Day Ever (src/second/) has a start and a save of its own: its indoor parts play here, before any world is made.
  if ((await import('./maps.js')).SECOND) await (await import('./second/boot.js')).boot();
  else await start();
}
async function start() {
  // Until this browser has signed in or chosen to play as a guest, the start screen asks (cloud.js welcome()).
  try {
    const cloud = await import('./cloud.js');
    if (!sessionStorage.getItem('altbike.cloud.code')) await cloud.welcome();
    if (sessionStorage.getItem('altbike.cloud.code') || sessionStorage.getItem('altbike.cloud.error') || localStorage.getItem('altbike.cloud')) {
      globalThis.loading?.set(0.02, 'Checking your cloud save');
      await cloud.boot();
    }
    await (await import('./backups.js')).settled();
  } catch (e) { console.warn('cloud save', e); }
  // Then the main menu (menu.js), unless this tab is already playing.
  try { await (await import('./menu.js')).menu(); } catch (e) { console.warn('main menu', e); }
  // Aboard the night train (night/train.js), which runs with no island loaded: it ends by loading the page again, at the island you get off at.
  if (sessionStorage.getItem('altbike.night' + (await import('./maps.js')).TEST)) await (await import('./night/train.js')).board();
}
