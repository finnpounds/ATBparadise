// Moments: the scenes you play when something is mended in the story of the repairs (Finn, 2026-12-25: "I love how good and fleshed out the stories have been.
// can we add that level of detail and charm to explore mode? the long story?"). A minute or so with somebody in it, on the stage the other two stories are
// played on (second/outdoors.js), in the middle of your own game: your bike, your clothes, the island as it is. docs/moments.md says how to write one.
//
// Nothing in the save waits on one: what was mended is mended before it starts, and it can be skipped. Whatever a scene does to the hour, the weather, the camera
// or the bike is put back when it ends. An order with one here has it in place of its cutscene (scenes.js), which can still be watched again from the settings;
// before it comes the mended thing itself, going again (running.js): an order added here needs a line there.
import { monthFor } from './seasons.js';
import * as THREE from 'three';
import { PEOPLE } from './people.js';
import { anglers } from './fishing.js';
import { CHAPTER } from './repairs.js';
import { locals } from './locals.js';
import { CLOTH, SKIN } from './apparel.js';

// Which there are, by island and order: the file is only fetched when the island has some.
export const MOMENTS = {
  tutorial: { load: () => import('./ringhamMoments.js'), has: ['shed', 'stand', 'lamps', 'signs', 'bridge', 'lift', 'phone', 'signal'], also: () => Promise.all([import('./tableMoment.js'), import('./caseMoment.js')]).then(all => ({ MOMENTS: Object.assign({}, ...all.map(m => m.MOMENTS)) })) },   // also: scenes that are no repair's (keys.js, suitcase.js)
  wheelhouse: { load: () => import('./wrenchbergMoments.js'), has: ['gondola', 'spring', 'mill', 'meadow', 'canal', 'swing', 'works', 'farm', 'metro', 'north', 'lantern', 'maple', 'sides', 'summit', 'light'] },
  highland: { load: () => import('./lochringMoments.js'), has: ['wheel', 'stove', 'stone', 'bus'] },
  bridges: { load: () => import('./oldchainstayMoments.js'), has: ['walk', 'roof', 'reel', 'line'] },
  redwood: { load: () => import('./tallstemMoments.js'), has: ['radio', 'first', 'horn', 'vote'] },
  fourwinds: { load: () => import('./bigringMoments.js'), has: ['rack', 'middle', 'lake', 'rope', 'tunnel', 'tea', 'mesa', 'trestle', 'pump', 'light', 'bay', 'ferry', 'board', 'gnome', 'clock'] },
  fattire: { load: () => import('./pinchflatsMoments.js'), has: ['gauge', 'thaw', 'tubby', 'drip'] },
  ridgegap: { load: () => import('./clearancevilleMoments.js'), has: ['loom', 'sap', 'robot', 'lodgers'] },
  paradise: { load: () => import('./paradisekeyMoments.js'), has: ['freezer', 'neon', 'scope', 'frogs'] },
  fellsisland: { load: () => import('./fellskeyMoments.js'), has: ['bees', 'cairn', 'maps', 'mooring'] },
  strade: { load: () => import('./montecassettaMoments.js'), has: ['cork', 'red', 'eight', 'lunch'] },
  volcano: { load: () => import('./brazepeakMoments.js'), has: ['jukebox', 'grip', 'cinder', 'bells'] },
  highflange: { load: () => import('./longroadMoments.js'), has: [] },   // no repairs there: the crews' scenes (crews.js, longroad.js)
  driftless: { load: () => import('./spindlecreekMoments.js'), has: ['moo', 'gust', 'curds', 'bishop'] },
};

