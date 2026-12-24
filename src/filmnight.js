// The outdoor movie (Finn, 2026-12-24: "I love the outdoor movie"): on clear summer nights there is a picture on the wall behind the Rialto, and the
// picture is your own day. This is when there is one, and what is in it: no drawing here (filmpaper.js draws the film, filmlot.js the lot and the
// people), so check.mjs can ask for a film of any day there could be.
import { today, ACT } from './awards.js';

// ---- When ----
// The year counts months from the first of March (seasons.js): June, July and August. Chairs come out while there is still some light.
export const CHAIRS = 20, DARK = 20.75, LAST = 23.25, HOME = 24.5;
export const summer = year => year >= 3 && year < 6;
const FINE = new Set(['clear', 'fair', 'high']);
// How the evening stands: null (none tonight), 'soon' (people coming with chairs), 'on' (dark enough to begin), 'late' (too late to begin another).
export function evening({ year, hour, sky, raining, snowing = false }) {
  if (!summer(year) || raining || snowing || !FINE.has(sky ?? 'fair')) return null;
  return hour >= CHAIRS && hour < DARK ? 'soon' : hour >= DARK && hour < LAST ? 'on' : hour >= LAST && hour < HOME || hour < HOME - 24 ? 'late' : null;
}

// ---- What is in it ----
// The things you can do, best first for a picture, each with the scene that shows it (filmpaper.js SCENES) and the card before it. A card may be
// used by more than one kind of day, so it says nothing that may not be so.
export const DEEDS = {
  glide: ['glider', ['And then the ground\nwas somewhere else.', 'A hill was used\nas a diving board.']],
  boat: ['boat', ['It was decided\nto go by water.', 'A small boat.\nNo particular plan.']],
  fishing: ['fish', ['A fish was met.', 'Below, somebody\nwas thinking it over.']],
  camp: ['camp', ['Home was brought along,\nrolled up.']],
  cat: ['cat', ['An important meeting.', 'The cat had time.']],
  hangout: ['friends', ['Two bicycles stopped.\nNothing was discussed at length.', 'Company.']],
  birds: ['bird', ['Hold still.', 'Somebody small\nhad something to say.']],
  discgolf: ['disc', ['The trees had been\npracticing.', 'Chains.']],
  lift: ['lift', ['Up, sitting down.']],
  coffee: ['coffee', ['Meanwhile, coffee.', 'A pause,\nwith steam.']],
  trailwork: ['shovel', ['The trail asked for a little help.']],
  errand: ['parcel', ['There was a parcel.\nIt had somewhere to be.', 'A favor.']],
  find: ['find', ['Something shiny\nin the leaves.']],
  kendama: ['kendama', ['A ball. A cup.\nA long discussion.']],
  dominoes: ['domino', ['A game was played.\nIt was very serious.']],
  minigolf: ['putt', ['A small ball\nhad an appointment.']],
  shooting: ['can', ['A can stood on a fence.', 'The can never saw it coming.']],
  biathlon: ['can', ['Out of breath,\non purpose.']],
  tricks: ['wheelie', ['One wheel was enough.', 'The front wheel\nwent to look at the view.']],
  sprint: ['sprint', ['Suddenly, there was a hurry.', 'Nobody was chasing.\nStill.']],
};
const TITLES = ['Today', 'A Day', 'The Day We Had', 'Out and Back', 'Somebody Went for a Ride', 'It May Have Been a Tuesday', 'Nowhere to Be'];
const BEFORE = ['Somebody stopped here.', 'It looked like this.', 'And this.', 'You had to be there.\nSomebody was.', 'The hill held still.', 'Nobody moved for a moment.'];
const LAST_CARD = ['Then it was evening.', 'And then, home.', 'The light went.\nNobody minded.'];
export const END = ['The End', 'The End\n(of today)', 'The End,\nfor now'];
// For somebody who did nothing at all today, which is also a day: whole short pictures of their own.
export const SHORTS = [
  { title: 'The Cat Who Went to the Lake', scenes: [['card', 'One evening, a cat\nwent to look at the lake.', 4.5], ['catwalk', null, 9], ['card', 'It was all still there.', 4], ['catlake', null, 11], ['card', 'A fish asked\nwhat it wanted.', 4.5], ['catfish', null, 9], ['card', 'Nothing, said the cat.\nI was just checking.', 5.5], ['cathome', null, 10]] },
  { title: 'The Bicycle That Waited', scenes: [['card', 'There was a bicycle\nleaning on a tree.', 4.5], ['waitday', null, 9], ['card', 'It rained.', 3], ['waitrain', null, 8], ['card', 'It snowed.', 3], ['waitsnow', null, 8], ['card', 'A bird moved in,\nand moved out.', 4.5], ['waitbird', null, 8], ['card', 'And one morning', 3], ['waitgo', null, 9]] },
];
export const LENGTH = 82;                 // seconds: as long as the piano (radiomusic.js FILM), and everything is fitted to it

