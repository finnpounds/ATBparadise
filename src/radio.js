// Homespoke's tiny radio (Finn, 2026-12-24: "I love the outdoor movie and the tiny radio. Those are so good."): one person runs a station out
// of the library attic. Songs (radiomusic.js), and now and then, between two of them, a few quiet words about what you really did today. No drawing
// and no sound here, so check.mjs can listen to a whole day of it: radioset.js draws the radios and plays them.
//
// Who it is stays nobody: a voice with no name, a lit attic window, never met. They never say whose ride it was ("somebody"), never where they
// are, and never speak of the other world: no cast, no corner, nothing from real life (Finn's story; check.mjs reads every line for it).
//
// The programme moves only while it can be heard, so nothing is missed by being out of earshot. What you did waits its turn and is said once.
import { SONGS, secondsOf } from './radiomusic.js';
import { today } from './awards.js';

export const NAME = 'The radio';
export const PLACES = { off: 'Off', places: 'Radios about town', bike: 'And the one on your bike' };
const GAP = 100;                // seconds of music at least between two talks
const QUIET = 3;                // songs with nothing to report before they say something anyway
const HEARS = 24;               // metres a radio carries
// How loud a radio standing d metres off is, 0 to 1: full beside it, gone at HEARS.
export const near = d => d >= HEARS ? 0 : (1 - d / HEARS) ** 2 / (1 + (d / 6) ** 2);

const ONES = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'], TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
export const spell = n => { n = Math.round(n); return n < 0 || n > 99 ? 'a great many' : n < 20 ? ONES[n] : TENS[Math.floor(n / 10)] + (n % 10 ? `-${ONES[n % 10]}` : ''); };
const big = s => s[0].toUpperCase() + s.slice(1);

