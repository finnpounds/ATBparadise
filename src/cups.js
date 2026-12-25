// The cups in your shed. Whoever has a cup of tea with you when something is mended leaves the cup behind (moments.js, ringhamMoments.js): they stand on a little
// shelf over the milk crates, one more for each repair, and there is always one more than there have been people. Nobody mentions it. No rendering: repairMesh.js draws them.
export const CUPS = {
  shed: { who: 'Hal', color: 0x9fb4c4, rim: 0x2c3034 }, stand: { who: 'rosa', color: 0xc2552c }, lamps: { who: 'priya', color: 0xc9588a }, signs: { who: 'mo', color: 0xf2c531 },
  bridge: { who: 'Walt', color: 0xe9ecec, rim: 0x2f5d8a }, lift: { who: 'Dee', color: 0x5f86a8 }, phone: { who: 'pete', color: 0x5b6672 }, signal: { who: 'juno', color: 0xe9d8a6, rim: 0x3a6ea5 },
};
const JAR = { who: 'Hal', color: 0xcfe0da, tall: true };   // Hal's, if you took the only cup (state.work.cup)
export const EXTRA = { color: 0xf1ead8, band: 0xe2b93b };   // the one over: cream, with a yellow stripe
// What stands on the shelf, left to right, for the repairs done, in the order they were done.
export const shelf = (done, cup) => done.some(id => CUPS[id]) ? [EXTRA, ...done.filter(id => CUPS[id]).map(id => id === 'shed' && cup ? JAR : CUPS[id])] : [];
