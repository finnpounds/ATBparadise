// The tape player (Finn, 2026-12-28, of the drawn page: "keep going, your ideas here are all the right ones"): a tape is a side of the game's own little tunes (music.js), given
// to you by somebody you meet, and it plays while you ride or sit, in one ear. One tape comes in the player. Nothing plays unless you put it on. Rules only; music.js plays it.
// from: whose words bring it (the name over them). side: music.js CUES ids, in order.
export const PLAYER = { name: 'Tape player', price: 18, note: 'With one tape in it. People you meet have others, and give them away' };
export const TAPES = {
  left:     { name: 'The tape that was in it', by: null, side: ['idle', 'clear', 'rain'] },
  hal:      { name: 'Hal’s tape', from: ['Hal'], side: ['hal', 'stopped', 'night'] },
  dominoes: { name: 'Dot and Walt’s tape', from: ['Dot', 'Walt'], side: ['dominoes', 'tutorial', 'dusk'] },
  pim:      { name: 'Pim’s tape', from: ['Pim'], side: ['pim', 'cat', 'fish', 'pim'] },
  chris:    { name: 'Chris’s tape', from: ['Chris'], side: ['chris', 'homespoke', 'drizzle'] },
  dee:      { name: 'Dee’s tape', from: ['Dee'], side: ['dee', 'lift', 'high'] },
  matt:     { name: 'Matt’s tape', from: ['Matt'], side: ['matt', 'harvard', 'dropout', 'matt'] },
  dana:     { name: 'Dana’s workshop tape', from: ['Dana'], side: ['dana', 'mended', 'fourwinds', 'dawn'] },
  murph:    { name: 'Murph’s tape', from: ['Murph'], side: ['murph', 'boat', 'fog'] },
  ferris:   { name: 'Ferris’s tape', from: ['Ferris'], side: ['ferris', 'highflange', 'wheelhouse'] },
  edie:     { name: 'Edie and Frank’s tape', from: ['Edie', 'Frank'], side: ['edie', 'bridges', 'stars'] },
  mo:       { name: 'Mo’s tape', from: ['Mo'], side: ['mo', 'ridgegap', 'volcano'] },
  ines:     { name: 'Ines’s tape', from: ['Ines'], side: ['ines', 'strade', 'glide'] },
  longroad: { name: 'The Long Road tape', from: ['Marit', 'Teo', 'Pip', 'Duncan'], side: ['longroad', 'paradise', 'train', 'driftless', 'horse'] },
};
export const tapesOf = s => Object.keys(TAPES).filter(id => s.pantry?.tapes?.includes(id));
export const hasPlayer = s => !!s.pantry?.tapes;
export const tapeIn = s => { const l = tapesOf(s); return l.includes(s.pantry?.tape) ? s.pantry.tape : l[0] ?? null; };
// Somebody has spoken to you: the tape they give you, if you have the player and not their tape yet, or null.
export function tapeFrom(s, name) { if (!hasPlayer(s)) return null; const id = Object.keys(TAPES).find(k => TAPES[k].from?.includes(name)); if (!id || s.pantry.tapes.includes(id)) return null; s.pantry.tapes.push(id); return id; }
export const TAPES_STORE = [{ key: 'player', group: 'For the evening', name: PLAYER.name, note: PLAYER.note, price: PLAYER.price, icon: '📼', once: hasPlayer, give: s => { (s.pantry ??= {}).tapes = ['left']; s.pantry.tape = 'left'; } }];
