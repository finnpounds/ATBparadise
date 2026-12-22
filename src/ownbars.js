// Bars you bend yourself at your own bench, once you have a tube bender (Finn, 2026-12-22: "You should probably also be able to make your
// own bars eventually in the game, but ... you have to get the tools to unlock the thing"). Story games only (loot.js, workshop.js). You
// choose how wide, how tall, how far they sweep back and the finish; they are handlebars like any other (catalogue.js addBars), kept in
// the rider's save (state.myBars). The ride follows from where the hands go, as with any bar. Rules only.
import { addBars } from './catalogue.js';

export const BAR_OPTIONS = {
  width: { 600: '600 mm', 680: '680 mm', 740: '740 mm', 800: '800 mm' },
  rise: { 0: 'Flat', 30: '30 mm', 60: '60 mm', 90: '90 mm' },
  sweep: { 8: '8°', 20: '20°', 35: '35°', 50: '50°', 65: '65°' },
  finish: { raw: 'Raw steel', black: 'Black', cream: 'Cream', brass: 'Brass plate' },
};
export const BAR_LABELS = { width: 'Width', rise: 'Rise', sweep: 'Sweep back', finish: 'Finish' };
export const BAR_DRAFT = { width: '740', rise: '30', sweep: '35', finish: 'raw' };
export const BAR_DRAFT_ID = 'own-bars-draft', BAR_PRICE = 8;   // caps, for the tube
const BACK = { 8: 25, 20: 75, 35: 110, 50: 150, 65: 185 };      // mm the ends come back, about what bought bars of that sweep do
const COLOUR = { raw: 0xb9bdc2, black: 0x1e1f22, cream: 0xe9dfc4, brass: 0xc39a4b };

export const barsOf = d => Object.fromEntries(Object.entries(BAR_DRAFT).map(([k, v]) => [k, String(d?.[k]) in BAR_OPTIONS[k] ? String(d[k]) : v]));
export function makeBars(design, { id = BAR_DRAFT_ID, n = 1, name } = {}) {
  const d = barsOf(design);
  return { id, brand: 'Home-bent', name: name || `Bars No. ${n}`, type: 'sweep', width: +d.width, rise: +d.rise, sweep: +d.sweep, back: BACK[d.sweep], stem: 90, clamp: 25.4, color: COLOUR[d.finish], design: d };
}
export const loadBars = state => addBars(state.myBars ?? []);
export const draftBars = design => addBars([makeBars(design, { n: 0, name: 'On the bender' })]);
// Bend them: new bars of your own, returned (the caller takes them and pays).
export function bend(state, design) {
  const mine = state.myBars ??= [], n = mine.length + 1, b = makeBars(design, { id: `own-bars-${n}-${Date.now().toString(36)}`, n });
  mine.push(b);
  addBars([b]);
  return b;
}
