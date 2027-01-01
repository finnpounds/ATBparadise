// Where the first snow lies in No Hurry (docs/no-hurry.md, ?hurry only): on Loch Ring's high pass, and on Hogback Ridge the morning you come home over it. [none below, deep above], metres up; the heights are
// guesses. Never a gate: a bike on any tires slithers through, studs hold, and you can get off and push. Read once, as the page loads (main.js), which is when you come to an island.
export const SNOW = { highland: [118, 156], ridgegap: [48, 104] };
export const snowOn = (map, step) => map === 'highland' || map === 'ridgegap' && /^(wake|down|done)5$/.test(step) ? SNOW[map] : null;
