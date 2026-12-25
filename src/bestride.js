// The Best Day Ever ride (Finn, 2026-12-25: "how does the explore story work once you finish all the missions on big ring?", and "make the
// explore story better as well"). The Big Ring's story ended on a handshake or a letter; now it ends on a ride, and so does every island after
// it. It is a group ride (groupride.js rides it), from the co-op, with a picnic half way. The town used to have it every year; it left when the
// clock said, and the clock stopped. Each island you finish sends somebody to the next one, so it is worth coming home from each of them, and it
// is the thread between them. For both kinds of game: the repairs (clock mended, then an island of chapter four), or Hal's story (done, then a
// page of stamps on any other island). There is one cup over, always.
// With Wren found (wren.js) it is called once more; she doesn't come, and somebody has drunk from that cup.
// All the words are Claude's, not judged by Finn. Rules and words only; no rendering.
import { MAP_ID, MAPS } from './maps.js';
import { quest } from './pay.js';

export const HERE = MAP_ID === 'fourwinds';
export const spread = { at: null };                 // where the cloth is down, [x, z, yaw], while there is one (repairMesh.js draws it)
export const RIDE = { id: 'best', name: 'Best Day Ever ride', len: 700, stop: 'coffee', riders: 6, says: 'Nobody’s in front. If you find you’re in front, stop and look at something.' };
// Who each island sends: they are at the picnic, with what they brought.
const FROM = {
  highland: { id: 'best-morag', name: 'Morag', look: [0x7a2f3a, 0x3a3f36, 0xf0c8a8, 0x9c9c98, 0xe8dcc0], line: 'I’ve brought a cask. It’s empty. The angels were on the same bus.' },
  bridges: { id: 'best-opal', name: 'Opal', look: [0xe8b4c0, 0x3f4a5a, 0xe8b890, 0xd8d4cc, 0xf4f1e6], line: 'Huckleberry. I cut it in as many as there are of you, and then once more. You always cut it once more.' },
  strade: { id: 'best-ugo', name: 'Ugo', look: [0x5b6b4a, 0x4a4238, 0xe0b48c, 0xd8d4cc, 0x3a3f44], line: 'I counted you all in. I’ll count you all out again. I say nothing. I only count.' },
  redwood: { id: 'best-merle', name: 'Merle', look: [0x6b3f2e, 0x3c4148, 0xc98f6a, 0x8f8a82, 0x4a4a3a], line: 'I came for the quiet. Then they all turned up. It’s a better sort of quiet, with people in it.' },
};
const has = (s, id) => !!s.work?.done?.includes(id);
const mended = s => !!s.work?.on;
// The islands you have finished, of those that send somebody.
export const sent = s => Object.keys(FROM).filter(id => s.late?.[id] || Object.keys(s.passport?.[id] ?? {}).length >= 4);
export const guests = s => sent(s).map(id => ({ ...FROM[id], from: MAPS[id].name, role: 'visitor' }));
// Has this game got to the end of The Big Ring's story? `end` is what the caller knows: the repairs' chapter over, or Hal's list done.
const told = s => HERE && (mended(s) ? has(s, 'clock') && (s.chapter ?? 0) >= 4 : s.story?.id === '#done');
export const ride = s => ({ ...RIDE, len: RIDE.len + 100 * ((s.bestDay?.rides ?? 0) % 3) });   // 1.6 to 2.4 miles round, so it isn't the same way every time
const size = s => 1 + sent(s).length + (s.wren ? 1 : 0);
export const due = s => told(s) && size(s) > (s.bestDay?.n ?? 0);
// How it is called: the first time, and with somebody new.
export function call(s) {
  const n = sent(s).length, last = guests(s).at(-1);
  if (s.wren && due(s)) return { head: 'It’s on again', text: 'There’s a card up at the co-op. BEST DAY EVER RIDE. LEAVES WHEN YOU DO. Hal didn’t write it. Dana didn’t write it. They’re both in the yard, looking at the handwriting, and then at you.' };
  if (s.bestDay?.n) return { head: 'It’s on again', text: `There’s a card up at the co-op. BEST DAY EVER RIDE, AGAIN. ${last ? `Somebody’s come all the way from ${last.from} for it, and they’ve brought something.` : ''} They’re waiting for you. They say they aren’t.` };
  return { head: 'The Best Day Ever ride', text: (mended(s)
    ? 'There’s a card up at the co-op, and it’s an old one. BEST DAY EVER RIDE. EVERY YEAR. LEAVES AT NOON. It hasn’t left since the clock stopped: nobody could say when noon was. They’re all in the yard, looking at the clock, and then at you.'
    : 'Hal’s found a card behind the counter. BEST DAY EVER RIDE. EVERY YEAR. LEAVES WHEN EVERYBODY’S HERE. “It never left, that last time,” says Hal. “We were one short. I didn’t know who it was. I do now.”')
    + (n ? ` There are faces from ${n === 1 ? 'another island' : 'other islands'} too.` : '') };
}
// What gets said on the way, as the ride gets to each: a few of these, by what you have done. [ok(s), words]
const SAID = [
  [s => has(s, 'gnome'), 'Don’t look round. He’s on my rack. He wanted to come.'],
  [s => has(s, 'rope'), 'Was that six? It’s not six. She rings it when she’s happy now.'],
  [s => has(s, 'bay'), 'The bridge went up this morning and I was late for work. I waved the whole time.'],
  [s => has(s, 'trestle'), 'I took the train over the trestle yesterday. Twice. I wasn’t going anywhere.'],
  [s => has(s, 'light'), 'You can see the light from here. You couldn’t see here from anywhere, before.'],
  [s => has(s, 'rack'), 'Those are Resi’s cows. That one’s waving. No, that’s a fly.'],
  [s => !mended(s) && Object.keys(s.sold ?? {}).length > 0, 'I’m still on the one you built. I’ve changed nothing. I’ve changed the tape.'],
  [s => !mended(s) && (s.alleycat?.won ?? 0) > 0, 'It isn’t a race. Somebody’s told Mo. Mo’s told everybody else, in case they were trying.'],
  [s => !mended(s), 'Hal’s shut the shop. There’s a sign on the door. It says GONE, and then, smaller, FOR A BIT.'],
  [() => true, 'Is this the way we always go? We’ve never been this way. It’s a good one, though.'],
  [() => true, 'If anybody asks what we’re doing, we’re doing this.'],
  [() => true, 'I had something to do today. I’ve been trying to remember it for a mile. I’ve stopped.'],
];
export function saidOnTheWay(s, n = 4) {
  const own = SAID.filter(([ok]) => ok(s)), k = s.bestDay?.rides ?? 0, turn = own.map((_, i) => own[(i + k * 3) % own.length]);
  return turn.slice(0, n).map(q => q[1]);
}
export const stopWords = s => { const g = guests(s); return `There’s a cloth down, and coffee${g.length ? `, and ${g.map(q => q.name).join(', ').replace(/, ([^,]*)$/, ' and $1')} already on it` : ''}. Somebody’s put the cups out. ${s.wren ? 'There’s one over. It’s got a ring of tea in it, still warm.' : 'There’s one over. Nobody puts it back.'}`; };
// Home again: pays, notes how big it was, and gives the photograph.
export function done(s) {
  const first = !s.bestDay?.n, fresh = due(s), n = size(s), people = RIDE.riders + guests(s).length + 1;
  s.bestDay = { n: Math.max(n, s.bestDay?.n ?? 0), rides: (s.bestDay?.rides ?? 0) + 1 };
  return { pay: quest(first ? 25 : fresh ? 15 : 5), fresh, head: first ? 'The Best Day Ever, this year’s' : 'The Best Day Ever, again',
    text: n > Object.keys(FROM).length ? 'Nobody goes home. They go once more round the square, and then once more, from every island there is a train to, not going home. It’s been the best one. It’s always been the best one. That’s how it works.'
      : 'They go off up the street in ones and twos, and you can hear them as far as the corner. “Same again?” somebody says. “When?” says somebody else. Everybody looks at the clock, and nobody says.',
    photo: { name: `A photograph: ${people} people, one cup over`, note: 'Everybody’s looking at something different. There’s a gap in the middle row. Nobody arranged it. They all just left one.' } };
}
