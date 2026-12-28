// Three very small makers who each do one thing (Finn, 2026-12-28: "a few companies that just make cool bespoke stuff"). Looks: smalllooks.js. Same words as setparts.js; the numbers are guesses.
//   Kiln Street: enamel, fired on. Two colors and a bright line where they meet.
//   Marrow: bare titanium tube, and the blue the weld leaves.
//   Hobday: brass, turned on one lathe, with a grip cut into it wherever a hand goes.
const KILN = { by: 'kilnstreet', house: 'enamel', color: 0xe9e2cf, accent: 0x5fb0a8, grade: 2 };
const MARROW = { by: 'marrow', house: 'marrow', color: 0x9b9891, grade: 3 };
const HOB = { by: 'hobday', house: 'hobday', color: 0xb5924f, grade: 3 };
export const SMALL_PARTS = {
  cranks: [
    { ...KILN, id: 'kiln-dipped-cranks', name: 'Dipped crankset, 40', year: 2014, rings: [40], arms: 5, direct: true, spindle: 'external', nw: true, saves: -40, grade: 3, says: 'Held by the axle and dipped twice. You can see how long the second time was.' },
    { ...MARROW, id: 'marrow-femur-cranks', name: 'Femur crankset, 36', year: 1998, rings: [36], arms: 5, direct: true, spindle: 'external', nw: true, saves: 170, grade: 4, says: 'A tube, a tube and a tube. Eleven hours each, and Marrow will not be hurried.' },
  ],
  stem: [
    { ...KILN, id: 'kiln-teacup-stem', name: 'Teacup stem', year: 2011, kind: 'threadless', steerer: 1.125, clamp: 31.8, length: 60, rise: 6, angles: [6], says: 'Will chip if you drop it, and look better.' },
    { ...KILN, id: 'kiln-teacup-stem-254', name: 'Teacup stem, old bars', year: 2011, kind: 'threadless', steerer: 1.125, clamp: 25.4, length: 80, rise: 6, angles: [6], says: 'For bars as old as the kiln.' },
    { ...MARROW, id: 'marrow-wishbone-stem', name: 'Wishbone stem', year: 1996, kind: 'threadless', steerer: 1.125, clamp: 31.8, length: 70, rise: 0, angles: [0, 10], saves: 45, says: 'Two thin tubes where anybody else would use one fat one. Rings if you flick it.' },
    { ...MARROW, id: 'marrow-wishbone-stem-254', name: 'Wishbone stem, old bars', year: 1994, kind: 'threadless', steerer: 1.125, clamp: 25.4, length: 90, rise: 0, angles: [0, 10], saves: 40, says: 'The first thing Marrow ever sold, to somebody who came in about a gate.' },
    { ...HOB, id: 'hobday-tiller-stem', name: 'Tiller stem', year: 2009, kind: 'threadless', steerer: 1.125, clamp: 25.4, length: 70, rise: 0, angles: [0, 10], saves: -210, says: 'Weighs what a stem would weigh if weight were free.' },
  ],
  headset: [
    { ...KILN, id: 'kiln-eggcup-headset', name: 'Eggcup headset', year: 2012, cups: 'threadless', size: 1.125, style: 'plain', says: 'They tried it with an egg. Of course they did.' },
    { ...HOB, id: 'hobday-ferrule-headset', name: 'Ferrule headset', year: 2006, cups: 'threadless', size: 1.125, style: 'plain', saves: -60, says: 'Shiny for a month, then brown, then the color of an old door handle, and that is it finished.' },
    { ...HOB, id: 'hobday-ferrule-headset-threaded', name: 'Ferrule headset, threaded', year: 2006, cups: 'threaded', size: 1.125, style: 'plain', saves: -60, says: 'Hobday does the thread by hand. Says it is quicker. It is not quicker.' },
  ],
  post: [
    { ...KILN, id: 'kiln-chimney-post', name: 'Chimney seatpost', year: 2013, saves: -20, says: 'The line is where your saddle goes. If it isn\'t, they will do you another.' },
    { ...MARROW, id: 'marrow-tibia-post', name: 'Tibia seatpost', year: 1997, saves: 70, says: 'Gives a little. You will think you have a soft tire, and then you will stop thinking about it.' },
  ],
  collar: [
    { ...KILN, id: 'kiln-glaze-collar', name: 'Glaze seat collar', year: 2010, style: 'bolt', says: 'Test pieces, really. People kept asking what the little rings were.' },
    { ...MARROW, id: 'marrow-knuckle-collar', name: 'Knuckle seat collar', year: 1999, style: 'bolt', saves: 10, says: 'Made from the ends of the tubes. Nothing leaves that shop but dust.' },
    { ...HOB, id: 'hobday-thimble-collar', name: 'Thimble seat collar', year: 2004, style: 'bolt', says: 'Dimpled like a thimble, so it won\'t slip out of your fingers into the grass.' },
  ],
  skewers: [
    { ...KILN, id: 'kiln-matchstick-skewers', name: 'Matchstick skewers', year: 2015, style: 'qr', says: 'One color with the other on the end. You see it now.' },
    { ...MARROW, id: 'marrow-splint-skewers', name: 'Splint skewers', year: 2001, style: 'qr', saves: 45, says: 'Hollow all the way through. You can see the hill through them.' },
    { ...HOB, id: 'hobday-cabinet-skewers', name: 'Cabinet skewers', year: 2005, style: 'qr', saves: -40, says: 'Close with the sound of a good drawer.' },
  ],
  pedals: [
    { ...MARROW, id: 'marrow-rib-pedals', name: 'Rib pedals', year: 2000, size: [0.098, 0.094], saves: 80, grade: 4, says: 'All tube. Every joint has its own little sunset on it, if you get down there and look.' },
  ],
  hubs: [
    { ...KILN, id: 'kiln-cotton-reel-hub', name: 'Cotton Reel hub', year: 2016, points: 36, pitch: 3200, loud: 0.7, body: ['hg', 'microspline'], holes: [32, 36], width: 135, flange: 0.032, saves: -30, grade: 3, says: 'You will build one wheel in each color. Everybody does.' },
    { ...HOB, id: 'hobday-doorknob-hub', name: 'Doorknob hub', year: 2010, points: 24, pitch: 2600, loud: 0.75, body: ['hg'], holes: [32, 36], width: 135, flange: 0.031, saves: -160, grade: 4, says: 'Low, slow tick, like a clock with nowhere to be. Two a month is all there are.' },
  ],
  levers: [
    { ...KILN, id: 'kiln-pastry-levers', name: 'Pastry levers', year: 2013, type: 'mtb', bar: 'flat', pull: 'short', says: 'Smooth as a cup, and cold as one in the morning.' },
    { ...KILN, id: 'kiln-pastry-levers-long', name: 'Pastry levers, long pull', year: 2015, type: 'mtb', bar: 'flat', pull: 'long', says: 'For the brakes with the long arms.' },
  ],
  shifters: [
    { ...HOB, id: 'hobday-gaslamp-thumb', name: 'Gaslamp thumb shifters', year: 2008, type: 'thumb', speeds: 0, front: 3, friction: true, ratchet: true, bar: 'flat', shift: 0.9, saves: -30, says: 'Turned up a little, turned down a little. It is how you would work a lamp.' },
  ],
  bell: [
    { ...KILN, id: 'kiln-eggshell-bell', name: 'Eggshell bell', year: 2012, style: 'dome', pitch: 2700, says: 'Glass on steel, so the note has a small lid on it.' },
    { ...HOB, id: 'hobday-counter-bell', name: 'Counter bell', year: 2003, style: 'dome', pitch: 2350, says: 'Somebody will come out of a back room and ask if they can help you.' },
  ],
};
const GLAZE = { 'Cream and Robin Egg': { color: 0xe9e2cf, accent: 0x5fb0a8 }, 'Tomato and Cream': { color: 0xc73a26, accent: 0xe9e2cf }, 'Mustard and Ink': { color: 0xd9a227, accent: 0x23272e }, 'Cobalt and White': { color: 0x2746a0, accent: 0xf0efea }, 'Spruce and Shell Pink': { color: 0x285242, accent: 0xe8b3a8 } };
export const SMALL_COLOURS = Object.fromEntries(Object.values(SMALL_PARTS).flat().filter(p => p.house === 'enamel').map(p => [p.id, ['Cream and Robin Egg', GLAZE]]));