// from: what main.js lends: lend() the world as the stage wants it, show and hide (as cutscene.js), keeper() a figure of Hal, you() your clothes, bike() your bike as
// drawn, train(d) the station's train, so far short of its place (null: none), quiet() the cards put away, back() the game's own hands on it again, round(dt) the riders, lifts and lamps round about.
export function createMoments(from) {
  const here = MOMENTS[from.map], black = document.createElement('div');
  let kit = null, waiting = null, now = null;
  Object.assign(black.style, { position: 'fixed', inset: 0, background: '#000', opacity: 0, pointerEvents: 'none', zIndex: 61, display: 'none' });
  document.body.append(black);
  const fetch = () => kit ??= here && Promise.all([here.load(), import('./second/outdoors.js'), import('./owners/scene.js'), here.also?.()]).then(([all, stage, scene, also]) => { kit = { all: { ...all.MOMENTS, ...also?.MOMENTS }, playWorld: stage.playWorld, handy: scene.handy }; }).catch(e => { console.error('moments', e); kit = null; waiting?.then?.(); waiting = null; });
  if (here) setTimeout(fetch, 6000);                    // on the quiet, well before the first is wanted

  async function begin({ id, then }) {
    const host = from.lend(), { state, bike, camera } = host, mine = from.bike(), me = host.activities.walker?.(), was = { bike: { ...bike }, weather: structuredClone(state.weather), wind: structuredClone(state.wind), fov: camera.fov, me: me?.visible, d: null, to: null };
    now = was; from.quiet();
    const air = host.air; host.air = (dt, going) => { air(dt, going); from.round(dt); };
    const away = () => { host.put(false); mine.visible = false; if (me) me.visible = false; };
    const moment = kit.all[id], D = was.d = await kit.playWorld(host, { build: state.build, who: from.you(), name: moment.name });
    const K = helpers(D, kit.handy(D), from); K.leave = (x, z, heading) => { was.to = { x, z, heading }; };   // where the bike is when it is over, if not where it was: a scene that takes you somewhere
    try {
      await D.play([{ id, *run(S) { yield* S.fade(1, 0.35); away(); D.hush(); const m = monthFor(moment.months, state.year), turned = function* () { yield; yield* S.until(() => host.turned(), 8); };
        if (m !== null) { host.sceneMonth(m); yield* turned(); }
        yield* moment.run(D, K); if (S.dark < 1) yield* S.fade(1, 0.6); if (m !== null) { host.sceneMonth(null); yield* turned(); } } }]);
    } finally {
      from.hide(null); from.train?.(0); for (const k in from.show) from.show[k] = null;
      host.sceneMonth(null); host.clock(null); host.tide(null); host.sun(null); host.sunset(null); host.flakes(null); state.weather = was.weather; state.wind = was.wind; host.freshSky();
      D.end(); Object.assign(bike, was.bike, { vx: 0, vz: 0 }); host.put(true); mine.visible = true; if (me) me.visible = was.me;
      if (was.to && (!host.activities.standing() || host.activities.bring())) host.putBike(was.to.x, was.to.z, was.to.heading);   // no room for the bike: you are where you were
      camera.fov = was.fov; camera.updateProjectionMatrix(); host.updateTiles(bike.x, bike.z);
      now = null; from.back();
      Object.assign(black.style, { transition: 'none', opacity: 1, display: '' }); void black.offsetWidth; Object.assign(black.style, { transition: 'opacity .5s', opacity: 0 }); setTimeout(() => { if (!now) black.style.display = 'none'; }, 700);
      then?.();
    }
  }
  return {
    has: id => !!here?.has.includes(id), on: () => !!now, due: () => !!waiting || !!now, get stage() { return now?.d; },
    // As soon as there is a good moment (tick); then() is called when it is over, skipped or not.
    play(id, then) { fetch(); if (now || waiting) return then?.(); waiting = { id, then }; },
    tick(dt, free) { if (waiting && free && kit?.all) { const w = waiting; waiting = null; begin(w); } },
    frame(dt) { if (!now) return false; now.d?.frame(dt); return true; },
  };
}

// What the scenes have besides D (outdoors.js) and handy's (owners/scene.js).
function helpers(D, K, from) {
  const { S, input, sound, V } = D;
  const looks = id => PEOPLE.find(p => p.id === id || p.name === id) ?? anglers().find(a => a.name === id) ?? CHAPTER?.moves?.find(m => m.who === id)?.new ?? CHAPTER?.cast?.find(c => c.id === id) ?? locals().filter(a => a.who === id).map(a => ({ name: a.who, look: a.look }))[0];
  const me = from.you(), top = CLOTH[me.kit?.over !== 'none' && me.kit?.layer !== 'waist' && CLOTH[me.kit?.over] ? me.kit.over : me.kit?.top], long = (top?.sleeve ?? 0) > 0.6, hand = K.hand;
  return Object.assign(K, {
    hand: more => hand({ skin: SKIN[me.look?.skin] ?? SKIN[2], sleeve: top?.color, bare: !long, ...more }),   // your own: in your sleeve, if it comes down that far ({ s: 1 }: the left)
    from, show: from.show, train: d => from.train?.(d), fixed: from.fixed, done: from.done, note: from.note,
    // Somebody of the island's, as they look there (`as`: the look of somebody the island has no figure of), and the game's own figure of them put away meanwhile.
    here: [],
    who(id, x, z, face, more) { const p = id === 'Hal' ? null : looks(id), name = p?.name ?? id; if (!K.here.includes(name)) K.here.push(name); from.hide(K.here); const F = D.folk(p?.look ?? more?.as ?? from.keeper(), x, z, face, more); F.name = name; return F; },
    // The hour, by the sun: 6 at sunrise, 18 at sunset, whatever the month. Put back when the scene ends.
    sun: h => D.host.clock(from.clockFor(h)),
    // Things to say or do, one of which you pick: up and down and a press. Gives which.
    *choose(words) {
      const box = document.createElement('div'); let at = 0, was = 0, hit = -1;
      box.style.cssText = 'position:absolute;left:50%;bottom:6vh;transform:translateX(-50%);pointer-events:auto;text-align:left;font-size:clamp(16px,2.4vh,24px);max-width:92vw'; S.root.append(box); S.later(() => box.remove());
      const draw = () => { box.innerHTML = words.map((w, i) => `<div data-i="${i}" style="margin:.35em 0;padding:.55em 1em;border-radius:10px;background:${i === at ? '#f7f1e3' : '#14161acc'};color:${i === at ? '#17181b' : '#f7f1e3'}">${w}</div>`).join(''); };
      box.addEventListener('pointerdown', e => { const i = +e.target.closest('[data-i]')?.dataset.i; if (i >= 0) { at = hit = i; draw(); } });
      draw(); yield;
      for (;;) {
        yield; const y = input.stick.y, way = Math.abs(y) > 0.5 ? -Math.sign(y) : 0;
        if (way && way !== was) { at = (at + way + words.length) % words.length; sound.tone({ type: 'triangle', freq: 2300, to: 1600, len: 0.03, vol: 0.015 }); draw(); }
        was = way; if (hit >= 0 || input.press && input.using !== 'touch') break;
      }
      sound.click(); box.remove(); return at;
    },
    // k from 0 to 1, eased, over so many seconds.
    *move(secs, f) { for (let t = 0; t < secs;) { t += yield; f(D.ease(t / secs)); } },
    v: (x, up, z) => V(x, D.height(x, z) + up, z),
  });
}