// ---- What they say ----
// For each thing you can do: the first time today, then again today. {n} is how many so far today, in words, and only in lines that need two or
// more. Each list is gone through in order, over days, before a line comes round again.
export const NEWS = {
  // Out of the day's sheet (awards.js did).
  sprint: [['Somebody rode from the green gate to the red gate as if there were something at the red gate. There is not. We checked.', 'A sprint was run today. The gates have no comment.'], ['The sprint again. {n} times now. The red gate is still just a gate.']],
  tricks: [['A bicycle was seen on one wheel today. It was put back.', 'Somebody has been doing things on a bicycle that the bicycle did not expect.'], ['{n} tricks, at last count. We have stopped looking up each time. That is not true. We look up.']],
  discgolf: [['Somebody threw a disc at a basket in the woods, and the chains rang. It carries, that sound.', 'A hole of disc golf was finished. The trees gave back the disc. They do not always.'], ['{n} holes of disc golf now. The trees are being very patient.']],
  minigolf: [['Somebody got a small ball into a small hole. Well done. It is harder than it looks.'], ['{n} holes of mini golf. The windmill has asked for a day off.']],
  shooting: [['Somebody knocked a can off a fence. The can was empty. So, in a way, was the fence.'], ['{n} cans down. Somebody will pick them up. We mean that as a hint.']],
  biathlon: [['Somebody went round the red flag and came back and shot at cans, out of breath, on purpose.'], ['Round the red flag again. That makes {n}. The flag is flattered.']],
  kendama: [['We heard a wooden click, then a longer quiet, then a click. Somebody is learning something.', 'Somebody caught a ball on a piece of wood today. You had to be there. We were not. We just heard it.'], ['Still clicking. {n} catches. We have started to keep time with it up here.']],
  fishing: [['Somebody caught a fish. There was a short conversation, and they parted on good terms.', 'A fish was landed today. The fish would like it known that it was a big one.'], ['{n} fish today. The rest have been told.']],
  dominoes: [['There was a game of dominoes. We could hear it from here. You always can.'], ['{n} games of dominoes. Somebody at that table is counting tiles, and we all know who, and nobody says it.']],
  hangout: [['Two people stood by their bikes and talked about nothing for a while. It is our top story.', 'Somebody stopped to say hello. That is the news. That is really all we ever hope for.'], ['More standing about and talking. {n} times today. The town is in good shape.']],
  coffee: [['Somebody had a coffee, and then looked at the hills, and then finished the coffee.', 'A coffee was had. It went well.'], ['{n} coffees. If you are the one having them, you may be able to hear this before we say it.']],
  birds: [['Somebody stood very still today and gave a bird its right name.', 'A bird was named today. It carried on as if nothing had happened, which is how you know they got it right.'], ['{n} birds named. The birds have met about it.']],
  photo: [['Somebody stopped, took a picture, and stood there a bit longer than the picture needed.', 'A photograph was taken. The hill held still for it.'], ['{n} photographs today. Somebody is going to have a nice evening going through those.']],
  find: [['Somebody found a bicycle part in the woods. If it was yours, you should have been nicer to it.', 'Something shiny was found out by the trails. It has gone to a good home, on a bad shelf.'], ['{n} things found today. The woods are nearly tidy.']],
  errand: [['Something got to where it was going today because somebody took it there. Thank you, whoever you were.', 'A favor was done. We were asked not to make a fuss, so this is us not making one.'], ['{n} favors in one day. Careful. People will start to wave.']],
  cat: [['Somebody said hello to a cat. The cat is thinking it over.', 'The cat was greeted today. The cat has been greeted before. Still, it is nice to be asked.'], ['Hello to a cat again. {n} times. The cat has now said hello to somebody, by looking slightly to one side.']],
  boat: [['There was a small boat out on the water today with one person in it, going nowhere, quite well.'], ['The small boat was out again. We like to look up and see it there.']],
  lift: [['Somebody rode the lift up with their feet hanging. You can hear people stop talking about halfway.'], ['Up on the lift again, {n} times now. The hill has the same number of ways down as it had before.']],
  glide: [['Somebody stepped off the top of a hill and did not come down for some time. They seem fine.', 'If you saw a large quiet bird today with shoes on, that was a person.'], ['{n} flights today. The hawks have moved over a little to make room.']],
  trailwork: [['Somebody fixed a piece of trail today. You will ride over it and not notice. That is how you will know.'], ['{n} pieces of trail put right. Somebody has dirt on their knees and should be bought a drink.']],
  camp: [['There is one small light out in the trees tonight, and somebody asleep beside it, or nearly.'], ['Another camp. The trees say it is no trouble.']],
  // Seen going by.
  water: [['Somebody rode into the water. On purpose, we think. It was very confident.', 'A bicycle went into the water today, with a person on it. Both are drying.'], ['Into the water again. {n} times now. At some point it is swimming.', 'Somebody is wet again. We have stopped asking.']],
  crash: [['Somebody fell off, lay there, had a look at the sky, and got up. It is a good sky for it.', 'Somebody got off their bicycle today a little before it stopped. They seem fine.'], ['Off again. {n} times. The ground says hello.']],
  air: [['Somebody and their bicycle were not touching anything for a moment today. We felt it from here.', 'There was a jump. There was a landing. In between, it went very quiet.'], ['Up in the air again. We have moved a chair to the window.']],
  fast: [['Something went down the hill at about {mph} miles an hour. It was smiling, so probably a person.', '{mph} miles an hour, near enough, on a bicycle. A hat has been found.'], ['Fast again. {mph}, we make it. The hat has been put with the other hat.']],
  top: [['Somebody is up at the top hut. If you look now, you will not see them. But they can see you.', 'Somebody got all the way to the top today. There is nothing up there but the view, and they went anyway.'], ['Up at the top again. Some people like to check that it is still there.']],
  late: [['It is after midnight, and there is one bicycle still out. We will leave the light on.', 'There is somebody still riding. Us too, in a way.'], ['Still out. Good. Somebody should see this part of the night.']],
  bench: [['Somebody sat on a bench today for quite a long time and got a great deal done.', 'Somebody sat and looked at the view until the view had finished.'], ['Sitting again. {n} times. You could set a clock by it, a slow one.']],
  push: [['Somebody walked their bicycle up a hill. The two of them seemed to be getting on.'], ['Walking the bicycle again. It likes to be asked.']],
  wet: [['Somebody rode straight through the rain today as if it were for somebody else.', 'It rained, and somebody stayed out in it. We could hear the tires.'], ['Out in the rain again. There is soup at the co-op. There is always soup at the co-op.']],
  far: [['By our count somebody has ridden about {mi} miles today, and ended up more or less where they started.'], ['{mi} miles now. We are tired just writing it down.']],
};
// Something put right for everybody (daybook.js mended): the thing itself is said.
const MENDED = ['{what} works again. We do not know who. We have a fair idea.', 'Somebody mended {what} today. Try it. Go on, it is right there.', '{what} is back. We had got used to it broken, and we are glad to be wrong.'];
// Nothing to report. `when` must be true of the world as it is.
export const FILLERS = [
  { say: 'Nothing happened for a while there. It was lovely.' },
  { say: 'If you are listening to this on a bicycle, look up. That is all. That is the message.' },
  { say: 'Somebody left a window open on Second Street, and you can smell the bread. We are not going to say whose window. Leave it open.' },
  { say: 'We had a letter this week asking who is listening. We do not know. Hello.' },
  { say: 'The lost and found has one sock, one bell, and a very good pear. Please hurry about the pear.' },
  { say: 'A reminder that the top step of the library is the warm one.' },
  { say: 'We were going to read the news now, but it went past the window, and it looked happy, so we left it alone.' },
  { say: 'This next one is for whoever it was that whistled the last one, going by. You were nearly right.' },
  { when: w => w.rain, say: 'It is raining. We have opened the window up here a little, so you can have it twice.' },
  { when: w => w.rain, say: 'Rain, for now. No one has told the ducks to come in.' },
  { when: w => w.snow, say: 'It is snowing. We will talk more quietly.' },
  { when: w => w.hour >= 5 && w.hour < 7.5, say: 'Good morning. Hardly anybody is up. You may have the whole road.' },
  { when: w => w.hour >= 11.5 && w.hour < 13.5, say: 'It is about noon. If you have a sandwich, this would be the time.' },
  { when: w => w.hour >= 17 && w.hour < 19.5, say: 'It is that time of day when everything looks like it was a good idea.' },
  { when: w => w.hour >= 21 && w.hour < 24, say: 'It is getting late. If your light is on, we can probably see it.' },
  { when: w => w.hour >= 0 && w.hour < 4, say: 'It is the small part of the night. Nobody has to say anything. We will just play these.' },
  { when: w => w.summer && !w.rain && w.hour >= 9 && w.hour < 17, say: 'It is a warm one. The lake is where it was.' },
];
const FILM = ['There is a picture tonight, on the wall behind the Rialto, once it is dark. Bring a chair. If you have no chair, there is a chair.', 'They are showing a film out behind the Rialto tonight. Nobody has seen it. It was only made today.', 'Film tonight, on the bricks behind the Rialto. We can see a corner of it from here if we lean out. We do lean out.'].map(s => s.replace('a corner of it', 'some of it'));
const OPEN = ['That was {song}.', '{song}, that was.', 'You heard {song}.'], NEXT = ['Here is {song}.', 'This is {song}.', 'Now, {song}.', '{song}, next.'];
export const everyLine = () => [...Object.values(NEWS).flat(2), ...MENDED, ...FILLERS.map(f => f.say), ...FILM, ...OPEN, ...NEXT];

