// Good Catch's third day (Finn, 2026-12-31: "filming clips", "play people in KEN, Add On, Follow"): a clip, and the three games, as rules. No drawing: check.mjs plays them.
//
//   const A = createActor(k)              somebody who does what they are given. A.play(from, moves, missAt): 't L' and the like (circle.js's writing) or a tape of what you did; A.take(): what has happened since you last asked, to be drawn and heard
//   GAMES.follow(), .addon(), .ken(...)   G.step(dt, events, k, input, tape): what comes of a frame: { who, say }, { pop }, { won }, { lost }; G.hud(): { title, how, count }
//                                         G.who: who plays you, G.actor: them; G.yours: is it your go
//
// Nobody rolls dice for you or against you: what you drop, you dropped. What the others can and can't do is always the same, and can be found out.
import * as KD from '../kendama.js';
import { at, frameOf, isDone, move, pressing, wayTo, wind } from '../circle.js';

const STEP = 1 / 60, HANGING = new Set(['ken_grip', 'tama_grip', 'sara_grip']);
const moveOf = m => typeof m === 'string' ? move(m) : m.frames ? { tape: m } : m;
// What a move is called from there: { name, to }, or null if it is not landed.
export function nameOf(from, m) {
  const mv = moveOf(m), k = at(from); k.swing = k.swingV = 0; wind(mv, k);
  const go = pressing(mv, k);
  for (let i = 0; i < 400; i++) { const f = go.next().value ?? {}; for (const e of k.step(f.dt ?? STEP, frameOf(f))) if (e.type === 'miss') return null; else if (e.type === 'land') return { name: e.name, to: k.state }; }
  return null;
}

export function createActor(k = Object.assign(KD.createKendama({ rand: () => 0.5 }), { state: 'ken_grip', y: KD.HANG.ken })) {
  const A = { k, x: 0, busy: false, said: [], play, step, take: () => A.said.splice(0) };
  let plan = [], act = null, spoil = false, rest = 0, owed = 0, gap = 0.3;
  // moves: what is to be landed, one after another, from `from` (they get there first, however it goes). missAt: which of them is dropped.
  function play(from, moves, missAt = -1, wait = 0.3) { plan = moves.map((m, i) => ({ m: moveOf(m), miss: i === missAt, own: true })); A.busy = true; A.from = from; act = null; rest = 0.35; gap = wait; }
  function step(dt) {
    const out = [];
    for (owed = Math.min(owed + dt, 0.25); owed > 1e-9;) {
      let f = null;
      if (rest > 0) rest -= STEP;
      else if (A.busy && !act && k.phase === 'rest' && !(HANGING.has(k.state) && Math.abs(k.swing) + 0.2 * Math.abs(k.swingV) > 0.06)) {      // what hangs has stopped swinging
        if (A.from) { const way = wayTo(k.state, A.from) ?? [{ keys: 'down', way: 'n' }]; if (way.length) plan.unshift({ m: way[0], way: true }); else A.from = null; }
        const p = plan[0];
        if (p) { act = pressing(p.m, k); wind(p.m, k); spoil = p.miss; } else { A.busy = false; out.push({ type: 'done', ok: true }); }
      }
      if (act) {
        f = act.next().value ?? null;
        if (spoil && k.phase === 'fly' && !k.taps && !k.next && !k.other && k.timeLeft() < 0.1) {                     // dropped: the ken comes in crooked, or the wrist goes the wrong way
          k.tilt0 += 0.3; if (KD.STATES[k.state].grip !== 'tama') f = { ...f, x: 0, y: f?.y ? 0 : 1, stall: false };
        }
      }
      const h = f?.dt ?? STEP; A.x = f?.x ?? 0;
      for (const e of k.step(h, frameOf(f))) {
        out.push(e);
        if (!plan.length) continue;
        if (e.type === 'miss' || (e.type === 'land' && plan[0].miss)) { if (plan[0].way) { act = null; rest = 0.5; plan.shift(); continue; } plan = []; act = null; A.busy = false; A.from = null; rest = 0.6; out.push({ type: 'done', ok: false }); }
        else if (isDone(e)) { const p = plan.shift(); act = null; rest = p.way ? 0.12 : gap; if (p.own) out.push({ type: 'did', left: plan.length }); }
      }
      owed -= h;
    }
    A.said.push(...out);
    return out;
  }
  return A;
}

