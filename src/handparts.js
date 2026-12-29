// Many Hands: the groupset you get by doing all of the makers' side quests, pieces from each of five makers and a saddle once all five are done (Finn, 2026-12-29: "I do enjoy the maker shops, and it could be cool to have them have side quests
// where you get like a group set or something if you do everything, like a special one, a special group set."). Looks: handslooks.js. Same words as setparts.js, which these come after.
// `bling` keeps them out of every shop, shed, box and drop, as it does the iced-out frame: a quest is the only way to get one. Friction, and no odd sizes, so that the set goes on nearly any
// bike; the brake and the hub come in two kinds, for whichever the frame takes, and so do the shifters and the levers, for flat bars or drops. No part is a copy of a real one; the numbers are guesses, set beside the best of the others, never above them.
const HANDS = { house: 'manyhands', color: 0xdcdfe4, accent: 0x1f3767, grade: 4, year: 2026, bling: true };
export const HAND_PARTS = {
  cranks: [{ ...HANDS, by: 'whetstone', id: 'manyhands-cranks', name: 'Many Hands crankset, 46/30', rings: [46, 30], arms: 5, bcd: 110, inner: 74, saves: 60, says: 'Five pins down each arm, one for everybody who had a hand in it. Al came back from vacation to polish them.' }],
  frontMech: [{ ...HANDS, by: 'kitamori', id: 'manyhands-fd', name: 'Many Hands front derailleur', top: [44, 50], capacity: 18, says: 'Osamu made this one second, and says it was jealous.' }],
  rearMech: [{ ...HANDS, by: 'kitamori', id: 'manyhands-rd', name: 'Many Hands rear derailleur', pull: 'friction', maxCog: 36, capacity: 43, cage: 'long', shift: 0.95, saves: 30, says: 'Strung like a harp. Osamu plucked it before it went in the box, and so will you.' }],
  cassette: [{ ...HANDS, by: 'kitamori', id: 'manyhands-11-36', name: 'Many Hands 9-speed 11–36', kind: 'cassette', cogs: [11, 13, 15, 17, 20, 24, 28, 32, 36], fits: ['hg'], big: 0x1f3767, saves: 50, says: 'Cut on the first lathe, the very good one. Nobody had asked it to in years.' }],
  chain: [{ ...HANDS, by: 'kitamori', id: 'manyhands-chain', name: 'Many Hands chain, 9-speed', speeds: 9, color: 0xc6cad1, says: 'A hundred and sixteen links, and somebody looked at each of them.' }],
  shifters: [
    { ...HANDS, by: 'hobday', id: 'manyhands-shifters', name: 'Many Hands thumb shifters', type: 'thumb', speeds: 0, front: 2, friction: true, ratchet: true, bar: 'flat', shift: 0.95, says: 'There is a clock spring in each. No clocks came in that month, or that is what he told people.' },
    { ...HANDS, by: 'hobday', id: 'manyhands-barends', name: 'Many Hands bar-end shifters', type: 'barend', speeds: 0, front: 2, friction: true, ratchet: true, bar: 'any', shift: 0.95, says: 'The same clock spring, at the far end of the bar. You can wind it without letting go of anything.' }],
  brakes: [
    { ...HANDS, by: 'dottie', id: 'manyhands-cantis', name: 'Many Hands cantilevers', type: 'canti', power: 7, says: 'The brake she wanted, again. She does not think that this is funny.' },
    { ...HANDS, by: 'dottie', id: 'manyhands-disc', name: 'Many Hands cable disc brake', type: 'disc', caliper: 'post', power: 8.6, says: 'For a frame with nowhere to put the others. The dial has five clicks.' },
  ],
  levers: [
    { ...HANDS, by: 'dottie', id: 'manyhands-levers', name: 'Many Hands brake levers', type: 'mtb', bar: 'flat', pull: 'short', says: 'She wouldn\'t let anybody else do the part that you hold.' },
    { ...HANDS, by: 'dottie', id: 'manyhands-hoods', name: 'Many Hands road levers', type: 'road', bar: 'drop', pull: 'short', hood: 0x1f3767, says: 'She molded the hoods on her own hands, and then on yours, from how you hold a cup.' }],
  hubs: [
    { ...HANDS, by: 'apiary', id: 'manyhands-hub', name: 'Many Hands hub', points: 36, pitch: 3300, loud: 0.8, body: ['hg', 'hg11'], holes: [28, 32, 36], width: 135, flange: 0.033, saves: 25, says: 'The card in the box says see you in thirty years. Bertil has written the date down too.' },
    { ...HANDS, by: 'apiary', id: 'manyhands-hub-disc', name: 'Many Hands disc hub', points: 36, pitch: 3300, loud: 0.8, body: ['hg', 'hg11'], holes: [28, 32, 36], width: 135, disc: '6-bolt', flange: 0.033, saves: 15, says: 'The same hub, for the other brake. The same card, and the same date.' },
  ],
  pedals: [{ ...HANDS, by: 'whetstone', id: 'manyhands-pedals', name: 'Many Hands pedals', size: [0.102, 0.084], look: { pedal: 'hands' }, saves: 20, says: 'Spin one and walk round the block. It is still going.' }],
  saddle: [{ ...HANDS, by: 'birchall', id: 'manyhands-saddle', name: 'Many Hands saddle', color: 0x8c4a24, w: 0.16, comfort: 9, look: { saddle: 'hands' }, saves: 40, says: 'All five signed it underneath. Then the daughters sewed it shut in blue. It hurts for four hundred miles, and then it is yours.' }],
};
