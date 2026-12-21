// Runs first of all, before any module reads the address or the save (index.html imports it, then main.js).
// Coming back from signing in with Google, the address carries ?code=...: it is taken out here, before maps.js
// reads location.search (anything after a ? names a separate save), and handed to cloud.js. Then, when you are
// signed in, cloud.js brings a newer save down from the cloud before game.js reads the save from this browser.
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
  if (sessionStorage.getItem('altbike.cloud.code') || localStorage.getItem('altbike.cloud')) {
    globalThis.loading?.set(0.02, 'Checking your cloud save');
    try { await (await import('./cloud.js')).boot(); } catch (e) { console.warn('cloud save', e); }
  }
}
