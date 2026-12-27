// Somebody with a thing to lend, in Story mode (day.js draws it): what they say and whether the line on your list is open, from what you own, what you have been told and what you have done. No drawing, so check.mjs can run it.
//   had: you own one, lent, bought or found.  won: it has gone right once.  told, done: noted before.
// says: which of their lines (words.js) come next. lends: they hand one over. closes: talking to them ends it. line: 'title' (go and talk), 'then' (what is left to do) or null (off the list).
// They can always be spoken to: owning the thing skips the lending and never the talk (Finn, 2026-12-27, of Mo).
export function lending({ had = false, won = false, told = false, done = false }) {
  if (done) return { says: 'after', lends: false, closes: false, line: null };
  if (told) return { says: 'mid', lends: false, closes: false, line: 'then' };
  return { says: won ? 'known' : had ? 'has' : 'hello', lends: !had && !won, closes: won, line: 'title' };
}
