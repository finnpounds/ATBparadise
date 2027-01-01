// The same companies in other years (Finn, 2026-12-28: "I want there to be different years of the component brands, like in real life."): older and newer Kitamori and Knurl, a mountain group from
// Rondella, and two from Harukaze before it closed. Same words as setparts.js, which these come after. Looks: yearlooks.js. No part is a copy of a real one; the numbers are guesses beside the nearest real part's.
const S86 = { by: 'kitamori', house: 'serow86', color: 0x26272b, accent: 0xc2a25c, grade: 3, year: 1986 };
const R03 = { by: 'kitamori', house: 'rain03', color: 0x5f6a76, grade: 2, year: 2003 };
const R19 = { by: 'kitamori', house: 'rain19', color: 0x2c3138, accent: 0x9fb0c0, grade: 3, year: 2019 };
const SCREE = { by: 'knurl', house: 'scree', color: 0xb7bbc1, accent: 0x24519f, grade: 1, year: 1995 };
const CAVA = { by: 'rondella', house: 'cavalcata', color: 0xd9dce1, grade: 4, year: 1989 };
const KOGA = { by: 'harukaze', house: 'kogarashi', color: 0x7b7f87, accent: 0xc23b2e, grade: 3, year: 1992 };
const TSU = { by: 'harukaze', house: 'tsubame', color: 0xd3d6db, accent: 0xc2a25c, grade: 3, year: 1979 };
export const YEAR_PARTS = {
  cranks: [
    { ...S86, id: 'kitamori-kamoshika-86-cranks', name: 'Kamoshika crankset, 46/36/26 (1986)', rings: [46, 36, 26], arms: 5, bcd: 110, inner: 74, saves: -10, says: 'The year they went black. The gold went into the lines, and somebody was told off for how much.' },
    { ...R03, id: 'kitamori-rainshadow-03-cranks', name: 'Rainshadow crankset, 44/32/22 (2003)', rings: [44, 32, 22], arms: 4, bcd: 104, inner: 64, spindle: 'external', saves: 60, says: 'The bearings moved outside the frame that year. There was shouting about it, and then there wasn\'t.' },
    { ...R19, id: 'kitamori-rainshadow-19-cranks', name: 'Rainshadow crankset, 32 (2019)', rings: [32], arms: 4, direct: true, spindle: 'external', nw: true, saves: 130, says: 'Down to one ring. The other two are on a shelf at the works, with a small sign.' },
    { ...SCREE, id: 'knurl-scree-cranks', name: 'Scree crankset, 42/32/22', rings: [42, 32, 22], arms: 4, bcd: 104, inner: 64, saves: -60, says: 'Came on the bike. Is still on the bike.' },
    { ...CAVA, id: 'rondella-cavalcata-cranks', name: 'Cavalcata crankset, 46/36/26', rings: [46, 36, 26], arms: 5, bcd: 110, inner: 74, saves: -80, says: 'A road company looks at a mountain and thinks: it wants polishing.' },
    { ...KOGA, id: 'harukaze-kogarashi-cranks', name: 'Kogarashi crankset, 42/32/22', rings: [42, 32, 22], arms: 5, bcd: 94, inner: 58, saves: 40, says: 'Small rings, when everybody else\'s were big. They were right, two years too early.' },
    { ...TSU, id: 'harukaze-tsubame-cranks', name: 'Tsubame crankset, 48/34', rings: [48, 34], arms: 5, bcd: 110, inner: 74, saves: 20, says: 'So thin at the waist that people tapped it before they rode it.' },
  ],
  frontMech: [
    { ...S86, id: 'kitamori-kamoshika-86-fd', name: 'Kamoshika front derailleur (1986)', top: [44, 50], capacity: 24, says: 'The old one, dipped in ink.' },
    { ...R03, id: 'kitamori-rainshadow-03-fd', name: 'Rainshadow front derailleur (2003)', top: [42, 48], capacity: 22, says: 'The cable can come from above or below. Three patents, that.' },
    { ...SCREE, id: 'knurl-scree-fd', name: 'Scree front derailleur', top: [42, 48], capacity: 22, says: 'Knurl had never made one before, and it shows a bit.' },
    { ...CAVA, id: 'rondella-cavalcata-fd', name: 'Cavalcata front derailleur', top: [44, 50], capacity: 24, says: 'Moves the chain like somebody moving a sofa: slowly, and once.' },
    { ...KOGA, id: 'harukaze-kogarashi-fd', name: 'Kogarashi front derailleur', top: [42, 46], capacity: 20, says: 'Has a grease port. On a front derailleur. They were like that.' },
    { ...TSU, id: 'harukaze-tsubame-fd', name: 'Tsubame front derailleur', top: [46, 52], capacity: 16, says: 'Weighs about as much as a letter.' },
  ],
  rearMech: [
    { ...S86, id: 'kitamori-kamoshika-86-rd', name: 'Kamoshika rear derailleur, indexed (1986)', pull: 'shimano', maxCog: 32, capacity: 38, cage: 'long', shift: 0.84, saves: 5, says: 'The first one that clicked. Shops kept a bike on a stand by the door so that you could come in and do it.' },
    { ...R03, id: 'kitamori-rainshadow-03-rd', name: 'Rainshadow rear derailleur (2003)', pull: 'shimano', maxCog: 42, capacity: 47, long: true, cage: 'long', shift: 0.93, saves: 30, says: 'There are more of these on real mountains than of anything else ever made.' },
    { ...R19, id: 'kitamori-rainshadow-19-rd', name: 'Rainshadow rear derailleur, 12-speed (2019)', pull: 'shimano12', maxCog: 51, capacity: 41, cage: 'shadow', shift: 0.98, saves: 45, says: 'Shifts with your full weight on the pedals. You flinch the first few times, waiting for the bang.' },
    { ...SCREE, id: 'knurl-scree-rd', name: 'Scree rear derailleur', pull: 'sram', maxCog: 40, capacity: 46, long: true, cage: 'long', shift: 0.72, saves: 10, says: 'Plastic, they said. Glass-filled, said Knurl. It is still going.' },
    { ...CAVA, id: 'rondella-cavalcata-rd', name: 'Cavalcata rear derailleur', pull: 'friction', maxCog: 42, capacity: 46, long: true, cage: 'long', shift: 0.7, saves: -60, says: 'A cavalcata is a long ride out on horseback, with lunch in the middle. It shifts like that.' },
    { ...KOGA, id: 'harukaze-kogarashi-rd', name: 'Kogarashi rear derailleur', pull: 'suntour', maxCog: 30, capacity: 40, cage: 'long', shift: 0.9, saves: 20, says: 'Kogarashi is the first cold wind of winter. Two years after this one they closed the doors.' },
    { ...TSU, id: 'harukaze-tsubame-rd', name: 'Tsubame rear derailleur', pull: 'friction', maxCog: 28, capacity: 30, cage: 'medium', shift: 0.8, saves: 55, says: 'The good idea was the slant. Everybody has it now. Nobody says where they got it.' },
  ],
  cassette: [
    { ...S86, id: 'kitamori-kamoshika-86-13-30', name: 'Kamoshika freewheel, 6-speed 13–30 (1986)', kind: 'freewheel', cogs: [13, 15, 17, 20, 24, 30], fits: ['freewheel'], points: 16, pitch: 3000, loud: 0.7, color: 0x3a3c40, big: 0xb99a56, says: 'Gold where you climb.' },
    { ...R03, id: 'kitamori-rainshadow-03-11-34', name: 'Rainshadow 9-speed 11–34 (2003)', kind: 'cassette', cogs: [11, 13, 15, 17, 20, 23, 26, 30, 34], fits: ['hg'], color: 0x8b95a0, saves: 20, says: 'Nine. That is surely enough, everybody said.' },
    { ...R19, id: 'kitamori-rainshadow-19-10-51', name: 'Rainshadow 12-speed 10–51 (2019)', kind: 'cassette', cogs: [10, 12, 14, 16, 18, 21, 24, 28, 33, 39, 45, 51], fits: ['microspline'], color: 0x7d8792, big: 0x3a4048, saves: 60, says: 'The big one is the size of a side plate. You will use it, and you will not tell anybody.' },
    { ...SCREE, id: 'knurl-scree-11-30', name: 'Scree 8-speed 11–30', kind: 'cassette', cogs: [11, 12, 14, 16, 18, 21, 25, 30], fits: ['hg'], color: 0x9a9da3, says: 'Stamped, not cut. Shifts like a stapler.' },
    { ...CAVA, id: 'rondella-cavalcata-13-30', name: 'Cavalcata freewheel, 7-speed 13–30', kind: 'freewheel', cogs: [13, 15, 17, 19, 22, 26, 30], fits: ['freewheel'], points: 20, pitch: 3700, loud: 0.95, color: 0xc4c8cf, says: 'Comes in a tin with a picture of the factory. People keep screws in the tin.' },
    { ...KOGA, id: 'harukaze-kogarashi-11-28', name: 'Kogarashi 7-speed 11–28', kind: 'cassette', cogs: [11, 12, 14, 17, 20, 24, 28], fits: ['microdrive'], color: 0x8a8e95, says: 'Fits Harukaze hubs and nothing else, ever again. Buy two.' },
    { ...TSU, id: 'harukaze-tsubame-14-28', name: 'Tsubame freewheel, 6-speed 14–28', kind: 'freewheel', cogs: [14, 16, 18, 21, 24, 28], fits: ['freewheel'], points: 16, pitch: 3500, loud: 0.85, color: 0xc2a25c, says: 'Ticks like a watch in another room.' },
  ],
  chain: [
    { ...R03, id: 'kitamori-rainshadow-03-chain', name: 'Rainshadow chain, 9-speed', speeds: 9, color: 0x8b95a0, says: 'Thinner than the last one. So was the next one.' },
    { ...R19, id: 'kitamori-rainshadow-19-chain', name: 'Rainshadow chain, 12-speed', speeds: 12, color: 0x6e7883, says: 'The inside plates are long, so it is never quite off the teeth. That is the whole trick.' },
    { ...KOGA, id: 'harukaze-kogarashi-chain', name: 'Kogarashi chain, 7-speed', speeds: 7, color: 0x8a8e95, says: 'Gray, and quiet about it.' },
  ],
  shifters: [
    { ...S86, id: 'kitamori-kamoshika-86-shifters', name: 'Kamoshika thumb shifters, 6-speed (1986)', type: 'thumb', speeds: 6, front: 3, pull: 'shimano', friction: true, bar: 'flat', shift: 0.84, says: 'Turn the ring and the clicks go away. They weren\'t sure that you would like them.' },
    { ...R03, id: 'kitamori-rainshadow-03-shifters', name: 'Rainshadow Rapid shifters, 9-speed (2003)', type: 'rapidfire', speeds: 9, front: 3, pull: 'shimano', bar: 'flat', shift: 0.93, says: 'The little window is still there. Nobody has ever been seen looking at it.' },
    { ...R19, id: 'kitamori-rainshadow-19-shifter', name: 'Rainshadow trigger, 12-speed (2019)', type: 'trigger', speeds: 12, front: 0, pull: 'shimano12', bar: 'flat', shift: 0.98, says: 'Thumb or finger, whichever is nearer.' },
    { ...SCREE, id: 'knurl-scree-twist', name: 'Scree twist shifters, 8-speed', type: 'grip', speeds: 8, front: 3, pull: 'sram', bar: 'flat', shift: 0.74, says: 'This is the one that started the company. The whole of the gears in one twist, and sometimes by accident.' },
    { ...CAVA, id: 'rondella-cavalcata-shifters', name: 'Cavalcata thumb shifters', type: 'thumb', speeds: 0, front: 3, friction: true, bar: 'flat', shift: 0.82, says: 'There was a clicking version. Rondella would rather that you didn\'t bring it up.' },
    { ...KOGA, id: 'harukaze-kogarashi-shifters', name: 'Kogarashi thumb shifters, 7-speed', type: 'thumb', speeds: 7, front: 3, pull: 'suntour', friction: true, bar: 'flat', shift: 0.9, says: 'Put your thumb on it and you can feel that somebody cared, and that somebody else did the accounts.' },
    { ...TSU, id: 'harukaze-tsubame-shifters', name: 'Tsubame thumb shifters', type: 'thumb', speeds: 0, front: 2, friction: true, ratchet: true, bar: 'flat', shift: 0.88, says: 'Tiny teeth inside, so it holds itself and you need not do the screw up tight.' },
  ],
  brakes: [
    { ...S86, id: 'kitamori-kamoshika-86-cantis', name: 'Kamoshika cantilevers (1986)', type: 'canti', power: 6.3, says: 'Four gold heads, all looking at whoever is behind you.' },
    { ...R03, id: 'kitamori-rainshadow-03-disc', name: 'Rainshadow hydraulic disc (2003)', type: 'disc', hydraulic: true, hose: 'rainshadow', caliper: 'is', power: 9.3, says: 'The year rims stopped wearing out.' },
    { ...R19, id: 'kitamori-rainshadow-19-disc', name: 'Rainshadow 4-piston hydraulic disc (2019)', type: 'disc', hydraulic: true, hose: 'rainshadow', caliper: 'post', pistons: 4, power: 10.6, saves: 15, says: 'Like putting your hand flat on a table.' },
    { ...SCREE, id: 'knurl-scree-v', name: 'Scree V-brakes', type: 'v', power: 7.1, says: 'Squeals until June.' },
    { ...CAVA, id: 'rondella-cavalcata-cantis', name: 'Cavalcata cantilevers', type: 'canti', power: 6.2, says: 'They slow you with great dignity.' },
    { ...KOGA, id: 'harukaze-kogarashi-cantis', name: 'Kogarashi cantilevers', type: 'canti', power: 6.7, says: 'The little cap is where the grease goes in. The old grease comes out of the other end, and it is very satisfying.' },
    { ...TSU, id: 'harukaze-tsubame-cantis', name: 'Tsubame cantilevers', type: 'canti', power: 5.6, says: 'Thin as a wishbone.' },
  ],
  levers: [
    { ...S86, id: 'kitamori-kamoshika-86-levers', name: 'Kamoshika brake levers (1986)', type: 'mtb', bar: 'flat', pull: 'short', says: 'A finger shorter than the last ones. People had learned to trust them.' },
    { ...R03, id: 'kitamori-rainshadow-03-levers', name: 'Rainshadow hydraulic levers (2003)', type: 'mtb', bar: 'flat', hose: 'rainshadow', says: 'No cable. You find yourself squeezing it in the shop, over and over.' },
    { ...R19, id: 'kitamori-rainshadow-19-levers', name: 'Rainshadow levers (2019)', type: 'mtb', bar: 'flat', hose: 'rainshadow', saves: 10, says: 'One finger, and room for that finger to be cold.' },
    { ...SCREE, id: 'knurl-scree-levers', name: 'Scree levers', type: 'mtb', bar: 'flat', pull: 'long', says: 'Bend before they break, and have.' },
    { ...CAVA, id: 'rondella-cavalcata-levers', name: 'Cavalcata brake levers', type: 'mtb', bar: 'flat', pull: 'short', says: 'Shaped by a man who made violins, or whose brother did. It depends who tells you.' },
    { ...KOGA, id: 'harukaze-kogarashi-levers', name: 'Kogarashi brake levers', type: 'mtb', bar: 'flat', pull: 'short', says: 'Light, and cold, like the name.' },
    { ...TSU, id: 'harukaze-tsubame-levers', name: 'Tsubame brake levers', type: 'mtb', bar: 'flat', pull: 'short', says: 'A swallow on each clamp. They face each other.' },
  ],
  rotors: [
    { ...R03, id: 'kitamori-rainshadow-03-160', house: 'rain03', name: 'Rainshadow rotor, 160 (2003)', size: 160, mount: 'centerlock', style: 'round', color: 0xcfd2d7, says: 'The slots curl like water going down a drain.' },
    { ...R19, id: 'kitamori-rainshadow-19-180', house: 'rain19', name: 'Rainshadow rotor, 180 (2019)', size: 180, mount: 'centerlock', style: 'round', color: 0xcfd2d7, says: 'Aluminum in the middle of the steel, like the filling in something.' },
  ],
  hubs: [
    { ...S86, id: 'kitamori-kamoshika-86-hub', name: 'Kamoshika hub (1986)', points: 0, pitch: 0, loud: 0, body: ['freewheel'], holes: [32, 36], width: 130, flange: 0.029, says: 'Black, with a gold line that is worn off all but the middle inch.' },
    { ...R03, id: 'kitamori-rainshadow-03-hub', name: 'Rainshadow disc hub (2003)', points: 18, pitch: 3300, loud: 0.5, body: ['hg'], holes: [32, 36], width: 135, disc: 'centerlock', flange: 0.028, saves: 15, says: 'Still loose balls. They will never let it go, and they are right.' },
    { ...R19, id: 'kitamori-rainshadow-19-hub', name: 'Rainshadow disc hub (2019)', points: 102, pitch: 4400, loud: 0.35, body: ['microspline', 'hg'], holes: [28, 32], width: 135, disc: 'centerlock', flange: 0.028, saves: 35, says: 'There was meant to be a silent one. They got close, and then somebody missed the sound.' },
    { ...SCREE, id: 'knurl-scree-hub', name: 'Scree hub', points: 18, pitch: 3500, loud: 0.8, body: ['hg'], holes: [32, 36], width: 135, flange: 0.027, saves: -20, says: 'Fine. It is fine.' },
    { ...CAVA, id: 'rondella-cavalcata-hub', name: 'Cavalcata high-flange hub', points: 0, pitch: 0, loud: 0, body: ['freewheel'], holes: [36], width: 130, flange: 0.036, says: 'There is a tiny clip over the oil hole. Lift it with a fingernail. One drop.' },
    { ...KOGA, id: 'harukaze-kogarashi-hub', name: 'Kogarashi hub', points: 20, pitch: 3900, loud: 1, body: ['microdrive'], holes: [32, 36], width: 130, flange: 0.028, saves: 5, says: 'Two little caps. Pump until it comes out clean, and it is new again.' },
    { ...TSU, id: 'harukaze-tsubame-hub', name: 'Tsubame high-flange hub', points: 0, pitch: 0, loud: 0, body: ['freewheel'], holes: [36], width: 130, flange: 0.034, saves: 20, says: 'Twelve holes a side for lightness, and a gold ring because it was spring.' },
  ],
  headset: [
    { ...CAVA, id: 'rondella-cavalcata-headset', name: 'Cavalcata headset, 1⅛"', cups: 'threaded', size: 1.125, style: 'plain', says: 'Polished on the side that faces the frame, too. You find that out in twenty years.' },
    { ...KOGA, id: 'harukaze-kogarashi-headset', name: 'Kogarashi headset, 1⅛"', cups: 'threadless', size: 1.125, style: 'plain', says: 'A bright line round each cup. Same grease gun.' },
  ],
  skewers: [
    { ...S86, id: 'kitamori-kamoshika-86-skewers', name: 'Kamoshika skewers (1986)', style: 'qr', says: 'Black, so that thieves would not see them.' },
    { ...CAVA, id: 'rondella-cavalcata-skewers', name: 'Cavalcata skewers', style: 'qr', says: 'Rondella says that it invented these. For once that is about right.' },
    { ...KOGA, id: 'harukaze-kogarashi-skewers', name: 'Kogarashi skewers', style: 'qr', says: 'Close like a car door on a much better car.' },
  ],
};
const box = (made, id, name, parts) => ({ by: made.by, id, name, year: made.year, color: made.color, parts });
export const YEAR_BOXES = [
  box(S86, 'kitamori-kamoshika-86', 'Kamoshika 3×6, indexed (1986)', { cranks: 'kitamori-kamoshika-86-cranks', frontMech: 'kitamori-kamoshika-86-fd', rearMech: 'kitamori-kamoshika-86-rd', cassette: 'kitamori-kamoshika-86-13-30', chain: 'kitamori-rainshadow-chain', shifters: 'kitamori-kamoshika-86-shifters' }),
  box(R03, 'kitamori-rainshadow-03', 'Rainshadow 3×9 (2003)', { cranks: 'kitamori-rainshadow-03-cranks', frontMech: 'kitamori-rainshadow-03-fd', rearMech: 'kitamori-rainshadow-03-rd', cassette: 'kitamori-rainshadow-03-11-34', chain: 'kitamori-rainshadow-03-chain', shifters: 'kitamori-rainshadow-03-shifters' }),
  box(R19, 'kitamori-rainshadow-19', 'Rainshadow 1×12 (2019)', { cranks: 'kitamori-rainshadow-19-cranks', frontMech: 'none', rearMech: 'kitamori-rainshadow-19-rd', cassette: 'kitamori-rainshadow-19-10-51', chain: 'kitamori-rainshadow-19-chain', shifters: 'kitamori-rainshadow-19-shifter' }),
  box(SCREE, 'knurl-scree', 'Scree 3×8, twist (1995)', { cranks: 'knurl-scree-cranks', frontMech: 'knurl-scree-fd', rearMech: 'knurl-scree-rd', cassette: 'knurl-scree-11-30', chain: 'kitamori-rainshadow-chain', shifters: 'knurl-scree-twist' }),
  box(CAVA, 'rondella-cavalcata', 'Cavalcata 3×7, friction', { cranks: 'rondella-cavalcata-cranks', frontMech: 'rondella-cavalcata-fd', rearMech: 'rondella-cavalcata-rd', cassette: 'rondella-cavalcata-13-30', chain: 'harukaze-kogarashi-chain', shifters: 'rondella-cavalcata-shifters' }),
  box(KOGA, 'harukaze-kogarashi', 'Kogarashi 3×7', { cranks: 'harukaze-kogarashi-cranks', frontMech: 'harukaze-kogarashi-fd', rearMech: 'harukaze-kogarashi-rd', cassette: 'harukaze-kogarashi-11-28', chain: 'harukaze-kogarashi-chain', shifters: 'harukaze-kogarashi-shifters' }),
  box(TSU, 'harukaze-tsubame', 'Tsubame 2×6, friction', { cranks: 'harukaze-tsubame-cranks', frontMech: 'harukaze-tsubame-fd', rearMech: 'harukaze-tsubame-rd', cassette: 'harukaze-tsubame-14-28', chain: 'harukaze-kogarashi-chain', shifters: 'harukaze-tsubame-shifters' }),
];
// Kogarashi's caps came in three colors (Finn, 2026-12-28: "make the red screws a different color sometimes. maybe blue, or brass").
const CAPS = { 'Blue caps': { color: KOGA.color, accent: 0x2f6fc4 }, 'Brass caps': { color: KOGA.color, accent: 0xc49a4a } };
export const YEAR_COLOURS = Object.fromEntries(Object.entries(YEAR_PARTS).filter(([slot]) => !['cassette', 'chain', 'skewers', 'frontMech'].includes(slot)).flatMap(([, l]) => l).filter(p => p.house === 'kogarashi').map(p => [p.id, ['Red caps', CAPS]]));
