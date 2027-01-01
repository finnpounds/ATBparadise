// The games off the bike, played with the friends on your ride (Finn, 2026-12-21: "Definitely add number 3, play the games with
// friends"). The rules only, no rendering and no network, so check.mjs can play them. One referee runs on the host's device
// (party.js): everyone's moves come to hear(), and after each one the whole state S goes out to everyone through tell(). The
// drawing and the playing are activities.js's (friendGame and what is under it), which only ever follows S.
//
// Disc golf: one group on one course, a throw at a time: honours on the tee, then whoever is farthest out.
// Kendama: KEN, by the rules kendama players use (docs/kendama.md says whose they are). Whoever has the set gets one try to land a
//   line and put it down; the set goes round, landed or not. Everyone else has three tries to match it. Out of tries it is a letter;
//   on the last letter, with a prove-it left, a call: the setter has one go at their own line, and if they miss it no letter is
//   given. In a game without prove-its the last letter has a fourth try. All of that is Finn's (2026-12-31). Spell the word and you're out; the last one in wins. No line is set twice in a game.
// Cans: everyone at once at the same cans with the same slingshot or gun, a minute, most cans down wins. A can is whoever's
//   stone the host hears of first; with all of them down they are stood back up.
export const LOBBY = 45;                         // seconds friends have to say they're in
export const IDLE = { disc: 90, dama: 60 };      // seconds a turn may take before it is passed over
export const CHOOSE = 20;                        // seconds to call a prove-it before the letter is taken
export const PROVES = [1, 0, 2, 3];              // prove-its each to pick from, the usual one first
export const onLast = (S, id) => S.letters[id] === S.word.length - 1, triesAt = (S, id) => onLast(S, id) && !S.proves ? 4 : 3;
export const OVER_PAR = 4;                       // a hole is picked up at this many over par
export const ROUND = 60, COUNT = 3, RESTAND = 1.2;   // cans: the round, the count in, and how long until they are stood back up
export const SET_MAX = 6;                        // moves in a set at most
export const NAMES = { disc: 'Disc golf', dama: 'Kendama', cans: 'Cans' };
const LAPSES = 2;                                // turns timed out in a row before a player is taken out of the game

