// What people say, as subtitles (Finn, 2026-12-23: "have it come up kind of like subtitles on the bottom of the screen"): telling
// speech from the rest of a line, cutting a long one into pieces of about two lines, and how long each piece stays. No rendering;
// main.js (`nextLine`, `nextSaid`, `toast`) shows them.

const LONG = 112;                                       // letters in a piece: two lines on a laptop, three on a phone
const bare = t => t.replace(/^“([^“”]*)”$/s, '$1');     // one speech and nothing else needs no quotation marks

// A line somebody has: { say: [[who, words], ...], rest: what goes with it on the card at the top }. spoken: all of it is theirs,
// quoted or not, even where the telling breaks into it (Hal reads the letter twice. “Huh.” Here's a multitool).
export function parts(who, text, spoken = false) {
  if (typeof text !== 'string' || !text) return { say: [], rest: text ?? '' };
  const pair = [...text.matchAll(/\s*([^\s:“”][^:“”]{0,23}): “([^“”]*)”/g)];      // two people talking: Priya: “...” Aiko: “...”
  if (pair.length && pair.map(m => m[0]).join('') === text) return { say: pair.map(m => [m[1], m[2]]), rest: '' };
  if (spoken) return { say: [[who, bare(text)]], rest: '' };
  if (text[0] !== '“' || !text.includes('”')) return { say: [], rest: text };
  const end = text.lastIndexOf('”') + 1;
  return { say: [[who, bare(text.slice(0, end))]], rest: text.slice(end).trim() };
}

// A toast with somebody's words in it: { who, words, rest }, or null where nobody is speaking. names: everyone who might be.
//   Dez: “Nice bike.”    Dez holds out a beer: “Still cold.” · △ takes it    Dez passes it back. “Cheers.” You two: friends.
export function heard(text, names = []) {
  const m = /^([^“”]*)“([^“”]+)”([^“”]*)$/s.exec(text ?? '');
  if (!m) return null;
  const before = m[1].trim(), after = m[3].trim(), named = names.find(n => before.startsWith(n) && !/^\w/.test(before.slice(n.length)));
  const tag = /^(?:(.*[.!?])\s+)?([^:]{1,40}):$/s.exec(before);
  if (tag && (!named || tag[2] === named || !tag[2].startsWith(named))) return { who: tag[2], words: m[2], rest: [tag[1], after].filter(Boolean).join(' ') };
  return named ? { who: named, words: m[2], rest: `${before.replace(/:$/, '')} ${after}`.trim() } : null;
}

// Words cut into pieces short enough to read at a glance: whole sentences together while they fit, a long one at a comma, or between two words.
export function pieces(words) {
  const cut = s => {
    if (s.length <= LONG) return [s];
    const mid = s.length / 2, near = re => [...s.matchAll(re)].map(m => m.index + m[0].length).sort((a, b) => Math.abs(a - mid) - Math.abs(b - mid))[0];
    let k = near(/[,;:–—]\s+/g);
    if (!k || Math.min(k, s.length - k) < 20) k = near(/\s+/g);
    return k ? [...cut(s.slice(0, k).trim()), ...cut(s.slice(k).trim())] : [s];
  };
  const out = [];
  for (const s of words.trim().split(/(?<=[.!?…][”’)]?)\s+/).flatMap(cut)) {
    const last = out.at(-1);
    if (last && (last.length + s.length < LONG || (s.length < 18 && last.length + s.length < LONG + 20))) out[out.length - 1] = `${last} ${s}`; else out.push(s);
  }
  return out;
}
// Seconds a piece stays: an easy reading pace with a moment to look down.
export const readFor = words => Math.max(1.8, 1 + words.length / 20);
