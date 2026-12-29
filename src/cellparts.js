// Apiary's small parts, and every color they dye them (Finn, 2026-12-29: "apiary should have a few more colors of hubs and headsets and things like that"). One set of colors for the lot, so a bike can match from
// headset to skewers. Looks: `cell` in celllooks.js; the hubs and headsets are older (catalogue.js) and take KING and CELL_MORE from there. No part is a copy of a real one; every color is picked by eye.
// The eight newer colors are what is in flower round the hives, and the smoker.
export const CELL_MORE = { Purple: 0x7b3fa0, Borage: 0x2f62c8, Harebell: 0x7fa9d6, Heather: 0x9a7396, Foxglove: 0x9c2c62, Thyme: 0x6f7d4a, Copper: 0xb0653a, Slate: 0x55677c, Smoke: 0x5a5048 };
const BEE = { by: 'apiary', house: 'cell', grade: 3, color: 0xc4c8cf };
export const CELL_PARTS = {
  collar: [{ ...BEE, id: 'apiary-doorstep-collar', name: 'Doorstep seat collar', year: 1984, style: 'bolt', says: 'The hive has one too. Somebody is always standing on it.' }],
  skewers: [{ ...BEE, id: 'apiary-waggle-skewers', name: 'Waggle skewers', year: 1988, style: 'qr', says: 'The way the lever points is the way to the flowers. Usually it is up.' }],
  ringBolts: [{ ...BEE, id: 'apiary-comb-bolts', name: 'Comb chainring bolts', year: 1996, material: 'alloy', head: 'cell', says: 'Six sides. They tried five.' }],
  crankCaps: [
    { ...BEE, id: 'apiary-lid-caps', name: 'Lid crank caps', year: 1986, spindle: 'square', style: 'dust', sides: 6, says: 'To keep the rain out. That is all a lid is for.' },
    { ...BEE, id: 'apiary-lid-cap-24', name: 'Lid preload cap', year: 2009, spindle: 'external', style: 'bolt', sides: 6, says: 'The same lid, for the newer hives.' },
  ],
  nipples: [{ ...BEE, id: 'apiary-pollen-nipples', name: 'Pollen nipples', year: 1999, says: 'They get everywhere. Bertil finds them in his boots.' }],
  ferrules: [{ ...BEE, id: 'apiary-sting-ferrules', name: 'Sting ferrules and ends', year: 2002, end: 0xc4c8cf, says: 'A frayed cable end is worse than a bee. So.' }],
};
// Each in all of it: king is the older colors, from catalogue.js.
export const cellColours = king => {
  const all = { ...king, ...CELL_MORE }, both = Object.fromEntries(Object.entries(all).map(([n, c]) => [n, { color: c, end: c }]));
  return Object.fromEntries(Object.entries(CELL_PARTS).flatMap(([slot, list]) => list.map(p => [p.id, ['Silver', slot === 'ferrules' ? both : all]])));
};
