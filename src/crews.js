// The crews of High Flange, and what joins them (Finn, 2026-12-26: "like Hobby Island or something ... people on the island who like are very into the different hobbies, and they all have their
// communities"; "you can spec into any of the many, many fun things"; of "get the 4:10 to stop" as the story over all of it: "yes"). Get in with one and it hangs a lamp on the platform with no
// number, up on the arches; the 4:10 goes past that every afternoon and slows a little more for each, and for any three it stops. In a story game only: in Explore everything is open and nobody waits.
// No rendering and no browser here. longroadMoments.js has the first crew's scenes, longroad.js has them about on the island. docs/crews.md.
//
// state.crews = { road: { n: how many of its missions are done, clip } } goes with the rider (RIDER in saves.js). Missions are counted: add at the end, never take one out.
export const HOOKS = 8;                // on the platform, one for every crew there is to be
export const STOPS = 3;                // lamps, whosever they are

// at: where the next one starts, [x, z], and r how near. road: it starts by itself, on the bike, anywhere on the crew's road between these metres of it. offer: what the action button says.
export const CREWS = [
  { id: 'road', map: 'highflange', name: 'The Long Road', who: 'Marit', hook: 2, lamp: 0xffb04a, keeps: 'A board, on every paved road there is', missions: [
    { id: 'by', name: 'They go by', goal: 'Up Long Spoke Road, where something keeps going by', road: [150, 1050], at: [-81, -294] },
    { id: 'stop', name: 'Stopping', goal: 'Meet Marit and the others on the quay', at: [-14, 497], offer: 'learn to stop', note: 'Marit, Teo, Pip and Duncan' },
    { id: 'corner', name: 'The corner', goal: 'Find Teo at his corner, on Long Spoke Road', at: [326, -272], offer: 'ride the corner for Teo', note: 'Until it’s smooth' },
    { id: 'hands', name: 'Hand signals', goal: 'Meet them at the top, by the Hub Shell', at: [36, -590], offer: 'ride third in the line', note: 'Pass on what you see' },
    { id: 'light', name: 'First light', goal: 'The top, before anybody’s up', at: [36, -590], offer: 'wait up there for first light', note: 'All of it, all of you' },
  ] },
];
export const crew = id => CREWS.find(c => c.id === id);
export const done = (s, id) => s.crews?.[id]?.n ?? 0;
export const isIn = (s, id) => done(s, id) >= crew(id).missions.length;
export const next = (s, c) => c.missions[done(s, c.id)] ?? null;
// One done: true if that was the last of them, and you are in.
export function did(s, id, mission) {
  const c = crew(id), n = done(s, id);
  if (c.missions[n]?.id !== mission) return false;          // seen again, or skipped back to: it counts once
  ((s.crews ??= {})[id] ??= {}).n = n + 1;
  return isIn(s, id);
}
// The lamps that are up: the crews you are in with.
export const lamps = s => CREWS.filter(c => isIn(s, c.id));

// How fast the 4:10 goes past the platform, as a share of its own speed, for so many lamps.
export const past = n => n >= STOPS ? 0 : [1, 0.58, 0.28][n];

// Where to go next on this island, for the line at the top: the crew you are furthest in with, or the first.
export function goal(s, map) {
  const open = CREWS.filter(c => c.map === map && next(s, c)).sort((a, b) => done(s, b.id) - done(s, a.id))[0];
  if (!open) return null;
  const m = next(s, open);
  return { crew: open, mission: m, goal: m.goal, target: { x: m.at[0], z: m.at[1] } };
}
// What the action button has here.
export function here(s, map, x, z, r = 9) {
  return CREWS.filter(c => c.map === map).flatMap(c => { const m = next(s, c); return m?.offer && Math.hypot(m.at[0] - x, m.at[1] - z) < r ? [{ crew: c, mission: m }] : []; });
}

// May a board be got out here? Explore: as ever, where there is a park to skate. In a story game yours is one somebody holds out to you, and after that it goes everywhere there is pavement.
export function mayBoard(s, story, map, parks) {
  if (!story) return parks;
  return isIn(s, 'road') || parks && (map !== 'highflange' || done(s, 'road') > 0 || !!s.skate);
}
