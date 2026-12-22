// Small talk: which of a person's lines they say next. No rendering, and no words: a chapter of the story has its people's lines in a file of
// their own (ringhamlines.js is Little Ringham's), by name:
//   first       once, when you meet (not if a repair had them ask you something already)
//   hint        [order, line, instead]: once, about something still broken; if it is mended by then, `instead`, once
//   after       [[order, line]]: once each, when that is mended
//   bike        [[slots | null, line, when?(s)]]: you have something new in one of those slots (null: anything) since you last talked
//   rain        once a day, while it rains
//   hours { morning, afternoon, evening }, before { order: line } while it is broken, subject, pride, likes [[about, line]]: by turns, the one
//               said longest ago; a line about someone you have not met waits till you have (about null: nobody in particular)
// state.work.talk[name] = { said: once-only lines had, n, last: { line: n }, kit: the bike as they last saw it, wet: the day of the rain line, turn }.
const SEEN = ['bars', 'stem', 'grips', 'saddle', 'pedals', 'tyres', 'light', 'headlamp', 'bell', 'cargo', 'rack', 'seatbag', 'framebag', 'shifters', 'cranks'];
const kitOf = s => Object.fromEntries(SEEN.map(k => [k, s.build?.[k] ?? 'none']));

// has(order): 'done', 'open', or null where there is no such order. now: { h (the sun's hour), wet, day }. often: also have something to say every
// other time only (someone with other business to talk about says that in between). null: nothing just now.
export function pick(s, name, L, has, now, { often = false, met = true } = {}) {
  const all = s.work.talk ??= {}, new_ = !all[name], t = all[name] ??= { said: [], n: 0, last: {}, kit: kitOf(s) };
  const once = (id, line) => { if (!line || t.said.includes(id)) return null; t.said.push(id); return line; };
  const say = line => { t.turn = true; return line; };
  if (new_ && met && L.first) return say(L.first);
  const [about, hint, instead] = L.hint ?? [];
  const news = (has(about) === 'done' ? once('hint', instead) : has(about) === 'open' && s.work.done.length > 1 ? once('hint', hint) : null)
    ?? (L.after ?? []).reduce((got, [id, line], i) => got ?? (has(id) === 'done' ? once(`after${i}`, line) : null), null);
  if (news) return say(news);
  const kit = kitOf(s), changed = SEEN.filter(k => kit[k] !== t.kit[k] && kit[k] !== 'none');
  t.kit = kit;
  const part = changed.length && L.bike?.find(([slots, , when]) => (!slots || slots.some(k => changed.includes(k))) && (!when || when(s)));
  if (part) return say(part[1]);
  if (now.wet && L.rain && t.wet !== now.day) { t.wet = now.day; return say(L.rain); }
  if (often && t.turn) { t.turn = false; return null; }
  const hour = now.h < 5 || now.h >= 16.5 ? 'evening' : now.h < 11 ? 'morning' : 'afternoon';
  const turns = [...(L.hours?.[hour] ?? []), ...Object.entries(L.before ?? {}).filter(([id]) => has(id) === 'open').map(q => q[1]), ...(L.subject ?? []).slice(0, 1),
    ...(L.likes ?? []).filter(([who]) => !who || all[who]).map(q => q[1]), ...(L.pride ?? []), ...(L.subject ?? []).slice(1)];
  if (!turns.length) return null;
  const line = turns.reduce((a, b) => (t.last[key(b)] ?? 0) < (t.last[key(a)] ?? 0) ? b : a);
  t.last[key(line)] = ++t.n;
  return say(line);
}
const key = line => line.slice(0, 24);