// ---- A clip ----
const PLAIN = /^(big cup|small cup|base cup|spike|moshikame|ken grip moshikame|sara base cup)$/i;
export const worth = name => !PLAIN.test(name);
function film() {
  let t = 0, name = null, posted = false;
  const G = { id: 'film', yours: true, clip: null,
    // The last thing landed is the clip, once it has been held for a moment.
    step(dt, events, k) {
      const out = [];
      if (posted) return [{ won: true }];
      for (const e of events) if (e.type === 'land' && worth(e.name)) { name = e.name; t = 0; } else if (e.type === 'miss' || e.type === 'pop') name = null;
      if (name && !G.clip && (t += dt) > 0.9) { G.clip = name; out.push({ watch: name }); }
      return out;
    },
    again() { G.clip = name = null; }, post() { posted = true; },
    hud: () => ({ title: 'Get it on film', how: 'Land anything you like, and hold it' }) };
  return G;
}

// ---- Follow: one leads, the other copies ----
const LEADS = [['t n', '{toss}, stick left alone'], ['t L', '{toss}, and hold {L}'], ['t F', '{toss}, and hold {F}'], ['t B', '{toss}, and hold {B}'], ['t B', 'From the spike, {toss} and hold {B}'], ['f n', '{flip}, stick left alone'], ['s n', 'From big cup, {stall}'], ['t B', 'From the bird, {toss} and hold {B}']];
function follow(who = 'ione') {
  const list = []; { let from = 'ken_grip'; for (const [m, how] of LEADS) { const n = nameOf(from, m); list.push({ m, how, from, ...n }); from = n.to; } }
  const actor = createActor(), G = { id: 'follow', who, actor, yours: false, step, hud, list }, MINE = 3;
  let i = -1, wait = 0.6, drops = 0, n = 0, theirs = null, lead = false;
  const next = () => { i++; drops = 0; G.yours = false; actor.play(list[i].from, [list[i].m]); };
  function step(dt, events, k, input, tapes = []) {
    const out = [], did = actor.step(dt).filter(e => e.type === 'done');
    for (const e of did) if (theirs) { theirs = null; if (++n >= MINE) out.push({ won: true }); else G.yours = true; } else { G.yours = true; out.push({ pop: `${list[i].name}!` }); }
    if (wait > 0) { if ((wait -= dt) <= 0) if (lead) G.yours = true; else next(); return out; }
    let nth = 0;
    for (const e of events) {
      const tape = e.type === 'land' ? tapes[nth++] : null;
      if (!G.yours) continue;
      if (e.type === 'miss' && !lead) { if (++drops === 2) out.push({ who, say: 'No rush. Watch my hand.' }); if (drops >= 2) { G.yours = false; actor.play(list[i].from, [list[i].m]); } }
      if (e.type !== 'land') continue;
      if (lead) { if (!tape) continue; G.yours = false; theirs = e.name; actor.play(tape.from, [tape]); break; }
      if (e.name === list[i].name) { G.yours = false; if (i + 1 < list.length) wait = 0.35; else { lead = true; wait = 0.9; out.push({ who, say: 'Now you lead. Anything.' }); } break; }
    }
    return out;
  }
  function hud() { return lead ? { title: 'You lead', how: G.yours ? 'Land anything, and Ione does it too' : 'Watch Ione', count: `${n} of ${MINE}` } : { title: 'Follow', how: i < 0 || !G.yours ? 'Watch Ione' : `${list[i].name}${drops ? `\n${list[i].how}` : ''}`, count: `${Math.max(0, i)} of ${list.length}` }; }
  return G;
}

