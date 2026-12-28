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
  } catch (e) { console.warn('cloud save', e); }
  // Then the main menu (menu.js), unless this tab is already playing.
  try { await (await import('./menu.js')).menu(); } catch (e) { console.warn('main menu', e); }
  // Aboard the night train (night/train.js), which runs with no island loaded: it ends by loading the page again, at the island you get off at.
  if (sessionStorage.getItem('altbike.night' + (await import('./maps.js')).TEST)) await (await import('./night/train.js')).board();
}
