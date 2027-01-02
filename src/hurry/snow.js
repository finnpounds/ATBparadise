// Where the first snow lies in No Hurry (docs/no-hurry.md, ?hurry only): on Loch Ring's high pass, and on Hogback Ridge the morning you come home over it. [none below, deep above], metres up; the heights are
// guesses. Never a gate: a bike on any tires slithers through, studs hold, and you can get off and push. Read once, as the page loads (main.js), which is when you come to an island.
export const SNOW = { highland: [118, 156], ridgegap: [48, 104] };
export const snowOn = (map, step) => map === 'highland' || map === 'ridgegap' && /^(wake|down|done)5$/.test(step) ? SNOW[map] : null;
// The month, in months from 1 March: late summer as you build the bike, and mid October the morning you come home, with the leaves turned and still up. It goes on with the trip and not with the nights you sleep: left to the
// calendar, a month a night, home came in March. (Months are guesses.)
const MONTHS = [6.6, 6.9, 7.1, 7.2, 7.35, 7.5];
export function monthOn(step = 'frame') {
  const [, what, n] = /^([a-z]+)(\d?)$/.exec(step) ?? [], leg = +(n || 1);
  return MONTHS[/^(end|road|echelon)$/.test(what) || n === '6' ? 5 : /^(wake|down|done)$/.test(what) ? leg : /^(camp|fire)$/.test(what) ? leg - 1 : 0];
}