export const clean = (s, n = 14) => String(s ?? '').replace(/[<>&"]/g, '').slice(0, n) || 'Rider';
export const lineKey = names => names.join(' > ');
// The dice of one kendama turn: the same on every device from the same seed, so friends watch what really happened.
export function seeded(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
// What a kendama player's last moves come to: ev the events of this frame, names the line so far (kendama.js). { a: 'set' |
// 'made' | 'miss', names }, or nothing yet; busy: a move landed; used: put down a line already set this game.
export function judgeLine(S, names, ev) {
  let busy = false;
  const set = line => S.used.includes(lineKey(line.slice(0, SET_MAX))) ? { used: true } : { a: 'set', names: line.slice(0, SET_MAX) };
  for (const e of ev) {
    if (e.type === 'miss') return { a: 'miss' };
    if (e.type === 'land') {
      busy = true;
      const i = names.findIndex((n, i) => n !== S.set?.[i]);
      if (S.set && i >= 0) return { a: 'miss', wrong: `That was ${names[i].toLowerCase()}, not ${(S.set[i] ?? 'the line').toLowerCase()}.` };
      if (S.set && names.length === S.set.length) return { a: 'made' };
      if (!S.set && names.length === SET_MAX) return set(names);
    }
    if (e.type === 'lineEnd' && e.clean) return S.set ? { a: 'miss', wrong: 'Put down before the line was done.' } : set(e.names);
  }
  return { busy };
}
const num = v => Number.isFinite(v);

// tell(S): the state, to everyone. name(id): a rider's name. riders(): how many are on the ride. holes(course): its holes
// ({ tee, basket, par }). wind(hole): the wind there now.
export function createReferee({ tell, name, riders, holes, wind = () => [0, 0], rand = Math.random }) {
  let S = null, idle = 0, clock = 0, restand = 0, passed = new Set(), lapses = {}, games = 0;
  const has = id => S.players.some(p => p.id === id);
  const each = f => Object.fromEntries(S.players.map(p => [p.id, f(p)]));
  const send = () => { if (S.game === 'cans') S.t = clock; tell(S); };
  // A new turn (or a new hole): seq says so to everyone, did what the last one came to.
  const turn = did => { S.seq++; S.did = did; S.seed = Math.floor(rand() * 2 ** 31); idle = 0; };

  function finish(why = null) {
    S.phase = 'over'; S.why = why; S.did = null; S.seq++;
    const best = { disc: id => -S.score[id].reduce((a, b) => a + b, 0), dama: id => -S.letters[id], cans: id => S.hits[id] }[S.game];
    const top = Math.max(...S.players.map(p => best(p.id)));
    S.winners = why ? [] : S.players.filter(p => best(p.id) === top).map(p => p.id);
    send();
    S = null;
  }
  function begin() {
    if (S.players.length < 2) { S.phase = 'over'; S.why = 'nobody'; S.winners = []; send(); S = null; return; }
    S.phase = 'play'; lapses = {};
    if (S.game === 'disc') {
      Object.assign(S, { hole: -1, score: each(() => []), order: S.players.map(p => p.id) });
      nextHole(null);
    } else if (S.game === 'dama') {
      Object.assign(S, { letters: each(() => 0), left: each(() => S.proves), setter: S.players[0].id, turn: S.players[0].id, step: 'set', tries: 1, set: null, todo: [], used: [],
        tally: each(() => ({ set: 0, matched: 0, first: 0, missed: 0, given: 0, called: 0, saved: 0, asked: 0, proved: 0 })) });
      turn(null); send();
    } else {
      Object.assign(S, { hits: each(() => 0), wave: 0, down: {} });
      clock = ROUND + COUNT; restand = 0; turn(null); send();
    }
  }

  // ---- Disc golf ----
  const hole = () => holes(S.course)[S.hole];
  function nextHole(did) {
    // Honours: the best score on the hole just played throws first, ties as they were.
    if (S.hole >= 0) S.order = S.order.map((id, i) => [id, i]).sort((a, b) => S.score[a[0]].at(-1) - S.score[b[0]].at(-1) || a[1] - b[1]).map(o => o[0]);
    if (++S.hole >= S.count) return finish();
    const h = hole();
    Object.assign(S, { throws: each(() => 0), lie: each(() => [...h.tee]), in: {}, wind: wind(h) });
    nextThrow(did);
  }
  function nextThrow(did) {
    const left = S.order.filter(id => !S.in[id]), h = hole(), far = id => Math.hypot(S.lie[id][0] - h.basket[0], S.lie[id][1] - h.basket[1]);
    if (!left.length) return nextHole(did);
    S.turn = left.find(id => !S.throws[id]) ?? left.reduce((a, b) => far(b) > far(a) ? b : a);
    turn(did); send();
  }
  function holed(id, n, what) { S.in[id] = true; S.throws[id] = n; S.score[id].push(n); nextThrow({ id, what, n, hole: S.hole }); }

  // ---- Kendama ----
  const alive = () => S.players.map(p => p.id).filter(id => S.letters[id] < S.word.length);
  const after = id => { const all = S.players.map(p => p.id), i = all.indexOf(id), up = alive(); return [...all.slice(i + 1), ...all.slice(0, i)].filter(p => up.includes(p)); };
  // step: what the player up is doing: 'set' (one try), 'try' (S.tries left), 'choose' (a prove-it, or the letter) or 'prove' (the setter's one go).
  const up = (id, step, tries) => { S.turn = id; S.step = step; S.tries = tries; };
  let heir = null;                                 // whose set it is next, when whoever had it has gone in the middle of a line
  const toSet = id => { S.setter = id; S.set = null; heir = null; up(id, 'set', 1); }, passSet = () => toSet(alive().includes(heir) ? heir : after(S.setter)[0]);
  function tried(did) {                            // the player at the head of the line is done with it
    S.todo.shift();
    if (alive().length < 2) return finish();
    if (S.todo.length) up(S.todo[0], 'try', triesAt(S, S.todo[0])); else passSet();
    turn(did); send();
  }
  function letter(id, more) {
    S.letters[id]++; S.tally[S.setter].given++;
    tried({ id, what: S.letters[id] >= S.word.length ? 'out' : 'miss', ...more });
  }
  function miss(id) {
    if (S.step === 'set') { toSet(after(id)[0]); turn({ id, what: 'pass' }); }
    else if (S.step === 'prove') { const by = S.todo[0]; S.tally[by].saved++; return tried({ id, what: 'unproven', by }); }
    else if (S.step === 'choose') return letter(id);
    else {
      S.tally[id].missed++;
      if (--S.tries > 0) turn({ id, what: 'again' });
      else if (S.left[id] > 0 && onLast(S, id)) { up(id, 'choose', 0); turn({ id, what: 'spent' }); }
      else return letter(id);
    }
    send();
  }

  function leave(id) {
    if (!S || !has(id)) return;
    if (S.phase === 'lobby') {
      if (id === S.by) { S.phase = 'over'; S.why = 'off'; S.winners = []; send(); S = null; return; }
      S.players = S.players.filter(p => p.id !== id); passed.add(id); send(); return;
    }
    const isUp = S.turn === id, next = S.game === 'dama' ? after(id)[0] : null;
    S.players = S.players.filter(p => p.id !== id);
    if (S.players.length < 2) return finish('left');
    if (S.game === 'disc') { S.order = S.order.filter(p => p !== id); if (isUp) nextThrow({ id, what: 'left' }); else if (S.order.every(p => S.in[p])) nextHole(null); else send(); return; }
    if (S.game === 'dama') {
      if (alive().length < 2) return finish();
      const asked = S.step === 'prove', line = S.todo[0];
      if (asked && isUp && line) S.left[line]++;                      // the one who should have proved it has gone: the call is given back
      if (S.setter === id) S.setter = heir = next;
      S.todo = S.todo.filter(p => p !== id && p !== S.setter);        // (whoever has the set now owes nothing on the line)
      if (isUp && !S.set) toSet(S.setter);
      else if (S.set && (isUp || asked || line !== S.todo[0])) { if (S.todo.length) up(S.todo[0], 'try', triesAt(S, S.todo[0])); else passSet(); }
      else return send();
      turn({ id, what: 'left' });
    }
    send();
  }
  const full = () => { if (S && S.phase === 'lobby' && S.players.length + passed.size >= riders()) begin(); };

  return {
    get S() { return S; },
    // Everything a player can say. Anything out of turn, or about another game, is let go by.
    hear(id, m) {
      if (m.a === 'open') {
        if (S || !NAMES[m.game]) return false;
        if (m.game === 'disc' && !(holes(m.course)?.length >= m.count && m.count > 0)) return false;
        if (m.game === 'cans' && !(m.range?.cans?.length > 0)) return false;
        passed = new Set();
        S = { id: `${++games}-${Math.floor(rand() * 1e9)}`, game: m.game, phase: 'lobby', by: id, seq: 0, players: [{ id, name: clean(name(id)) }],
          course: m.course, count: m.count, word: ['KEN', 'KENDAMA'].includes(m.word) ? m.word : 'KEN', proves: PROVES.includes(m.proves) ? m.proves : PROVES[0], at: m.at, range: m.range, sling: m.sling };
        idle = 0; send(); full();
        return true;
      }
      if (!S || m.id !== S.id) return false;
      if (m.a === 'leave') { leave(id); return true; }
      if (S.phase === 'lobby') {
        if (m.a === 'join' && !has(id)) { passed.delete(id); S.players.push({ id, name: clean(name(id)) }); send(); full(); }
        else if (m.a === 'pass' && !has(id)) { passed.add(id); full(); }
        else if (m.a === 'start' && id === S.by) begin();
        return true;
      }
      if (S.game === 'cans') {
        if (m.a !== 'hit' || !has(id) || m.wave !== S.wave || clock > ROUND || S.down[m.i] || !S.range.cans[m.i]) return false;
        S.down[m.i] = id; S.hits[id]++;
        if (Object.keys(S.down).length === S.range.cans.length) restand = RESTAND;
        send();
        return true;
      }
      if (id !== S.turn || m.seq !== S.seq) return false;
      if (m.a === 'busy') { idle = 0; return true; }        // a disc in the air, a line being landed: not asleep
      lapses[id] = 0;
      if (S.game === 'disc') {
        const n = S.throws[id];
        if (m.a === 'lie' && num(m.x) && num(m.z) && m.n > n) {
          S.throws[id] = m.n; S.lie[id] = [m.x, m.z];
          if (m.n >= hole().par + OVER_PAR) holed(id, hole().par + OVER_PAR, 'up');
          else nextThrow({ id, what: 'lie', n: m.n });
        } else if (m.a === 'in' && m.n > n) holed(id, Math.min(m.n, hole().par + OVER_PAR), 'in');
        else return false;
        return true;
      }
      if (m.a === 'set' && S.step === 'set') {
        const names = Array.isArray(m.names) ? m.names.slice(0, SET_MAX).map(s => clean(s, 40)) : [];
        if (!names.length || S.used.includes(lineKey(names))) return false;
        S.set = names; S.used.push(lineKey(names)); S.tally[id].set++;
        S.todo = after(id); up(S.todo[0], 'try', triesAt(S, S.todo[0]));
        turn({ id, what: 'set' }); send();
      } else if (m.a === 'made' && S.step === 'try') { S.tally[id].matched++; if (S.tries === triesAt(S, id)) S.tally[id].first++; tried({ id, what: 'made' }); }
      else if (m.a === 'made' && S.step === 'prove') { S.tally[id].proved++; letter(S.todo[0], { by: id }); }
      else if (m.a === 'prove' && S.step === 'choose') { S.left[id]--; S.tally[id].called++; S.tally[S.setter].asked++; up(S.setter, 'prove', 1); turn({ id, what: 'called' }); send(); }
      else if (m.a === 'miss') miss(id);
      else return false;
      return true;
    },
    gone(id) { passed.delete(id); leave(id); full(); },       // off the ride altogether
    again() { if (S) send(); },                               // for someone who has just joined the ride
    // The clocks: the wait for friends, a turn nobody is taking, the cans' minute.
    tick(dt) {
      if (!S) return;
      idle += dt;
      if (S.phase === 'lobby') { if (idle > LOBBY) begin(); return; }
      if (S.game === 'cans') {
        clock -= dt;
        if (restand > 0 && (restand -= dt) <= 0) { S.wave++; S.down = {}; send(); }
        if (clock < -0.6) finish();                           // a moment for the last stones to be heard of
        return;
      }
      if (idle < (S.step === 'choose' ? CHOOSE : IDLE[S.game])) return;
      const id = S.turn;
      idle = 0;
      if (S.step === 'choose') return miss(id);                // the letter it is: they had their tries
      if ((lapses[id] = (lapses[id] ?? 0) + 1) >= LAPSES) return leave(id);
      if (S.game === 'disc') holed(id, hole().par + OVER_PAR, 'up'); else miss(id);
    },
  };
}