// ---- The station ----
// state.radio, the rider's own: which line of each list comes next, and whether the small one is on the bars.
//   see(w, dt)    every frame, heard or not: what you are at. w: { hour, rain, snow, summer, film, riding, foot, speed, up, water, down, top, sat, push, miles }
//   step(dt, on)  every frame it can be heard (on true): null, { song, at } to play from `at` seconds, { chime }, { say, secs } or { quiet }
export function createStation(state, { roll = Math.random } = {}) {
  const mine = state.radio ??= {}, next = mine.next ??= {};
  const line = (key, list) => { const i = next[key] ?? 0; next[key] = (i + 1) % list.length; return list[i % list.length]; };
  let day = null, was = {}, count = {}, waiting = [], mended = 0, sat = 0, pushed = 0, wet = 0, inWater = false, wasDown = false, wasTop = false, wasUp = 0, quick = 0, milesSaid = 0;
  let at = Math.floor(roll() * SONGS.length), left = 0, songsSince = 0, since = GAP, silent = 1e9, queue = [], hold = 0, on = false, filmSaid = null;
  // Something happened: it waits, and the latest of its kind is the one told.
  const news = (k, more = {}) => { count[k] = more.n ?? (count[k] ?? 0) + 1; const old = waiting.find(q => q.k === k); if (old) Object.assign(old, more, { age: 0 }); else waiting.push({ k, age: 0, ...more }); if (waiting.length > 12) waiting.shift(); };
  const told = {};                                        // how often each was told today
  function see(w, dt) {
    const sheet = today(state), page = state.page ?? {};
    if (day !== sheet.k) {                                 // a new day, or the first look: what is done by now is known, not news
      const fresh = day !== null; day = sheet.k; was = fresh ? {} : { ...sheet.did }; mended = fresh ? 0 : page.mended?.length ?? 0; count = {}; waiting = fresh ? [] : waiting; for (const k in told) delete told[k]; milesSaid = fresh ? 0 : w.miles ?? 0; filmSaid = null;
    }
    for (const k in sheet.did) if ((sheet.did[k] | 0) > (was[k] | 0)) { was[k] = sheet.did[k]; if (NEWS[k]) news(k, { n: Math.floor(sheet.did[k]) }); }
    if ((page.mended?.length ?? 0) > mended) { news('mended', { what: page.mended[page.mended.length - 1] }); mended = page.mended.length; } else mended = page.mended?.length ?? 0;
    if (w.water && !inWater) news('water'); inWater = !!w.water;
    if (w.down && !wasDown) news('crash'); wasDown = !!w.down;
    if (w.riding && wasUp > 1.1 && !w.up) news('air'); wasUp = w.riding ? w.up ?? 0 : 0;
    const mph = (w.speed ?? 0) * 2.237; quick = w.riding && mph > Math.max(quick, 32) ? mph : quick;
    if (quick && mph < quick - 8) { news('fast', { mph: spell(Math.round(quick)) }); quick = 0; }
    if (w.top && !wasTop) news('top'); wasTop = w.top ?? wasTop;   // w.top null: near it, neither there nor gone
    if (w.riding && w.hour >= 0.2 && w.hour < 4 && !count.late && (w.speed ?? 0) > 2) news('late');
    sat = w.sat ? sat + dt : 0; if (sat > 45 && sat - dt <= 45) news('bench');
    pushed = w.push ? pushed + dt : Math.max(0, pushed - dt); if (pushed > 25) { news('push'); pushed = -60; }
    wet = w.rain && w.riding && (w.speed ?? 0) > 2 ? wet + dt : wet; if (wet > 60) { news('wet'); wet = -600; }
    if ((w.miles ?? 0) >= milesSaid + 10) { milesSaid = Math.floor(w.miles / 10) * 10; news('far', { mi: spell(milesSaid) }); }
    for (const q of waiting) q.age += dt;
    now = w;
  }
  let now = {};
  const fill = (s, q) => big(s.replace('{n} times', count[q.k] === 2 ? 'twice' : '{n} times').replace('{n}', spell(count[q.k] ?? 1)).replace('{mph}', q.mph).replace('{mi}', q.mi).replace('{what}', q.what));
  function wordsFor(q) {
    if (q.k === 'mended') return fill(line('mended', MENDED), q);
    const [first, again] = NEWS[q.k], list = told[q.k] && (count[q.k] ?? 1) > 1 ? again : first;
    told[q.k] = (told[q.k] ?? 0) + 1;
    const s = line(q.k + (list === again ? '+' : ''), list);
    return fill(s, q).replace(/(^|[.!?] )([a-z])/g, (m, a, b) => a + b.toUpperCase());
  }
  // One thing, or two when two are waiting; the newest first, and what was told already today last.
  function talk() {
    const out = []; waiting.sort((a, b) => (told[a.k] ?? 0) - (told[b.k] ?? 0) || a.age - b.age);
    for (const q of waiting.splice(0, 2)) if ((told[q.k] ?? 0) < 3) out.push(wordsFor(q));
    if (now.film && filmSaid !== day && out.length < 2) { filmSaid = day; out.push(line('film', FILM)); }
    if (!out.length && songsSince >= QUIET) { const fits = FILLERS.filter(f => !f.when || f.when(now)), special = fits.filter(f => f.when), list = special.length && (next.filler ?? 0) % 2 ? special : fits; const k = (next.filler ?? 0) % list.length; next.filler = (next.filler ?? 0) + 1; out.push(list[k].say); }
    return out;
  }
  const readFor = s => Math.max(4, 1.6 + s.length * 0.062);
  const song = () => SONGS[at % SONGS.length];
  const starts = from => { left = secondsOf(song()) - from; on = true; return { song: song().id, at: from }; };
  function step(dt, heard, busy = false) {
    if (!heard) { silent += dt; if (silent > 1.5 && on) { on = false; queue = []; hold = 0; return { quiet: true }; } return null; }
    const tunedIn = silent > 20; silent = 0; since += dt;
    if (hold > 0 && (hold -= dt) > 0) return null;
    if (queue.length) {
      if (busy && queue[0].say) { hold = 0.5; return null; }   // somebody else is speaking: they wait
      const q = queue.shift(); hold = q.secs; return q.song ? starts(0) : q;
    }
    if (!on) {                                            // just come within earshot: a song half over, and near its end if there is something to tell
      if (tunedIn) at++;
      const len = secondsOf(song()), news = waiting.length && since >= GAP * 0.5;
      return starts(news ? len - 14 - 6 * roll() : len * (0.1 + 0.35 * roll()));
    }
    if ((left -= dt) > 0) return null;
    songsSince++;
    const said = since >= GAP || waiting.length ? talk() : [], was = song(); at++;
    if (said.length) { songsSince = 0; since = 0; queue.push({ chime: true, secs: 1.9 }); if (roll() < 0.5) said[0] = `${line('open', OPEN).replace('{song}', was.name)} ${said[0]}`; said[said.length - 1] += ` ${line('next', NEXT).replace('{song}', song().name)}`; for (const s of said) queue.push({ say: s, secs: readFor(s) + 0.6 }); }
    queue.push({ song: true, secs: 0 }); hold = 1.6;
    return { quiet: true };
  }
  return { see, step, waiting: () => waiting.map(q => q.k), song, tell: news };
}
