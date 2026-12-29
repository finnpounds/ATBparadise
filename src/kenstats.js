// What your kendama has come to (Finn, 2026-12-28: "and it tracks some of your stats"): every catch and miss, the tricks landed most, the
// longest runs, and every game of KEN with friends. Counting only, no drawing: activities.js tells it what happens, dama.js shows it.
// state.kenStats goes with the rider (saves.js), so what you land in Explore counts as well.
export const fresh = () => ({ secs: 0, lands: 0, misses: 0, flips: 0, juggles: 0, swaps: 0, taps: 0, stalls: 0, streak: 0, bestStreak: 0, line: 0, score: 0, most: 0, tricks: {},
  ken: { played: 0, won: 0, run: 0, bestRun: 0, set: 0, matched: 0, first: 0, missed: 0, given: 0, taken: 0, called: 0, saved: 0, asked: 0, proved: 0, clean: 0 } });
export function statsOf(state) {
  const base = fresh(), s = state.kenStats ??= base;
  for (const k in base) s[k] ??= base[k];                     // a save from before there was one more thing to count
  for (const k in base.ken) s.ken[k] ??= 0;
  return s;
}
const MANY = 220;                                             // names kept: more than there are tricks called, and never without end
// One event of the game's (kendama.js). stall: the state it landed in is a stall.
export function count(s, e, stall = false) {
  if (e.type === 'land') {
    s.lands++; s.flips += e.flips || 0; s.juggles += e.juggles || 0; s.taps += e.taps || 0;
    if (e.swap) s.swaps++;
    if (stall) s.stalls++;
    s.most = Math.max(s.most, e.juggles || 0);
    s.bestStreak = Math.max(s.bestStreak, ++s.streak);
    if (e.name && (s.tricks[e.name] || Object.keys(s.tricks).length < MANY)) s.tricks[e.name] = (s.tricks[e.name] || 0) + 1;
  } else if (e.type === 'miss') { s.misses++; s.streak = 0; }
  else if (e.type === 'lineEnd' && e.clean) { s.line = Math.max(s.line, e.moves); s.score = Math.max(s.score, e.score || 0); }
}
// A game of KEN that has ended, as the referee last said it (friendgames.js). A game everybody else walked out of counts for nothing.
export function game(s, S, id) {
  const t = S.tally?.[id], k = s.ken;
  if (S.game !== 'dama' || S.why || !t) return false;
  k.played++;
  for (const n in t) k[n] = (k[n] || 0) + t[n];
  k.taken += S.letters[id];
  if (S.winners.includes(id)) { k.won++; k.bestRun = Math.max(k.bestRun, ++k.run); if (!S.letters[id]) k.clean++; } else k.run = 0;
  return true;
}
const pct = (a, b) => b ? `${Math.round(100 * a / b)}%` : '–', n = v => Math.round(v).toLocaleString('en-US');
const time = secs => secs < 3600 ? `${Math.floor(secs / 60)} min` : `${Math.floor(secs / 3600)} h ${Math.floor(secs % 3600 / 60)} min`;
export const topTricks = (s, many = 5) => Object.entries(s.tricks).sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1)).slice(0, many);
// The page: [heading, [[what, how many], ...]].
export function sheet(s, goals = null) {
  const k = s.ken;
  return [
    ['KEN', [['Games won', `${n(k.won)} of ${n(k.played)}`], ['Best winning run', n(k.bestRun)], ['Won without a letter', n(k.clean)], ['Matched first try', pct(k.first, k.matched)],
      ['Letters given', n(k.given)], ['Letters taken', n(k.taken)], ['Prove-its that saved you', `${n(k.saved)} of ${n(k.called)}`], ['Lines you proved', `${n(k.proved)} of ${n(k.asked)}`]]],
    ['On your own string', [['Time played', time(s.secs)], ['Catches', n(s.lands)], ['Landed', pct(s.lands, s.lands + s.misses)], ['Most in a row', n(s.bestStreak)], ['Longest line', `${n(s.line)} moves`], ['Best line', `${n(s.score)} points`],
      ['Flips', n(s.flips)], ['Juggles', n(s.juggles)], ['Taps', n(s.taps)], ['Stalls', n(s.stalls)], ...(goals ? [['Tricks learned', goals]] : [])]],
    ['Landed most', topTricks(s).map(([name, many]) => [name, n(many)])],
  ].filter(([, rows]) => rows.length);
}
