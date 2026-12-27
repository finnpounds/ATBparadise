// Runs the things the riders do together (weekend.js has the rules, weekendMesh.js the looks): the weekend's crew dig, bike show and
// swap meet, the alleycat against other riders, and following a local down their favourite trail. main.js makes one, calls frame()
// while you ride or walk, and asks it for its missions, map marks, prompts and cards.
import * as world from './world.js';
import * as W from './weekend.js';
import { HUBS, MEET } from './hangouts.js';
import { PARTS, PRESETS, SLOTS, resolve, title, why } from './catalogue.js';
import { hang as hangPhoto, bikeName } from './garage.js';
import { bond, having, profile, levelName } from './sesh.js';
import { ways } from './riders.js';
import { createWeekendLooks } from './weekendMesh.js';
import { JOBS } from './trailwork.js';
import { MAP_ID } from './maps.js';
import * as US from './units.js';

const clock = t => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
const nth = n => `${n}${['th', 'st', 'nd', 'rd'][n % 100 > 10 && n % 100 < 14 ? 0 : n % 10] ?? 'th'}`;
const names = list => list.join(', ').replace(/, ([^,]*)$/, ' and $1');
const partOf = o => PARTS[o.slot].find(p => p.id === o.id);
const cap = s => s[0].toUpperCase() + s.slice(1);

