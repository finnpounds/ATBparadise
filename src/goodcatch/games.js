// Good Catch's third day (Finn, 2026-12-31: "filming clips", "play people in KEN, Add On, Follow"): a clip, and the three games, as rules. No drawing: check.mjs plays them.
//
//   const A = createActor(k)              somebody who does what they are given. A.play(from, moves, missAt): 't L' and the like (circle.js's writing) or a tape of what you did; A.take(): what has happened since you last asked, to be drawn and heard
//   GAMES.follow(), .addon(), .ken(...)   G.step(dt, events, k, input, tape): what comes of a frame: { who, say }, { pop }, { won }, { lost }; G.hud(): { title, how, count }
//                                         G.who: who plays you, G.actor: them; G.yours: is it your go
//
// Nobody rolls dice for you or against you: what you drop, you dropped. What the others can and can't do is always the same, and can be found out.
import { lenient } from './levels.js';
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
  lenient(k, () => A.busy && !!act && !spoil && !!plan[0]?.m.tape);      // what you landed a little late they land as late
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
// What each of them always drops, and nothing else. Desta juggles, and can't stand still: any stall come into out of a flip, a swap or a juggle.
export const STALLS = ['on_bird', 'on_lbird', 'on_handle', 'stilt_st', 'instilt_st'];
export const cant = e => STALLS.includes(e.to) && /flip|swap|juggle|tap/i.test(e.name);
// Bex has every flip, and never lets go of the ken. Mako has seen every clip there is, and nobody films the small stalls.
const letsGo = e => /swap|juggle|trade/i.test(e.name), small = e => STALLS.includes(e.to) && e.to !== 'on_bird';
const TALK = { got: ['Got it.', 'Nice one, though.', 'Mm-hm.'], beat: ['Oh, okay.', 'You had that ready.', 'Fine. Fine!'], mine: 'My set.', lost: 'Ah! Yours.', yours: 'Your set. Anything you like.', had: 'We had that one.', prove: 'Prove it.', safe: 'Ha! No letter.' };
const FOES = {
  ken: { who: 'desta', name: 'Desta', cant, sets: 'first' }, rematch: { who: 'desta', name: 'Desta', cant, sets: 'again' },
  semi: { who: 'bex', name: 'Bex', cant: letsGo, sets: 'semi', talk: { got: ['Yep.', 'Cute.', 'Next.'], beat: ['Huh.', 'Okay, park kid.', 'Ugh, clean.'], lost: 'No! Too much spin.', prove: 'No way. Prove it.', safe: 'HA. Still here.' } },
  final: { who: 'mako', name: 'Mako', cant: small, sets: 'final', talk: { got: ['Good trick.', 'I like that one.', 'Yeah.'], beat: ['Nice.', 'Very nice.', 'They said you could.'], lost: 'Oh! Yours.', yours: 'Your set.', prove: 'One more time. Prove it.', safe: 'Close. No letter.' } },
};
// What they set: [from, moves, how], or null: dropped, and the set is yours. Without how, HOWS has it.
export const SETS = {
  first: [['ken_grip', ['f B']], null, ['ken_grip', ['tgg n']], ['ken_grip', ['tgg B']], ['ken_grip', ['tgg L']], null, ['ken_grip', ['t B', 'f B']], ['ken_grip', ['tgg F']], null, ['tama_grip', ['t F', 'f n']], null],
  semi: [['ken_grip', ['ff n'], '{flip} {flip}, stick left alone'], ['ken_grip', ['t B', 'f B']], null, ['ken_grip', ['ff B'], '{flip} {flip}, and hold {B}'], ['tama_grip', ['t B', 'f B'], 'From airplane, tap {flip}'], null, ['tama_grip', ['t F', 'f n']], ['ken_grip', ['f L']], null, ['ken_grip', ['f B']], null],
  final: [['tama_grip', ['t B', 'gs n'], 'From airplane, tap {grip}, hold {stall}'], ['ken_grip', ['fs n'], '{flip}, then {stall} in the air'], null, ['tama_grip', ['t B', 'ff B'], 'From airplane, hold {flip} for two'], ['ken_grip', ['tgg B']], null, ['ken_grip', ['tg F'], '{toss}, tap {grip}, hold {F}'], ['tama_grip', ['t F', 'f n']], null, ['ken_grip', ['tgg n']], null],
  again: [['ken_grip', ['tgg n']], null, ['ken_grip', ['f L']], ['ken_grip', ['tgg B']], null, ['ken_grip', ['t B', 'f B']], ['ken_grip', ['tgg L']], null, ['tama_grip', ['t F', 'f n']], ['ken_grip', ['tgg F']], null],
};
export const HOWS = { 'tgg n': '{toss}, then {grip} {grip} in the air', 'tgg B': '{toss}, then {grip} {grip} in the air, stick {B}', 'tgg L': '{toss}, then {grip} {grip} in the air, stick {L}', 'tgg F': '{toss}, then {grip} {grip} in the air, stick {F}', 'f B': '{flip}, and hold {B}', 'f L': '{flip}, and hold {L}', 'f n': 'From lighthouse, tap {flip}' };
const HOLD = 1.1;                                 // seconds it has to sit still to be your set (a guess)
function ken(id) {
  const foe = FOES[id], who = foe.who, say = { ...TALK, ...foe.talk }, actor = createActor(), sets = SETS[foe.sets].map(s => s && { from: s[0], moves: s[1], ...s[1].reduce((a, m) => nameOf(a.to, m), { to: s[0] }), how: s[2] ? s[2] : s[1][0] === 't B' ? 'From the spike, {flip} and hold {B}' : HOWS[s[1].at(-1)] });
  const G = { id, who, actor, yours: false, letters: { you: 0, them: 0 }, used: [], step, hud, get turn() { return turn; }, get set() { return set; }, get tries() { return tries; } };
  let turn = 'wait', then = 'theirSet', wait = 0.8, n = 0, set = null, tries = 0, line = [], sat = 0, over = false, begun = false, asked = false;
  const go = (to, secs = 0.9) => { turn = 'wait'; then = to; wait = secs; G.yours = false; };
  function begin(out) {
    turn = then; line = []; sat = 0; begun = false;
    if (turn === 'theirSet') { do set = sets[n++ % sets.length]; while (set && G.used.includes(set.name)); if (set) actor.play(set.from, set.moves); else actor.play('ken_grip', ['t B', 'tgg B'], 1); }
    if (turn === 'yourMatch') { G.yours = true; tries = triesAt(G.letters.you); }
    if (turn === 'yourSet') { G.yours = true; out.push({ who, say: G.used.length > 3 ? 'Your set.' : say.yours }); }
    if (turn === 'yourProve') G.yours = true;
    if (turn === 'theirMatch') { tries = 3; theirGo(); }
  }
  const theirGo = () => actor.play(set.from, set.moves, foe.cant(set) ? set.moves.length - 1 : -1);
  function letter(to, out, next) {
    const c = ++G.letters[to]; out.push({ pop: `${WORD.slice(0, c)}`, letter: to });
    if (c < WORD.length) go(next, 1.4); else { over = true; turn = 'over'; G.yours = false; out.push(to === 'them' ? { won: true } : { lost: true }); }
  }
  function step(dt, events, k, input, tapes = []) {
    const out = [];
    for (const e of actor.step(dt)) if (e.type === 'done' && !over) {
      if (turn === 'theirSet') { if (e.ok && set) { G.used.push(set.name); out.push({ pop: `${set.name}!` }); go('yourMatch', 0.2); } else { out.push({ who, say: say.lost }); go('yourSet', 0.7); } }
      else if (turn === 'theirMatch') { if (e.ok) { out.push({ who, say: say.got[G.used.length % 3] }); go('theirSet', 0.8); } else if (--tries > 0) theirGo(); else if (!asked && G.letters.them === WORD.length - 1) { asked = true; out.push({ who, say: say.prove }); go('yourProve', 0.6); } else letter('them', out, 'theirSet'); }
    }
    if (over) return out;
    if (turn === 'wait') { if ((wait -= dt) <= 0) begin(out); return out; }
    let nth = 0;
    for (const e of events) {
      const tape = e.type === 'land' ? tapes[nth++] : null;
      if (!G.yours) continue;
      if (e.type === 'miss') {
        if (turn === 'yourMatch') { if (--tries <= 0) { letter('you', out, 'yourSet'); break; } }
        else if (turn === 'yourProve') { out.push({ who, say: say.safe }); go('theirSet', 1.2); break; }
        else { out.push({ who, say: say.mine }); go('theirSet'); break; }
      } else if (e.type === 'reset') line = [];
      if (e.type !== 'land') continue;
      if (turn === 'yourMatch') { if (e.name === set.name) { out.push({ who, say: say.beat[G.used.length % 3] }); go('yourSet'); break; } }
      else if (turn === 'yourProve') { if (e.name === set.name) { letter('them', out, 'theirSet'); break; } }
      else if (tape) { line.push(tape); if (line.length > 8) line.shift(); sat = 0; }
    }
    // Yours to set: what you landed last, once it has sat there a moment.
    if (turn === 'yourSet' && line.length && k.phase === 'rest' && KD.STATES[k.state].name && k.state === line.at(-1).to) {
      if ((sat += dt) > HOLD) {
        const l = line.at(-1);
        if (G.used.includes(l.name)) { if (!begun) out.push({ who, say: say.had }); begun = true; }
        else { set = { from: line[0].from, moves: line.slice(), name: l.name, to: l.to }; G.used.push(l.name); out.push({ pop: `${l.name}?` }); turn = 'wait'; then = 'theirMatch'; wait = 0.5; G.yours = false; }
      }
    } else { sat = 0; if (k.phase !== 'rest') begun = false; }
    return out;
  }
  const word = c => [...WORD].map((l, i) => i < c ? l : '·').join(' ');
  function hud() {
    const now = turn === 'wait' ? then : turn, name = set?.name ?? '';
    const how = now === 'yourMatch' ? `Match it: ${name}\n${set.how ?? ''}` : now === 'yourProve' ? `Prove it: ${name}\nLand yours once more` : now === 'yourSet' ? 'Your set. Land anything, and hold it' : now === 'theirMatch' ? `${foe.name} has to match\n${name}` : `${foe.name} is setting`;
    return { title: 'KEN', how, count: now === 'yourMatch' && turn !== 'wait' ? `${tries} ${tries === 1 ? 'try' : 'tries'}` : now === 'yourProve' ? '1 try' : '', score: [['You', word(G.letters.you)], [foe.name, word(G.letters.them)]] };
  }
  return G;
}

