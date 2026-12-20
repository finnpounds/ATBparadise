// The loading screen: index.html draws it (the Best Day Ever badge and a bar) before any script runs, and
// window.loading moves the bar. Making the world is one long run of sums with no break for the page to be
// drawn, so world.js, venues.js and main.js call stage() at their big steps: it moves the bar and waits a
// frame so the page shows it. In node (check.mjs) there is no page and stage() costs nothing; with
// LOADTIME=1 it prints how long each step took, to set the bar's numbers by.
const page = globalThis.loading;
let was = null, since = 0;

export function stage(at, words) {
  if (!page) {
    if (globalThis.process?.env?.LOADTIME) {
      const now = performance.now();
      if (was) console.log(`${(now - since).toFixed(0).padStart(6)} ms  ${was}`);
      was = words; since = now;
    }
    return;
  }
  page.set(at, words);
  return new Promise(go => requestAnimationFrame(() => setTimeout(go)));   // a frame drawn, then on
}

// The game is on screen: fill the bar and fade the screen away.
export function loaded() {
  stage(1, '');
  page?.done();
}
