// Matchbooks (Finn, 2026-12-28, of a review of the hobby gear that had them in it: "I like everything that I saw in that note"): one free from every bar and inn, and from the places
// that sell you something to eat or drink, each with its own cover. They do nothing. They say where you have been. `state.matches` (rider save): place -> the month you got it.
//
// A cover is made from the place's name alone, so it is the same in every save: a ground, an ink, and one of five plain patterns. No rendering but the little card for a menu (cover).
const GROUNDS = ['#b3261e', '#1f5a4c', '#24405e', '#e2a72e', '#5a2a4a', '#f1e6cf', '#22262b', '#c8602a', '#7a9a8a', '#d98aa0'], INKS = { '#f1e6cf': '#7a1f1f', '#e2a72e': '#2a2018', '#7a9a8a': '#1c2a26', '#d98aa0': '#3a1626' };
const PATTERNS = ['band', 'ring', 'stripes', 'corner', 'dots'];
const num = name => [...name].reduce((h, c) => Math.imul(h ^ c.codePointAt(0), 16777619) >>> 0, 2166136261);
export function look(name) { const n = num(name), ground = GROUNDS[n % GROUNDS.length]; return { ground, ink: INKS[ground] ?? '#f6efdc', pattern: PATTERNS[(n >>> 8) % PATTERNS.length] }; }

export const matches = state => state.matches ??= {};
// One from here, if you haven't it: what to say, or null.
export function takeOne(state, name) {
  if (!name || matches(state)[name] != null) return null;
  matches(state)[name] = Math.floor(state.year ?? 7.5) % 12;
  const n = Object.keys(state.matches).length;
  return n === 1 ? `A matchbook from ${name}, off the counter. Every bar and inn has its own.` : `A matchbook from ${name}. That is ${n}.`;
}
// The cover, as a scrap of page for a menu row.
export function cover(name, px = 30) {
  const { ground, ink, pattern } = look(name), first = name.replace(/^The /, '')[0];
  const mark = { band: `<rect y="13" width="24" height="5" fill="${ink}"/>`, ring: `<circle cx="12" cy="12" r="8.5" fill="none" stroke="${ink}" stroke-width="1.6"/>`, stripes: [2, 7, 17, 22].map(x => `<rect x="${x - 0.7}" width="1.4" height="24" fill="${ink}"/>`).join(''),
    corner: `<path d="M0 0h13L0 13zM24 24H11L24 11z" fill="${ink}" opacity=".55"/>`, dots: [4, 12, 20].flatMap(x => [4, 20].map(y => `<circle cx="${x}" cy="${y}" r="1.6" fill="${ink}"/>`)).join('') }[pattern];
  return `<svg width="${px * 0.8}" height="${px}" viewBox="0 0 24 30" style="vertical-align:middle;margin-right:10px;border-radius:2px" aria-hidden="true"><rect width="24" height="30" fill="${ground}"/>${mark}<rect y="24" width="24" height="3.4" fill="#2b2320"/>`
    + `<text x="12" y="${pattern === 'band' ? 11 : 16}" text-anchor="middle" font-family="Georgia,serif" font-weight="700" font-size="11" fill="${ink}" ${pattern === 'stripes' || pattern === 'corner' ? `stroke="${ground}" stroke-width="2.4" paint-order="stroke"` : ''}>${first}</text></svg>`;
}