// ---- Freestyle: a run against the clock. Every trick counts once, a harder one for more ----
export const RUN = 45, CUT = 18, BOARD = [['Mako', 46], ['Bex', 33], ['Inka', 25], ['Oke', CUT]];     // seconds; what has to be beaten, and the others' (guesses)
export const points = e => 1 + Math.min(3, e.flips ?? 0) + (e.swap ? 2 : 0) + 2 * (e.juggles ?? 0) + (e.taps ?? 0) + (['bird', 'lbird', 'handle', 'stilt', 'instilt'].includes(e.spot) ? 2 : 0) + (['spike', 'airplane', 'lighthouse'].includes(e.spot) ? 1 : 0);
const SHOW = [['ken_grip', ['f B', 'f B', 'fs n', 't R', 't B', 'ff n']]];
function free(who = 'bex') {
  const actor = createActor(), G = { id: 'free', who, actor, yours: false, pts: 0, step, hud, get at() { return at; } }, seen = new Map();
  let at = 'them', wait = 0.5, left = RUN, runs = 0;
  function step(dt, events, k) {
    const out = [];
    for (const e of actor.step(dt)) if (e.type === 'done' && at === 'them') { at = 'theirs'; wait = 1.6; out.push({ pop: `Bex, ${BOARD[1][1]}`, cheer: true }); }
    if (at === 'them') { if (wait > 0 && (wait -= dt) <= 0) actor.play(...SHOW[0]); return out; }
    if (at === 'theirs') { if ((wait -= dt) <= 0) { at = 'ready'; G.yours = true; out.push({ who: 'percy', say: 'GO! Go go go!' }); } return out; }
    if (at === 'board') { if ((wait -= dt) <= 0) if (G.pts > CUT) out.push({ won: true }); else { at = 'ready'; G.yours = true; } return out; }
    if (at === 'ready' && k.phase !== 'rest') { at = 'run'; left = RUN; G.pts = 0; seen.clear(); runs++; }
    if (at !== 'run') return out;
    left -= dt;
    for (const e of events) if (e.type === 'land' && !seen.has(e.name)) { const p = points(e); seen.set(e.name, p); G.pts += p; if (p > 3) out.push({ cheer: true }); }
    // What is in the air when the time is up still counts.
    if (left <= 0 && (k.phase === 'rest' || left < -2)) { at = 'board'; wait = 4.5; G.yours = false; out.push({ pop: `Time! ${G.pts}`, cheer: G.pts > CUT }); if (G.pts <= CUT) out.push({ who: 'ione', say: runs > 1 ? 'Again. Anything you haven\'t done yet.' : 'Best run counts. Do another, all new tricks.' }); }
    return out;
  }
  function hud() {
    if (at === 'them' || at === 'theirs') return { title: 'Freestyle', how: 'Bex is up' };
    if (at === 'board') return { title: 'Freestyle', how: 'Top four play KEN', score: [...BOARD, ['You', G.pts]].sort((a, b) => b[1] - a[1]) };
    return { title: 'Freestyle', how: at === 'ready' ? `${RUN} seconds, from your first throw\nEvery new trick counts once` : `${Math.max(0, Math.ceil(left))} seconds`, count: at === 'ready' ? `More than ${CUT} gets you through` : `${G.pts} points`, list: [...seen].slice(-5).map(([name, p]) => ({ name: `${name}, ${p}`, done: true })) };
  }
  return G;
}
// ---- Day five: the box ----
export const FRESH = [['Cherry', { c: 0xc8281f }], ['Butter', { c: 0xf2c94c }], ['Lake', { c: 0x2f77c9 }], ['Moss', { c: 0x5f8f3e }], ['Plum', { c: 0x7b3f9a }], ['Tangerine', { c: 0xf0772b }],
  ['Milk', { c: 0xf4efe4 }], ['Ink', { c: 0x20242c }], ['Sunset', { c: 0xe0406a, fade: 0xf7b23c }], ['Mint', { c: 0x7fd1b0 }], ['Rose', { c: 0xea8fa8 }], ['Shallows', { c: 0x1f5fa8, fade: 0x7fe0d0 }]];