const pick = (list, n) => list[((n % list.length) + list.length) % list.length];
const spread = (list, n) => list.length <= n ? list : Array.from({ length: n }, (_, i) => list[Math.round(i * (list.length - 1) / (n - 1))]);
// The film of a day as [{ kind, secs, text?, photo?, caption?, legs?, from }]. kind is 'title', 'card', 'photo', 'route', 'end' or one of filmpaper.js's
// scenes. photos: the ids that could really be read from the album (one deleted since is no picture); map: whose line is drawn.
// reel: 0 the day; from 1 the short pictures, which follow it while the evening lasts.
export function script(state, { map, photos = null, words = {}, reel = 0 } = {}) {
  const sheet = today(state), page = state.page ?? {}, k = sheet.k ?? 1, out = [];
  const add = (kind, secs, more) => out.push({ kind, secs, ...more });
  const shots = (page.photos ?? []).filter(p => !photos || photos.includes(p[0]));
  const did = Object.keys(DEEDS).filter(id => ACT[id] && (sheet.did?.[id] ?? 0) >= (id === 'boat' ? 60 : 1));
  const legs = page.legs?.[map] ?? [], ridden = legs.reduce((a, p) => a + p.length / 2, 0) > 12;
  if (reel || !shots.length && !did.length && !ridden) {
    const s = pick(SHORTS, k + reel); add('title', 6, { text: s.title });
    for (const [kind, text, secs] of s.scenes) add(kind, secs, text ? { text } : {});
    add('end', 6, { text: 'The End' });
  } else {
    add('title', 5.5, { text: pick(TITLES, k), small: words.date ?? '' });
    if (ridden) add('route', 9, { legs }); else add('ride', 7);
    // Photos and things done, turn about: no more than five or so, so each has time to be looked at.
    const pics = spread(shots, did.length >= 2 ? 4 : 5), acts = did.filter(id => id !== 'photo').slice(0, Math.max(1, 6 - pics.length)), n = Math.max(pics.length, acts.length);
    for (let i = 0; i < n; i++) {
      if (acts[i]) { const [scene, cards] = DEEDS[acts[i]]; add('card', 3.6, { text: pick(cards, k + i) }); add(scene, 6.5); }
      if (pics[i]) { if (i % 2 === 0) add('card', 3, { text: pick(BEFORE, k + i) }); add('photo', 6.5, { photo: pics[i][0], caption: pics[i][1] }); }
    }
    if (n < 3) { add('card', 3, { text: page.rain ? 'It rained.\nThis was allowed.' : 'The road went on for a bit.' }); add(page.rain ? 'rain' : 'hills', 8); }
    if (n < 2) { add('card', 3, { text: 'A cloud went by.' }); add('cloud', 8); }
    add('card', 3.2, { text: pick(LAST_CARD, k) }); add('home', 9); add('end', 6, { text: pick(END, k) });
  }
  const all = out.reduce((a, s) => a + s.secs, 0), f = LENGTH / all; let at = 0;
  for (const s of out) { s.secs *= f; s.from = at; at += s.secs; }
  return out;
}
export const at = (film, t) => film.findLast(s => s.from <= t) ?? film[0];
