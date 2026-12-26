// Unlimited inventory (Finn, 2026-12-19: "an unlimited inventory toggle in settings because ... it is the best day ever after
// all"): a settings checkbox, off by default (`state.settings.unlimited`). On, the bags hold everything (no carry limit for
// parcels or the camp kit) and nothing carried runs out: beers, smokes, coffee beans, tune-up kits, lube, the tool roll and
// what it uses, nightcrawlers, cat treats, sugar cubes. They are kept topped up at STOCK. Parts, frames and caps are not touched.
// Turning it on writes down what you had (`state.settings.stockWas`); turning it off puts those numbers back.
const STOCK = 99;
const COUNTS = ['beers', 'smokes', 'beans', 'kits', 'lube', 'treats', 'sugar'];
const KIT = ['tubes', 'patches', 'links', 'spokes', 'plugs', 'sealant', 'valves'];

export const unlimited = state => !!state.settings?.unlimited;
// How much the bags carry: the cargo part's number, or no limit.
export const roomOf = (state, carry) => unlimited(state) ? Infinity : carry;

export function stockUp(state) {
  if (!unlimited(state)) return;
  for (const k of COUNTS) if (!(state[k] >= STOCK)) state[k] = STOCK;
  const t = state.toolkit ??= {};
  t.roll = true;
  for (const k of KIT) if (!(t[k] >= STOCK)) t[k] = STOCK;
  const lures = state.fishing?.lures;
  if (lures && !(lures.worm >= STOCK)) lures.worm = STOCK;
}

export function setUnlimited(state, on) {
  const s = state.settings;
  if (on === !!s.unlimited) return;
  if (on) {
    s.stockWas = { ...Object.fromEntries(COUNTS.map(k => [k, state[k] ?? 0])), toolkit: state.toolkit ? { ...state.toolkit } : null, worm: state.fishing?.lures?.worm ?? 0 };
    s.unlimited = true;
    stockUp(state);
  } else {
    const was = s.stockWas;
    s.unlimited = false;
    delete s.stockWas;
    if (!was) return;
    for (const k of COUNTS) state[k] = was[k];
    if (was.toolkit) state.toolkit = was.toolkit; else delete state.toolkit;
    const fs = state.fishing;
    if (fs?.lures) {
      fs.lures.worm = was.worm;
      if (!was.worm && fs.lure === 'worm') fs.lure = Object.keys(fs.lures).find(k => fs.lures[k] > 0) ?? null;   // nothing left on the hook
    }
  }
}