// ---- Add On: everything so far, and one more ----
const ADDS = { ken_grip: ['t n'], on_big: ['t L', 't B', 'f n', 't F'], on_small: ['t F', 't B', 't n'], on_base: ['t B', 't n', 'f n'], spiked: ['t B', 't n', 't L'], on_bird: ['t B', 't n'], on_handle: ['t n', 't B'], on_lbird: ['t B', 't n'], lh_st: ['t B', 'f n'], planed: ['f n', 't F'], stilt_st: ['t B', 't F'], lunar_st: ['t B', 't F'], tama_grip: ['t F', 't B'] };
export const LONG = 6;                            // as long as Dario can go: the one after is dropped (a guess)
function addon(who = 'dario') {
  const actor = createActor(), chain = [], G = { id: 'addon', who, actor, yours: false, chain, step, hud: null };
  let i = 0, drops = 0, wait = 0.6, adds = null, pops = [], last = 'ken_grip', over = false;
  function theirs() {
    G.yours = false; i = 0;
    if (chain.length >= LONG) { adds = null; actor.play(chain[0].from, chain.map(c => c.m), chain.length - 1); return; }
    // Something not in it yet, from wherever it ends.
    last = chain.at(-1)?.to ?? 'ken_grip';
    const can = [...(ADDS[last] ?? []), 't n', 't B', 't F', 't L'].map(m => ({ m, from: last, ...nameOf(last, m) })).filter(m => m.name);
    adds = can.find(c => !chain.some(o => o.name === c.name)) ?? can[0];
    actor.play(chain[0]?.from ?? 'ken_grip', [...chain.map(c => c.m), adds.m]); pops = [...chain, adds].map(c => c.name);
  }
  function step(dt, events, k, input, tapes = []) {
    const out = [];
    for (const e of actor.step(dt)) {
      if (e.type === 'did' && pops.length) { const p = pops.shift(); if (!pops.length) out.push({ pop: `${p}!` }); }
      if (e.type !== 'done') continue;
      if (e.ok && adds) { chain.push(adds); G.yours = true; if (chain.length === 1) out.push({ who, say: 'Big cup. You do that, and then one more.' }); } else { over = true; out.push({ won: true }); }
    }
    if (wait > 0) { if ((wait -= dt) <= 0 && !over) theirs(); return out; }
    let nth = 0;
    for (const e of events) {
      const tape = e.type === 'land' ? tapes[nth++] : null;
      if (!G.yours) continue;
      if (e.type === 'miss') { if (i) { drops++; if (drops % 3 === 1) out.push({ who, say: 'Top of the list. Take your time.' }); } i = 0; }
      if (e.type !== 'land') continue;
      if (i < chain.length) i = e.name === chain[i].name ? i + 1 : e.name === chain[0].name ? 1 : 0;
      else if (tape) { chain.push({ m: tape, from: tape.from, name: e.name, to: tape.to }); drops = 0; G.yours = false; wait = 0.9; break; }
    }
    return out;
  }
  // The whole list, and how far down it you are.
  const hud = () => ({ title: 'Add On', how: G.yours ? i < chain.length ? 'All of it, in order, then one of yours' : 'Now add one. Anything' : 'Watch Dario', list: chain.map((c, n) => ({ name: c.name, done: G.yours && n < i })) });
  G.hud = hud;
  return G;
}