const SHARE = ['percy', 'ione', 'dario', 'gilda', 'desta'];
// One for you, one each for your friends, and one for the kid who has been watching. G.hand, set before each step: { left, right, ok, near } this frame.
function gift() {
  const actor = createActor(), G = { id: 'gift', who: 'kid', actor, yours: false, at: 'shut', on: 5, taken: new Set(), mine: null, kids: null, hand: {}, get picking() { return G.at === 'mine' || G.at === 'kids'; }, step, hud };
  let t = 0, n = 0;
  const to = at => { G.at = at; t = 0; }, next = way => { do G.on = (G.on + way + FRESH.length) % FRESH.length; while (G.taken.has(G.on)); };
  function step(dt) {
    const out = [], H = G.hand, said = actor.step(dt); t += dt;
    if (G.at === 'shut') { if (H.ok && t > 0.4) { to('open'); out.push({ opened: true }); } }
    else if (G.at === 'open') { if (t > 1.1) { to('mine'); out.push({ who: 'dario', say: "That's... a lot of kendamas." }); } }
    else if (G.picking) {
      if (H.left || H.right) { next(H.right ? 1 : -1); out.push({ turned: true }); }
      if (H.ok && t > 0.3) { G.taken.add(G.on); if (G.at === 'mine') { G.mine = G.on; out.push({ mine: G.on }, { who: 'percy', say: 'Can we... is it okay if we...' }, { who: 'you', say: 'Take one. Everybody take one.' }); n = 0; to('share'); } else { G.kids = G.on; out.push({ kids: G.on }); to('carry'); } }
    } else if (G.at === 'share') {
      if (t > 3.4 + n * 0.55 && n < SHARE.length) { next(1 + n * 2 % 3); G.taken.add(G.on); out.push({ gets: SHARE[n++], look: G.on }); }
      if (n === SHARE.length && t > 7.2) { next(1); to('kids'); out.push({ who: 'percy', say: 'Hey. That kid has been watching all week.' }); }
    } else if (G.at === 'carry') { if (H.near && H.ok) { to('give'); out.push({ given: G.kids }, { who: 'kid', say: 'For me?' }, { who: 'you', say: "Big cup first. It's the easy one." }); } }
    else if (G.at === 'give') { if (t > 4.6) { to('tries'); n = 0; actor.play('ken_grip', ['t n'], 0); } }
    else if (G.at === 'tries') {
      const d = said.find(e => e.type === 'done');
      if (d?.ok) out.push({ won: true }); else if (d) { n++; if (n === 1) out.push({ who: 'kid', say: 'Aw.' }); if (n === 2) out.push({ who: 'you', say: 'Bend your knees a bit.' }); t = -1.6; }
      else if (!actor.busy && t > 0 && n) { actor.play('ken_grip', ['t n'], n < 2 ? 0 : -1); t = -99; }
    }
    return out;
  }
  function hud() {
    return G.at === 'shut' ? { title: 'It came', how: '{toss} to open it' } : G.picking ? { title: G.at === 'mine' ? 'Yours' : 'One for the kid', how: '{L} {R} to look\n{toss} to take it', count: FRESH[G.on][0] }
      : G.at === 'carry' ? { title: 'Give it away', how: G.hand.near ? '{toss} to hand it over' : 'Walk over to the kid' } : { title: '', how: '' };
  }
  return G;
}
export const GAMES = { film, follow, addon, free, gift, ...Object.fromEntries(Object.keys(FOES).map(id => [id, () => ken(id)])) };
