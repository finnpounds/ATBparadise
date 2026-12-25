// Full screen (Finn, 2026-12-21: "make it good to play full screen sideways" on a phone, with a DualShock; 2026-12-25: "you don't
// have to play landscape on the phone", so it is held neither way: turn the phone as you like). Where the browser can (Android, iPad,
// a computer) the pause menu's Full screen button, or the first touch on a phone, fills the screen. An iPhone's Safari can't do that for a page: AltBike added to the home screen
// (index.html's manifest and apple- tags) opens with no browser round it instead, and the button says how.
// How a phone held upright is laid out: upright.js, and the end of the styles in index.html and touch.js. No rendering.
const root = document.documentElement;
export const canFull = () => !!(root.requestFullscreen || root.webkitRequestFullscreen);
// Already filling the screen: in full screen, or opened from the home screen.
export const isFull = () => !!(document.fullscreenElement || document.webkitFullscreenElement)
  || matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches || navigator.standalone === true;
export const iPhone = () => /iPhone|iPod/.test(navigator.userAgent);
// Fill the screen. Needs a tap or a click: a controller press does not count as one to a browser.
export async function fullscreen() {
  if (isFull() || !canFull()) return isFull();
  try {
    await (root.requestFullscreen ? root.requestFullscreen({ navigationUI: 'hide' }) : root.webkitRequestFullscreen());
    return true;
  } catch { return false; }
}
// A phone (a touch screen with no mouse, smallish): the first touch goes full screen, once.
if (matchMedia('(pointer: coarse) and (hover: none)').matches && Math.min(screen.width, screen.height) < 600) {
  addEventListener('touchend', () => { fullscreen(); }, { once: true, passive: true });
}