// ---- KEN ----
// Finn's rules (2026-12-31), as friendgames.js has them: like horse, but the set changes hands every time, landed or not; three tries to match it; nothing is set twice.
// On the last letter it is a fourth try or a prove-it: you get the try, Desta says prove it, once, and you land your own again or there is no letter.
export const WORD = 'KEN', triesAt = n => n === WORD.length - 1 ? 4 : 3;
// Desta juggles, and can't stand still: any stall come into out of a flip, a swap or a juggle is dropped, every time.
export const STALLS = ['on_bird', 'on_lbird', 'on_handle', 'stilt_st', 'instilt_st'];
export const cant = e => STALLS.includes(e.to) && /flip|swap|juggle|tap/i.test(e.name);
// What they set: [from, moves], or null: dropped, and the set is yours.
export const SETS = {
  first: [['ken_grip', ['f B']], null, ['ken_grip', ['tgg n']], ['ken_grip', ['tgg B']], ['ken_grip', ['tgg L']], null, ['ken_grip', ['t B', 'f B']], ['ken_grip', ['tgg F']], null, ['tama_grip', ['t F', 'f n']], null],
  again: [['ken_grip', ['tgg n']], null, ['ken_grip', ['f L']], ['ken_grip', ['tgg B']], null, ['ken_grip', ['t B', 'f B']], ['ken_grip', ['tgg L']], null, ['tama_grip', ['t F', 'f n']], ['ken_grip', ['tgg F']], null],
};
export const HOWS = { 'tgg n': '{toss}, then {grip} {grip} in the air', 'tgg B': '{toss}, then {grip} {grip} in the air, stick {B}', 'tgg L': '{toss}, then {grip} {grip} in the air, stick {L}', 'tgg F': '{toss}, then {grip} {grip} in the air, stick {F}', 'f B': '{flip}, and hold {B}', 'f L': '{flip}, and hold {L}', 'f n': 'From lighthouse, tap {flip}' };
const HOLD = 1.1;                                 // seconds it has to sit still to be your set (a guess)
function ken(which = 'first', who = 'desta') {
  const actor = createActor(), sets = SETS[which].map(s => s && { from: s[0], moves: s[1], ...s[1].reduce((a, m) => nameOf(a.to, m), { to: s[0] }), how: s[1][0] === 't B' ? 'From the spike, {flip} and hold {B}' : HOWS[s[1].at(-1)] });
  const G = { id: which === 'first' ? 'ken' : 'rematch', who, actor, yours: false, letters: { you: 0, them: 0 }, used: [], step, hud, get turn() { return turn; }, get set() { return set; }, get tries() { return tries; } };
  let turn = 'wait', then = 'theirSet', wait = 0.8, n = 0, set = null, tries = 0, line = [], sat = 0, over = false, begun = false, asked = false;
  const go = (to, secs = 0.9) => { turn = 'wait'; then = to; wait = secs; G.yours = false; };
  function begin(out) {
    turn = then; line = []; sat = 0; begun = false;
    if (turn === 'theirSet') { do set = sets[n++ % sets.length]; while (set && G.used.includes(set.name)); if (set) actor.play(set.from, set.moves); else actor.play('ken_grip', ['t B', 'tgg B'], 1); }
    if (turn === 'yourMatch') { G.yours = true; tries = triesAt(G.letters.you); }
    if (turn === 'yourSet') { G.yours = true; out.push({ who, say: G.used.length > 3 ? 'Your set.' : 'Your set. Anything you like.' }); }
    if (turn === 'yourProve') G.yours = true;
    if (turn === 'theirMatch') { tries = 3; theirGo(); }
  }
  const theirGo = () => actor.play(set.from, set.moves, cant(set) ? set.moves.length - 1 : -1);
  function letter(to, out, next) {
    const c = ++G.letters[to]; out.push({ pop: `${WORD.slice(0, c)}`, letter: to });
    if (c < WORD.length) go(next, 1.4); else { over = true; turn = 'over'; G.yours = false; out.push(to === 'them' ? { won: true } : { lost: true }); }
  }
  function step(dt, events, k, input, tapes = []) {
    const out = [];
    for (const e of actor.step(dt)) if (e.type === 'done' && !over) {
      if (turn === 'theirSet') { if (e.ok && set) { G.used.push(set.name); out.push({ pop: `${set.name}!` }); go('yourMatch', 0.2); } else { out.push({ who, say: 'Ah! Yours.' }); go('yourSet', 0.7); } }
      else if (turn === 'theirMatch') { if (e.ok) { out.push({ who, say: ['Got it.', 'Nice one, though.', 'Mm-hm.'][G.used.length % 3] }); go('theirSet', 0.8); } else if (--tries > 0) theirGo(); else if (!asked && G.letters.them === WORD.length - 1) { asked = true; out.push({ who, say: 'Prove it.' }); go('yourProve', 0.6); } else letter('them', out, 'theirSet'); }
    }
    if (over) return out;
    if (turn === 'wait') { if ((wait -= dt) <= 0) begin(out); return out; }
    let nth = 0;
    for (const e of events) {
      const tape = e.type === 'land' ? tapes[nth++] : null;
      if (!G.yours) continue;
      if (e.type === 'miss') {
        if (turn === 'yourMatch') { if (--tries <= 0) { letter('you', out, 'yourSet'); break; } }
        else if (turn === 'yourProve') { out.push({ who, say: 'Ha! No letter.' }); go('theirSet', 1.2); break; }
        else { out.push({ who, say: 'My set.' }); go('theirSet'); break; }
      } else if (e.type === 'reset') line = [];
      if (e.type !== 'land') continue;
      if (turn === 'yourMatch') { if (e.name === set.name) { out.push({ who, say: ['Oh, okay.', 'You had that ready.', 'Fine. Fine!'][G.used.length % 3] }); go('yourSet'); break; } }
      else if (turn === 'yourProve') { if (e.name === set.name) { letter('them', out, 'theirSet'); break; } }
      else if (tape) { line.push(tape); if (line.length > 8) line.shift(); sat = 0; }
    }
    // Yours to set: what you landed last, once it has sat there a moment.
    if (turn === 'yourSet' && line.length && k.phase === 'rest' && KD.STATES[k.state].name && k.state === line.at(-1).to) {
      if ((sat += dt) > HOLD) {
        const l = line.at(-1);
        if (G.used.includes(l.name)) { if (!begun) out.push({ who, say: 'We had that one.' }); begun = true; }
        else { set = { from: line[0].from, moves: line.slice(), name: l.name, to: l.to }; G.used.push(l.name); out.push({ pop: `${l.name}?` }); turn = 'wait'; then = 'theirMatch'; wait = 0.5; G.yours = false; }
      }
    } else { sat = 0; if (k.phase !== 'rest') begun = false; }
    return out;
  }
  const word = c => [...WORD].map((l, i) => i < c ? l : '·').join(' ');
  function hud() {
    const now = turn === 'wait' ? then : turn, name = set?.name ?? '';
    const how = now === 'yourMatch' ? `Match it: ${name}\n${set.how ?? ''}` : now === 'yourProve' ? `Prove it: ${name}\nLand yours once more` : now === 'yourSet' ? 'Your set. Land anything, and hold it' : now === 'theirMatch' ? `Desta has to match\n${name}` : 'Desta is setting';
    return { title: 'KEN', how, count: now === 'yourMatch' && turn !== 'wait' ? `${tries} ${tries === 1 ? 'try' : 'tries'}` : now === 'yourProve' ? '1 try' : '', score: [['You', word(G.letters.you)], ['Desta', word(G.letters.them)]] };
  }
  return G;
}
export const GAMES = { film, follow, addon, ken: () => ken('first'), rematch: () => ken('again') };
