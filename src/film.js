// Film to load a camera with (Finn, 2026-12-28: "continue with item analysis as well. guns and such, binoculars, cameras, etc etc"; the review's second pick). Every camera keeps the film it came with, for ever and
// for nothing (gear.js look). A roll bought is loaded into whichever camera is in your hands and lasts EXPOSURES pictures; then the camera's own is back in it. Real names, as text only. No drawing: photo.js shows it.
//   look: a line of LOOKS in photo.js; or mix, colours of its own: [red, green and blue out, each from red, green, blue and a constant], with its vignette and grain.
// Prices, how much each changes the picture, and EXPOSURES are guesses.
export const EXPOSURES = 36;
export const FILMS = {
  portra: { name: 'Soft Evening 400', short: 'Soft Evening', look: 'portra', price: 4, note: 'Soft and warm, kind to faces' },
  trix: { name: 'Coal Smoke 400', short: 'Coal Smoke', look: 'trix', price: 3, note: 'Black and white, with some grain to it' },
  velvia: { name: 'Parade 50', short: 'Parade', look: 'velvia', price: 6, note: 'Slide film: every color turned up. For leaves and evenings' },
  night: { name: 'Streetlamp 800', short: 'Streetlamp', price: 7, note: 'Movie film, for after dark: sees into the night, and turns lamplight and daylight blue',
    mix: [1.15, 0, 0.05, 0.02, 0, 1.22, 0.12, 0.03, 0.1, 0.2, 1.6, 0.09], vignette: 0.35, grain: 0.08 },
  infrared: { name: 'Rosewoods infrared', short: 'Rosewoods', price: 14, note: 'Infrared: the woods come out pink and the sky stays blue. The last of it, out of somebody’s freezer',
    mix: [0.15, 1.62, -0.95, 0.03, 0.65, -0.1, 0.25, 0, 0, 0.55, 0.45, 0.02], vignette: 0.3, grain: 0.05 },
  // Never sold: tucked in with a drop now and then (tucked.js). leak: light has got in at one side, and not till it is printed do you see where.
  expired: { name: 'A roll with no label', short: 'the roll with no label', found: true, note: 'Years old. Nobody knows what is on it, or what it does',
    mix: [1.02, 0.1, 0, 0.07, 0, 0.84, 0, 0.04, 0.1, 0, 0.78, 0.14], vignette: 0.45, grain: 0.11, leak: true },
};
const box = state => state.film ??= { left: {}, on: null };   // left: { film: pictures left on it }
export const filmLeft = (state, id) => state.film?.left?.[id] ?? 0;
// What is in the camera besides its own: a key of FILMS, or null.
export const loaded = state => state.film?.on && filmLeft(state, state.film.on) > 0 ? state.film.on : null;
export function addRoll(state, id, n = 1) { const b = box(state); b.left[id] = (b.left[id] ?? 0) + EXPOSURES * n; }
// The next film you have, round to the camera's own (null).
export function nextFilm(state) {
  const list = [null, ...Object.keys(FILMS).filter(id => filmLeft(state, id) > 0)];
  return box(state).on = list[(list.indexOf(loaded(state)) + 1) % list.length];
}
// A picture taken on it: how many are left, or null on the camera's own.
export function wound(state) {
  const id = loaded(state);
  if (!id) return null;
  const n = --state.film.left[id];
  if (n <= 0) { delete state.film.left[id]; state.film.on = null; }
  return n;
}
// One pixel (0 to 255 each) through a film's mix.
export const mixed = (m, r, g, b) => [0, 4, 8].map(i => Math.max(0, Math.min(255, m[i] * r + m[i + 1] * g + m[i + 2] * b + m[i + 3] * 255)));