// d: { scene, state, bike, riders, hangouts, activities, sound, toast, speak, earn, found, take, carryHome, save, track(mission id or null),
//   learning() (the first-ride lessons are on), park(x, z, heading), hangWith(rider),
//   theirBike(rider) (the row that shows you their bike), busy() (a sprint or a race is on) }
export function createMeetups(d) {
  const { state, bike, riders, hangouts, activities } = d, looks = createWeekendLooks({ scene: d.scene, world });
  const you = () => activities.standing() ?? bike;
  const free = (far = 60) => riders.riders.filter(r => !r.at && !r.broken && !r.group && !r.race && !r.quest && Math.hypot(r.x - bike.x, r.z - bike.z) > far);
  const letGo = r => { r.quest = false; r.sesh = null; if (r.at && !r.at.hub && !r.at.leaving) riders.leave(r, null); };
  const later = [];                              // [{ t, go }]: things said a few seconds on
  const after = (t, go) => later.push({ t, go });

  // ---- The weekend ----
  let lookIn = 0, on = null;                                 // what is on now: weekend.js onNow, with { spot, crew, stands, dug } for a dig
  const island = MAP_ID === 'tutorial';
  const possible = e => !island && (e.id === 'dig' ? !!W.digSpot(state, e.n) : !!world.BAR);
  function begin(e, again) {                     // again: the page was loaded in the middle of it, so nobody announces it
    on = { ...e };
    const say = again ? () => {} : d.speak;
    if (e.id === 'dig') {
      on.spot = W.digSpot(state, e.n); on.stands = W.crewStands(on.spot.at);
      const far = r => Math.hypot(r.x - on.spot.at[0], r.z - on.spot.at[1]);
      on.crew = free().filter(r => r.crowd).sort((a, b) => far(a) - far(b)).slice(0, on.stands.length);
      if (on.crew.length < 2) { on = null; return false; }
      on.stands = on.stands.slice(0, on.crew.length);
      on.crew.forEach((r, i) => {
        const [x, z, a] = on.stands[i];
        riders.settle(r, { bike: [x - Math.sin(a) * 2.2, z - Math.cos(a) * 2.2], heading: a + Math.PI / 2, stand: [x, z], facing: a, lie: i % 2 === 1 });
        r.quest = true;
      });
      say(on.crew[0].name, 'Friday: crew dig', `“A few of us are out to ${JOBS[on.spot.kind].verb}${on.spot.trail ? ` on ${on.spot.trail}` : ''}. Tools are there, beers after.” It's on the map.`, 9);
    } else {
      MEET.on = e.id;
      if (e.id === 'swap') { W.meet(state, e.n); say('Sunday', 'Swap meet', `The blankets are out in the yard at ${world.BAR.name}: part for part, no caps. Bring your spares and duplicates.`, 9); }
      else say('Saturday', 'Bike show', `At ${world.BAR.name}. This week's theme: ${W.theme(e.n).name.toLowerCase()}. Ride yours over and enter it.`, 9);
    }
    return true;
  }
  function end() {
    if (on?.crew) on.crew.forEach(letGo);
    if (MEET.on) MEET.on = null;
    on = null;
  }
  const at = () => on.id === 'dig' ? { x: on.spot.at[0], z: on.spot.at[1] } : { x: world.BAR.yard[0], z: world.BAR.yard[1] };
  const folk = () => hangouts.members(HUBS.find(h => h.id === on.id));
  const seller = k => folk().find(r => r.at.standI === k);
  const looksOn = () => !on ? null
    : on.id === 'dig' ? { ...on, digging: !on.dug }
    : on.id === 'swap' ? { ...on, stalls: [...Array(W.SELLERS).keys()].map(k => { const r = seller(k); return r ? [HUBS.find(h => h.id === 'swap').stands[k], W.stallOf(state, on.n, r, !k)] : null; }) }
    : { ...on, theme: W.theme(on.n).name, cards: folk().filter(r => r.at.standI < 5).map(r => [...r.at.bike, r.at.heading, `${r.name}'s ${resolve(PRESETS[r.rig]).frame.name}`]) };

  // ---- The swap meet's cards: the blankets, one blanket, the swaps for one part. ----
  const shape = c => `${Math.round(c * 100)}%`;
  const wantLine = r => `after ${names(W.wants(on.n, r.i).map(s => SLOTS[s].toLowerCase()))}`;
  const lines = left => left.length ? left.map(o => title(partOf(o)).replace(/,.*$/, '')).join(' · ') : 'All swapped';
  function swapMenu() {
    const w = you(), sellers = folk().filter(r => r.at.standI < W.SELLERS), dist = r => Math.hypot(r.at.stand[0] - w.x, r.at.stand[1] - w.z);
    if (!sellers.length) return d.toast('They\'re still laying the blankets out.', 3);
    if (state.free) return d.toast('Free build is on: every part is yours already, so there is nothing to swap. Turn it off in Settings.', 5);
    const book = W.meet(state, on.n), near = [...sellers].sort((a, b) => dist(a) - dist(b));
    const opts = near.map(r => ({ label: `${r.name}'s blanket`, note: `${lines(W.stallOf(state, on.n, r, !r.at.standI))} · ${wantLine(r)}`, go: () => blanket(r) }));
    if (book.free) opts.push({ label: `The free box: ${W.named(book.free)}`, note: `${SLOTS[book.free.slot]} · ${shape(book.free.c)} · one thing each`, go() { const o = book.free; book.free = null; get(o, 'the free box at the swap meet', 'Free'); } });
    opts.push({ label: 'Hang out', note: `With ${near[0].name} · ${levelName(state, near[0].id)}`, go: () => d.hangWith(near[0]) });
    activities.menu('Swap meet: part for part', opts, { back: 'Done' });
  }
  function get(o, how, tag) {
    d.take(o.slot, o.id, o.c, true, how);
    d.carryHome(state, o.slot, o.id);
    d.found(W.named(o), `${tag} · ${SLOTS[o.slot]} · ${shape(o.c)} · press I to fit it`);
    d.sound.pickup(); d.save();
  }
  function blanket(r) {
    const left = W.stallOf(state, on.n, r, !r.at?.standI);
    if (!left.length) return d.toast(`${r.name}: “That's me cleaned out. Thanks!”`, 3);
    activities.menu(`${r.name}'s blanket · ${wantLine(r)}`, left.map(o => {
      const no = why(o.slot, partOf(o), state.build), have = o.id in state.owned[o.slot], n = W.deals(state, on.n, r, o).length;
      return { label: W.named(o), note: `${SLOTS[o.slot]} · ${shape(o.c)}${have ? ' · you have one' : ''}${o.slot === 'frame' ? '' : no ? " · won't go on this bike" : ' · goes on this bike'} · ${n ? `${n} swap${n > 1 ? 's' : ''} they'd take` : 'nothing you have comes near'}`, go: () => swaps(r, o) };
    }), { up: swapMenu, back: 'The other blankets' });
  }
  function swaps(r, o) {
    const list = W.deals(state, on.n, r, o), w = W.wants(on.n, r.i);
    if (!list.length) { d.toast(`${r.name}: “I'd want more than that for it. ${cap(names(w.map(s => SLOTS[s].toLowerCase())))} would do nicely.”`, 5); return blanket(r); }
    activities.menu(`For ${r.name}'s ${W.named(o)}`, list.map(({ give }) => ({ label: `Your ${names(give.map(W.named))}`,
      note: give.map(g => `${g.dupe ? 'a duplicate' : 'your only one'}, ${shape(g.c)}${w.includes(g.slot) ? `, what ${r.name}'s after` : ''}`).join(' · '), go() {
        if (!W.handOver(state, on.n, r, o, give)) return d.toast('That one has gone.', 3);
        get(o, `swapped for with ${r.name} at the swap meet`, `Swapped with ${r.name} for your ${names(give.map(W.named))}`);
        const up = bond(state, r.id, 1);
        d.toast(`${r.name}: “${['Pleasure doing business.', 'Been after one of those.', 'You drive a hard bargain.', "That's going straight on the bike."][state.swaps % 4]}”${up ? ` You two: ${up.toLowerCase()}.` : ''}`, 4);
      } })), { up: () => blanket(r), back: 'Something else' });
  }

  // ---- The bike show's card, and the judging said one judge at a time. ----
  function showMenu() {
    const th = W.theme(on.n), crowd = folk(), field = crowd.filter(r => r.at.standI < 5), judges = crowd.filter(r => r.at.standI >= 5 && r.at.standI < 8), done = state.show?.n === on.n && state.show;
    if (field.length < 2 || !judges.length) return d.toast('They\'re still lining the bikes up. Give it a minute.', 3);
    const opts = [];
    if (!done) opts.push({ label: `Enter your ${bikeName(state.build)}`, note: `${th.name}: ${th.want}`, go() {
      if (!activities.onFoot()) { const s = HUBS.find(h => h.id === 'show').slot; d.park(...s); }
      const all = W.results(state, on.n, judges.map(j => j.i), field), mine = all.find(o => o.you), place = all.indexOf(mine) + 1, p = resolve(state.build), n = on.n;
      state.show = { n, place, total: mine.total };
      d.toast(`Your ${bikeName(state.build)} goes in the row. The judges walk down the line...`, 4);
      judges.forEach((j, k) => after(3.5 + k * 4.5, () => {
        const m = W.judge(j.i, p, th, W.care(state)), t = W.taste(j.i);
        d.speak(j.name, `${m.mark} out of 10`, `“${m.like ? t.yes : t.no} ${th.fit(p) > 0.75 ? 'And right on the theme.' : th.fit(p) > 0.4 ? 'Halfway to the theme.' : 'Not sure it read the theme, mind.'}”`, 5);
      }));
      after(4 + judges.length * 4.5, () => {
        const pay = W.SHOW_PAY[Math.min(3, place - 1)], win = all[0];
        state.ribbons ??= [0, 0, 0];
        if (place <= 3) state.ribbons[place - 1]++;
        for (const j of judges) bond(state, j.id, 1);
        if (place === 1) { d.sound.cheer?.(); hangPhoto(state, `Best in show: ${th.name}`); }
        d.earn(pay, place === 1 ? `Best in show, ${mine.total} out of ${judges.length * 10}! It's on your garage wall.` : `${nth(place)} at the bike show with ${mine.total} out of ${judges.length * 10}. ${win.r.name}'s ${resolve(PRESETS[win.r.rig]).frame.name} won with ${win.total}.`);
        d.save();
      });
    } });
    else opts.push({ label: `Your bike came ${nth(done.place)}, with ${done.total} points`, note: 'One entry a show. There is another next weekend, with a new theme.', go() {} });
    for (const r of field) { const p = resolve(PRESETS[r.rig]), f = th.fit(p); opts.push({ label: `${r.name}'s ${title(p.frame)}`, note: `${f > 0.75 ? 'Right on the theme' : f > 0.4 ? 'Halfway to the theme' : 'Just here for the day out'} · ${title(p.tyres)} · ${title(p.bars)}`, go: () => d.hangWith(r) }); }
    // The entries up close, parts and all.
    if (field.length) opts.push({ label: 'Look the bikes over', note: 'Every part on each of them', go: () => activities.menu('The bikes at the show', field.map(r => ({ ...d.theirBike(r), label: `${r.name}'s ${title(resolve(PRESETS[r.rig]).frame)}` })), { back: 'Done' }) });
    activities.menu(`Bike show: ${th.name.toLowerCase()}`, opts, { back: 'Done' });
  }

  // ---- The alleycat against riders ----
  let race = null;                               // weekend.js planField's, with { count: seconds to the start, home: [riders in, in order] }
  function startRace() {
    if (race || follow || d.busy()) return d.toast('One thing at a time.', 3);
    const racers = free(40).sort(() => Math.random() - 0.5).slice(0, W.FIELD);
    const plan = racers.length >= 3 && W.planField(racers, ways, W.places(state), Math.random, state.alleycat?.first ?? 0);
    if (!plan) return d.toast('Nobody about to race just now. Try again in a while.', 4);
    if (activities.onFoot() && !activities.bring()) return;
    race = { ...plan, count: 4, home: [] };
    race.field.forEach((f, i) => { f.r.quest = true; riders.race(f.r, f.pts, f.wkg, -0.9 + i * 0.45, -1.8 + i * 0.9); });
    d.track('race');
    d.toast(`Alleycat against ${names(racers.map(r => r.name))}! ${names(race.stops.map(s => s.name))}, any order, then back here. Go on the horn.`, 7);
  }
  const passed = f => { const s = f.r.race ? f.r.race.s : Infinity, c = f.r.race?.cum; return c ? f.marks.slice(0, -1).filter(m => c[m] <= s).length : 3; };
  // Where you are in it: riders home, then more checkpoints, then nearer the next one.
  function placeNow() {
    const left = race.stops.filter((_, i) => !race.got.includes(i)), coop = world.WORKSHOPS[0], to = Math.min(...(left.length ? left : [coop]).map(p => Math.hypot(p.x - bike.x, p.z - bike.z)));
    return 1 + race.field.filter(f => {
      if (!f.r.race) return true;
      const n = passed(f), next = f.pts[f.marks[n]];
      return n > race.got.length || (n === race.got.length && Math.hypot(next[0] - f.r.x, next[1] - f.r.z) < to);
    }).length;
  }
  function raceStep(dt) {
    if (race.count > 0) {
      const was = Math.ceil(race.count);
      race.count -= dt;
      if (race.count <= 0) { d.sound.go(); d.toast('Go!', 2); } else if (Math.ceil(race.count) < was && was <= 4) d.toast(`${was - 1}`, 1);
      return;
    }
    race.field.forEach((f, i) => { if (f.r.race && !f.r.race.going && race.t > i * 0.35) riders.go(f.r); });
    const got = W.raceFrame(race, bike, dt), left = race.stops.length - race.got.length;
    if (typeof got === 'number') { d.sound.pickup(); d.toast(`Checkpoint: ${race.stops[got].name}. You're ${nth(placeNow())}. ${left ? `${left} to go` : 'Back to the co-op!'}`, 4); }
    if (got !== 'home') return;
    const place = 1 + race.home.length, rec = state.alleycat ??= { won: 0, rode: 0, best: null, spare: 0 }, t = clock(race.t);
    rec.rode++; rec.raced = (rec.raced ?? 0) + 1;
    for (const f of race.field) bond(state, f.r.id, 1);
    const rest = race.home.map(r => r.name);
    race = null; d.track(null);                  // the ones still out finish on their own (event)
    if (place === 1) { d.sound.cheer?.(); rec.won++; rec.first = (rec.first ?? 0) + 1; }
    if (W.FIELD_PAY[place - 1]) d.earn(W.FIELD_PAY[place - 1], place === 1 ? `Won the alleycat in ${t}, ahead of the lot of them!` : `${nth(place)} in the alleycat in ${t}, behind ${names(rest)}.`);
    else { d.toast(`${nth(place)} of ${W.FIELD + 1} in the alleycat, in ${t}. ${rest[0]} won it.`, 6); d.save(); }
  }
  function stopRace(say) {
    for (const f of race.field) { if (f.r.race) riders.stopRace(f.r); letGo(f.r); }
    race = null; d.track(null);
    d.toast(say, 3);
  }

  // ---- Following a local down their favourite trail ----
  let follow = null, asked = null;               // { r, t: weekend.js favourite, wait, away }; asked: someone who has said yes, once you're off the card
  const spotOf = r => r.at ? r.at.bike : [r.x, r.z];
  // The option for a card with rider r on it, or null.
  const canFollow = r => !follow && !race && !d.busy() && !riders.group() && !r.broken && !r.race && !r.group && !r.quest;
  const favs = new Map();                        // rider id -> [favourite, x, z]: looking it up searches the paths
  function favourite(r) {
    const [x, z] = spotOf(r), was = favs.get(r.id);
    if (was && Math.hypot(was[1] - x, was[2] - z) < 30) return was[0];
    const t = W.favourite(r, x, z);
    favs.set(r.id, [t, x, z]);
    return t;
  }
  function followOption(r) {
    const t = canFollow(r) && favourite(r);
    return t ? { label: `Follow ${r.name} down ${t.name}`, note: `Their favourite: ${US.far(t.length)} of ${t.surface}${t.drop > 5 ? `, ${US.feet(t.drop)} down` : ''} · ${US.far(t.away)} to ride there first${state.locals?.[r.id] ? ' · ridden' : ''}`, go() { asked = { r, t }; } } : null;
  }
  function setOff({ r, t }) {
    follow = { r, t, wait: 0, away: 0 };         // first, so the hang you were in ends quietly (main.js hangDone)
    if (activities.onFoot() && !activities.bring()) { follow = null; return; }
    riders.startGroup({ pts: t.pts, stop: t.stop, length: t.away + t.length }, [r], 6);
    r.sesh = null;
    d.track('follow');
    after(0.5, () => d.mission(r.name, t.name, `“You want to see ${t.name}? Best thing on this map. Stay on my wheel, it's ${US.said(t.away)} to the top.”`));
  }
  function followStep(dt) {
    const g = riders.group(), r = follow.r, far = Math.hypot(r.x - bike.x, r.z - bike.z);
    if (!g) { follow = null; d.track(null); return; }
    if (g.halt && far < 14 && (follow.wait += dt) > 2.5) {
      riders.groupGo(); g.pace = Math.min(8.5, r.pace * 1.2); follow.riding = true;
      d.toast(`${r.name}: “Follow my line!”`, 3);
    }
    follow.away = far > 350 ? follow.away + dt : 0;
    if (follow.away > 45) { riders.endGroup(); d.toast(`${r.name} rode on. Ask again another time.`, 4); follow = null; d.track(null); }
  }
  function followed() {
    const { r, t } = follow, first = !state.locals?.[r.id];
    (state.locals ??= {})[r.id] = t.name;
    follow = null; d.track(null);
    const up = bond(state, r.id, first ? 3 : 1), [ex, ez] = t.pts[t.pts.length - 1];
    d.earn(first ? W.TRAIL_PAY : 1, `Rode ${t.name} on ${r.name}'s wheel. ${Object.keys(state.locals).length} of ${riders.riders.length} locals' trails here.${up ? ` You two: ${up.toLowerCase()}.` : ''}`);
    const k = first ? world.STASHES.map((s, i) => ({ i, s, far: Math.hypot(s.x - ex, s.z - ez) })).filter(o => !state.found.includes(o.i) && !state.revealed.includes(o.i) && o.far < 350).sort((a, b) => a.far - b.far)[0] : null;
    if (k) {
      state.revealed.push(k.i); (state.tips ??= []).push({ i: k.i, who: r.name });
      after(3, () => d.speak(r.name, `The bottom of ${t.name}`, `“You kept up. So: there's something stashed ${US.said(k.far)} from here. I've put it on your map.”`, 8));
    }
    d.save();
  }

  // ---- Every frame, riding or on foot ----
  function frame(dt, now) {
    W.tick(state, dt);
    for (let i = later.length - 1; i >= 0; i--) if ((later[i].t -= dt) <= 0) later.splice(i, 1)[0].go();
    const e = !d.learning() && W.onNow(state), w = you();
    if (on && (!e || e.n !== on.n || e.id !== on.id) && !(Math.hypot(at().x - w.x, at().z - w.z) < 40 && !e)) end();   // it goes on while you're there
    if (e && !on && (lookIn -= dt) <= 0) {
      lookIn = 3;                                // looking for a crew and a job is not for every frame
      if (possible(e) && !(e.id === 'dig' && state.week.dug === e.n) && begin(e, state.week.said === e.n)) state.week.said = e.n;
    }
    if (asked && (activities.onFoot() || !activities.busy())) { const a = asked; asked = null; if (canFollow(a.r)) setOff(a); }
    if (race) raceStep(dt);
    if (follow) followStep(dt);
    looks.frame(now, looksOn(), w);
  }
  // Riders' events (riders.js step): true if it was ours.
  function event(e) {
    if (follow && e.kind.startsWith('group')) {
      if (e.kind === 'group-stop') d.toast(`${follow.r.name}: “This is it: ${follow.t.name}. Pull up and we'll drop in.”`, 5);
      if (e.kind === 'group-lost') d.toast(`${follow.r.name}: “I'll wait here!”`, 3);
      if (e.kind === 'group-home') followed();
      return true;
    }
    if (e.kind !== 'race-done') return false;
    const f = race?.field.find(f => f.r === e.r);
    if (f) { race.home.push(f.r); if (race.home.length === 1) d.toast(`${f.r.name} is home first, in ${clock(race.t)}. Second and third still pay!`, 4); after(25, () => letGo(f.r)); return true; }
    if (e.r.id === 'kai') return false;          // his hill climb (quests.js)
    after(12, () => letGo(e.r));                 // one still out when you finished
    return true;
  }
  const crewHere = (x, z) => on?.id === 'dig' && on.dug && on.crew.some(r => r.at && !r.at.leaving && Math.hypot(r.at.walk[0] - x, r.at.walk[1] - z) < 7);
  return {
    frame, event, followOption, startRace,
    swapping: () => on?.id === 'swap', racing: () => !!race, following: r => !!follow && (!r || follow.r === r),
    giveUp: () => race && stopRace('Alleycat: given up.'),
    // A meet's card (main.js hubMenu, for a hub of kind 'meet').
    menu: () => on?.id === 'swap' ? swapMenu() : on?.id === 'show' ? showMenu() : null,
    label: () => on?.id === 'swap' ? 'look round the swap meet' : on?.id === 'show' ? 'see the bike show' : 'hang out',
    // Something of ours to do at (x, z): { name, label, go } or null.
    here: (x, z) => crewHere(x, z) ? { name: 'The dig crew', label: 'have a beer with the crew', go() { const r = on.crew.filter(r => r.at && !r.at.leaving).sort((a, b) => Math.hypot(a.at.walk[0] - x, a.at.walk[1] - z) - Math.hypot(b.at.walk[0] - x, b.at.walk[1] - z))[0]; r.quest = false; d.hangWith(r); } } : null,
    // The crew's job, if this is it: half the strokes and their tools (main.js workHere).
    crewJob: job => on?.id === 'dig' && !on.dug && job.kind === on.spot.kind && job.i === on.spot.i ? W.crewJob(job.kind) : null,
    dug(job) {                                   // done with them: extra caps, and the beers come out
      on.dug = true; state.week.dug = on.n;
      const beer = on.crew.map(r => profile(r, r.i)).some(p => p.beer);
      for (const r of on.crew) { bond(state, r.id, 2); r.sesh = having({ ...profile(r, r.i), smoke: null, weed: false }) ?? null; }
      if (beer) state.beers = (state.beers ?? 0) + 1;
      state.digs = (state.digs ?? 0) + 1;
      after(2, () => d.speak(on?.crew[0]?.name ?? 'The crew', 'Beers', `“Look at that. Go and ride it, then come and have a cold one.”${beer ? ' They put one in your bag.' : ''}`, 7));
      return W.DIG_PAY;
    },
    missions() {
      const out = [];
      if (race) {
        const left = race.stops.filter((_, i) => !race.got.includes(i)), coop = world.WORKSHOPS[0], p = left.length ? left.reduce((a, b) => Math.hypot(a.x - bike.x, a.z - bike.z) < Math.hypot(b.x - bike.x, b.z - bike.z) ? a : b) : coop;
        out.push({ id: 'race', group: 'Racing now', title: left.length ? `Alleycat: ${p.name}` : 'Alleycat: back to the co-op', note: left.length ? `${left.length} checkpoint${left.length > 1 ? 's' : ''} to go` : 'All of them taken', at: { x: p.x, z: p.z } });
      }
      if (follow) out.push({ id: 'follow', group: 'Errands', title: `Stay on ${follow.r.name}'s wheel`, note: follow.t.name, at: { x: follow.r.x, z: follow.r.z } });
      if (on) {
        const left = state.settings.daynight ? `until ${on.to}:00` : `for ${Math.max(1, Math.ceil((W.onNow(state)?.left ?? 0) / 60))} min more`;
        out.push({ id: 'weekend', group: 'The weekend', title: on.id === 'dig' ? (on.dug ? 'Beers with the dig crew' : `${cap(JOBS[on.spot.kind].verb)} with the crew`) : on.id === 'show' ? `Bike show: ${W.theme(on.n).name.toLowerCase()}` : 'Sunday swap meet',
          note: on.id === 'dig' ? `${names(on.crew.map(r => r.name))} · half the work, ${W.crewJob(on.spot.kind).pay} caps, beers after` : `${world.BAR.name}, ${left} · ${on.id === 'show' ? W.theme(on.n).want : 'part for part, no caps'}`, at: at() });
      }
      return out;
    },
    marks(full) {
      const out = [];
      if (race) {
        const left = race.stops.filter((_, i) => !race.got.includes(i));
        for (const p of left.length ? left : [world.WORKSHOPS[0]]) out.push({ x: p.x, z: p.z, color: '#ef4444', guide: true, kind: 'goal', label: full && `Alleycat: ${p.name}` });
        for (const f of race.field) if (f.r.race) out.push({ x: f.r.x, z: f.r.z, color: '#f97316', kind: 'riders', keep: true, label: full && `${f.r.name}, racing` });
      }
      if (on) out.push({ ...at(), color: '#7c2d12', icon: { swap: '🔁', show: '🏆', dig: '⛏️' }[on.id], kind: 'hangouts', label: full && `${on.name}, on now` });
      return out;
    },
    line: () => race && race.count <= 0 ? `Alleycat ${clock(race.t)} · ${nth(placeNow())} of ${race.field.length + 1} · ${race.got.length}/${race.stops.length} checkpoints` : '',
    // For the co-op's notice board: what's on and what's next.
    board: () => island ? [] : W.ahead(state).map(e => `<b>${e.name}</b>, ${e.when}: ${e.id === 'show' ? `the theme is ${W.theme(e.n).name.toLowerCase()}. ${W.theme(e.n).want}` : e.id === 'swap' ? 'your spares for theirs, part for part' : 'half the work, and beers after'}`),
  };
}
