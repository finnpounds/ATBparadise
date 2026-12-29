// Tarbell's Headway: a groupset by a boat propeller maker (Finn, 2026-12-29: "I'm gonna make a few more group sets like these"; "the direct mount would be cool though"). One ring straight on the arm, eleven cogs, hydraulic discs.
// Looks: proplooks.js. Same words as setparts.js, which these come after. No part is a copy of a real one; every number is a guess.
const HEAD = { by: 'tarbell', house: 'headway', color: 0xd4d7da, accent: 0x9a7749, grade: 3, year: 2014 };
export const PROP_PARTS = {
  cranks: [{ ...HEAD, id: 'tarbell-headway-cranks', name: 'Headway crankset, 32', rings: [32], arms: 3, direct: true, spindle: 'external', nw: true, saves: 40, says: 'Three blades, right handed. Pedal backward and nothing happens, which they consider a flaw.' }],
  rearMech: [{ ...HEAD, id: 'tarbell-headway-rd', name: 'Headway rear derailleur, 11-speed', pull: 'dynasys11', maxCog: 42, capacity: 39, cage: 'long', shift: 0.93, saves: 0, says: 'Hold your hand behind the wheel. There is a small breeze.' }],
  cassette: [{ ...HEAD, id: 'tarbell-headway-11-42', name: 'Headway 11-speed 11–42', kind: 'cassette', cogs: [11, 13, 15, 17, 19, 21, 24, 28, 32, 37, 42], fits: ['hg'], color: 0xb2b6bb, big: [0x9a7749], saves: 20, says: 'The biggest is bronze. It is off the same pour as the boats.' }],
  chain: [{ ...HEAD, id: 'tarbell-headway-chain', name: 'Headway chain, 11-speed', speeds: 11, color: 0xa9adb3, says: 'Happy to be wet. It was raised that way.' }],
  shifters: [{ ...HEAD, id: 'tarbell-headway-trigger', name: 'Headway trigger, 11-speed', type: 'trigger', speeds: 11, front: 0, pull: 'dynasys11', bar: 'flat', shift: 0.93, says: 'One for ahead, one for astern.' }],
  brakes: [{ ...HEAD, id: 'tarbell-headway-disc', name: 'Headway hydraulic disc', type: 'disc', hydraulic: true, hose: 'tarbell', caliper: 'post', power: 9.6, says: 'A boat has no brakes. They thought about that for thirty years, and then they made these.' }],
  levers: [{ ...HEAD, id: 'tarbell-headway-levers', name: 'Headway hydraulic levers', type: 'mtb', bar: 'flat', hose: 'tarbell', says: 'Shaped like something that has spent its life in moving water.' }],
  hubs: [{ ...HEAD, id: 'tarbell-headway-hub', name: 'Headway disc hub', points: 54, pitch: 2900, loud: 0.6, body: ['hg', 'microspline'], holes: [28, 32], width: 135, disc: '6-bolt', flange: 0.029, saves: 0, says: 'Fat where the water would meet it. There is no water. It is how they think.' }],
  pedals: [{ ...HEAD, id: 'tarbell-headway-pedals', name: 'Headway pedals', size: [0.102, 0.098], look: { pedal: 'vanes' }, saves: -10, says: 'Mud goes down through them and comes out the back.' }],
};
export const PROP_BOXES = [{ by: 'tarbell', id: 'tarbell-headway', name: 'Headway 1×11', year: 2014, color: HEAD.color, parts: { cranks: 'tarbell-headway-cranks', frontMech: 'none', rearMech: 'tarbell-headway-rd', cassette: 'tarbell-headway-11-42', chain: 'tarbell-headway-chain', shifters: 'tarbell-headway-trigger' } }];
