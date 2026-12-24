// What the ground is made of, to the tyres. On its own so that the physics can be ridden and a bike tuned with no map loaded.
// roll = rolling drag in m/s², grip = share of gravity the tyres can hold sideways
// roll is rolling drag in m/s² (2026-12-20: about halved off-road, so the bike carries its speed: dirt was a 4% grade's worth).
export const SURFACES = {
  grass:  { roll: 0.36, grip: 0.5,  color: 0x6f9d4c },
  road:   { roll: 0.1,  grip: 0.9,  color: 0x55555c },
  gravel: { roll: 0.28, grip: 0.6,  color: 0xc2ad82 },
  dirt:   { roll: 0.2,  grip: 0.7,  color: 0xb08d5e },
  mud:    { roll: 2.05,  grip: 0.35, color: 0x5c4230 },
  water:  { roll: 3.3,  grip: 0.4,  color: 0x6d8c7c },
  rock:   { roll: 0.15, grip: 0.95, color: 0xbf8a68 },   // bare slickrock: fast and very grippy
  ice:    { roll: 0.12, grip: 0.12, color: 0xbcd3df },   // a frozen pond (seasons.js): glass, unless the tyres are studded
  sand:   { roll: 0.3,  grip: 0.55, color: 0xe3cf9c },   // dry, loose sand (Fat Tire Island): a narrow tyre sinks in it, a wide one floats (physics.js)
  wetsand: { roll: 0.16, grip: 0.75, color: 0xb59c70 },  // the flats the tide has left: firm and quick
};
