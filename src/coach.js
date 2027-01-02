// Learning a new thing by doing it (Finn, 2027-01-01: "I think the tutorial portions might be lacking"). Until now the first go on skis, a board, a horse or a motor boat put every control there is
// into one paragraph for ten seconds. Here it is one control at a time, at the foot of the picture with its button drawn (howto.js draws it), at a moment you can use it, and it stays until you have done it.
// Whatever you do unasked counts as known and is never brought up. Left alone, a line goes after a while, and comes again on a later go, a few times at most. Rules only, no page: check.mjs runs them.
export const MOST = 14, REST = 1.2, NICE = 0.8, AGO = 4, TIMES = 3;      // s a line stays if it is not done; s between two; s the tick shows; new lines on one go; goes it is offered on (all guesses)

const abs = Math.abs, by = (pad, keys, touch) => ({ pad, keys, touch });
const swap = { id: 'swap', words: by('Hold [D-pad ▶] to change what you ride', 'Hold [Tab] to change what you ride', 'Hold [Bag] to change what you ride'), when: m => m.canSwap && m.v > 3, done: m => m.swap };      // (hotswap.js)
// { id, words, when(m, w): there is a use for it now, done(m, w): it is being done, secs: for how long in all }. m: what is ridden, as its own file keeps it, with `v` (m/s) and `pad`; w: notes of this go.
export const COACH = {
  bike: [
    { id: 'keep', words: by('Tap [✕] [✕] and let go: your legs keep going'), when: m => m.pad && m.easy && m.held > 6, done: m => m.cruise, secs: 1 },
  ],
  ski: [
    { id: 'go', words: by('[✕] to push off', '[W] to push off', 'Stick up to push off'), when: m => m.v < 3, done: m => m.s.skate > 0.3, secs: 0.4 },
    { id: 'turn', words: by('[L stick] turns you', '[A] [D] turn you', 'The stick turns you'), when: m => m.v > 2, done: m => m.s.grounded && abs(m.s.lean) > 0.15, secs: 0.8 },
    { id: 'stop', words: by('All of [R2] to stop', '[S] to stop', '[Stop] to stop'), when: m => m.v > 4, done: m => m.s.grounded && !m.s.press && (abs(m.s.swing) > 1 || m.s.wedge > 0.5), secs: 0.3 },
    { id: 'tuck', words: by('Hold [L2] to tuck: faster', 'Keep [W] held to tuck: faster', 'Stick up to tuck: faster'), when: m => m.v > 6, done: m => m.s.tuck > 0.5, secs: 1 },
    swap,
    { id: 'jump', words: by('[◯] to jump', 'Hold [Space], then let go to jump', 'Hold [Jump], then let go to jump'), when: m => m.v > 4, done: m => !m.s.grounded && m.s.popped },
    { id: 'slide', words: by('A little of [R2] slides the skis', 'Tap [J] or [L] to slide the skis'), when: m => !m.touch && m.v > 6, done: m => m.s.grounded && !m.s.press && abs(m.s.swing) > 0.3, secs: 0.3 },
    { id: 'butter', words: by('Hold [L1] or [R1] to ride on the tails or the tips', 'Hold [Q] or [E] to ride on the tails or the tips', 'Hold [Tail] or [Nose] to ride on the tails or the tips'), when: m => m.v > 5, done: m => m.s.press && !m.s.press.over, secs: 0.6 },
    { id: 'rail', words: by('On a rail, flick [L stick] to swap round', 'On a rail, tap [A] or [D] to swap round', 'On a rail, flick the stick to swap round'), when: m => !!m.s.rail, done: m => m.s.rail?.bits.some(b => /swap/.test(b)) },
    { id: 'weight', words: by('[L stick] forward into a turn, back out of it', '', 'Stick forward into a turn, back out of it'), when: m => (m.pad || m.touch) && m.v > 7 && m.s.carve > 0.5, done: m => m.s.tails > 0.5 },
  ],
  board: [
    { id: 'push', words: by('[✕] to push', '[Space] to push', '[Push] to push'), when: m => m.v < 3, done: m => m.s.pushT > 0, secs: 0.3 },
    { id: 'lean', words: by('[L stick] leans it round', '[A] [D] lean it round', 'The stick leans it round'), when: m => m.v > 2, done: m => abs(m.s.lean) > 0.12, secs: 0.8 },
    { id: 'foot', words: by('Hold [□] to drag a foot and slow down', 'Hold [S] to drag a foot and slow down', 'Hold [Foot] to drag a foot and slow down'), when: m => m.v > 3.5, done: m => m.s.foot > 0.4, secs: 0.5 },
    { id: 'tuck', words: by('Hold [L2] to tuck: faster', 'Hold [W] to tuck: faster', 'Stick up to tuck: faster'), when: m => m.v > 5, done: m => m.s.tuck > 0.5, secs: 1 },
    { id: 'slide', words: by('[R2] slides it: a big slide slows you down', '[J] or [L] slides it: a big slide slows you down', '[Slide ◀] [Slide ▶] slide it, and slow you down'), when: m => m.v > 6, done: m => m.s.out, secs: 0.3 },
    swap,
    { id: 'ollie', words: by('[◯] to ollie', 'Hold [K], then let go to ollie', 'Hold [Ollie], then let go'), when: m => m.v > 2.5, done: m => m.s.air && m.s.trick?.pop },
    { id: 'press', words: by('Hold [L1] or [R1]: up on the tail or the nose', 'Hold [Z] or [X]: up on the tail or the nose'), when: m => !m.touch && m.v > 5 && m.v < 11, done: m => abs(m.s.press) > 0.5, secs: 0.5 },
    { id: 'glove', words: by('Tucked, [✕] puts a glove down: a harder corner'), when: m => m.pad && m.v > 7, done: m => m.s.glove > 0.5, secs: 0.4 },
    { id: 'body', words: by('[R stick] turns your shoulders, and the carve with them'), when: m => m.pad && m.v > 5, done: m => abs(m.look) > 0.5, secs: 0.6 },
  ],
  horse: [
    { id: 'go', words: by('[L stick] goes where you point it', '[W] [A] [S] [D] go where you look', 'The stick goes where you point it'), done: m => m.v > 1.5, secs: 0.8 },
    { id: 'run', words: by('Hold [L1] to gallop', 'Hold [Shift] to gallop', 'Hold [Gallop] to gallop'), when: m => m.v > 2, done: m => m.s.gait === 'gallop', secs: 1 },
    { id: 'jump', words: by('[✕] to jump', '[Space] to jump', '[Jump] to jump'), when: m => m.v > 2, done: m => !m.s.grounded && m.s.jumps > 0 && !m.s.itself },
    { id: 'flip', words: by('[✕] [✕] and your horse flips', '[Space] twice and your horse flips', '[Jump] twice and your horse flips'), when: m => m.v > 3, done: m => m.s.flipT > 0 },
    { id: 'drift', words: by('At a gallop, hold [L2] and steer to drift', 'At a gallop, hold [Q] and steer to drift', 'At a gallop, hold [Drift] and steer'), when: m => m.v > 7, done: m => m.s.drift, secs: 0.8 },
    { id: 'stomp', words: by('Jump, then [◯] to stomp', 'Jump, then [C] to stomp', 'Jump, then [Stomp]'), when: m => m.v > 2, done: m => m.s.stomp },
    { id: 'rear', words: by('[□] to rear up', '[F] to rear up', '[Rear / 360] to rear up'), when: m => m.s.grounded, done: m => m.s.rear > 0.5, secs: 0.2 },
  ],
  motor: [
    { id: 'go', words: by('[R2] to go', '[W] to go', 'Stick up to go'), when: m => m.v < 3, done: m => m.s.throttle > 0.3, secs: 0.6 },
    { id: 'steer', words: by('[L stick] steers', '[A] [D] steer', 'The stick steers'), when: m => m.v > 1.5, done: m => m.v > 1 && abs(m.s.yawRate) > 0.12, secs: 0.8 },
    { id: 'back', words: by('[L2] slows, then backs up', '[S] slows, then backs up', 'Stick down slows, then backs up'), when: m => m.v > 3, done: m => m.s.throttle < -0.2, secs: 0.5 },
    { id: 'hop', words: by('[◯] to hop', '[Space] to hop', '[Hop] to hop'), when: m => m.s.kind === 'jetski' && m.v > 4, done: m => m.s.kind === 'jetski' && m.s.up > 0.3 },
  ],
};

// knows(): { 'ski.turn': 1 }, told(): { 'coach:ski.turn': goes }, both kept in the save. Each frame gives { line, done } or null: the line to show, done while its tick is up.
// kind: a key of COACH, or '' for none of them. quiet: nothing else is being said. It watches what you do whether it may speak or not.
export function createCoach({ knows, told, lines = COACH }) {
  let was = '', now = null, t = 0, rest = 0, nice = 0, n = 0, acc = {}, over = new Set(), w = {};
  return (dt, kind, m, quiet) => {
    if (kind !== was) { was = kind; now = null; t = nice = n = 0; rest = REST; acc = {}; over = new Set(); w = {}; }
    if (!kind) return null;
    for (const l of lines[kind]) {
      const key = `${kind}.${l.id}`; if (knows()[key] || !l.done(m, w)) continue;
      acc[l.id] = (acc[l.id] ?? 0) + dt; if (acc[l.id] >= (l.secs ?? 0)) { knows()[key] = 1; if (l === now) nice = NICE; }
    }
    if (nice > 0) { if ((nice -= dt) > 0) return quiet ? { line: now, done: true } : null; now = null; rest = REST; }
    if (now) { if (!quiet) return null; if ((t -= dt) > 0) return { line: now, done: false }; over.add(now.id); now = null; rest = REST; }
    if (!quiet || (rest -= dt) > 0 || n >= AGO) return null;
    now = lines[kind].find(l => { const key = `${kind}.${l.id}`; return !knows()[key] && !over.has(l.id) && (told()[`coach:${key}`] ?? 0) < TIMES && (!l.when || l.when(m, w)); }) ?? null;
    if (!now) return null;
    const key = `coach:${kind}.${now.id}`; told()[key] = (told()[key] ?? 0) + 1; t = MOST; n++;
    return { line: now, done: false };
  };
}

// A save from before this: what the old paragraph had told somebody, and they have ridden since, is known. Once.
export function coachSeeds(s) {
  const k = s.knows ??= {}; if (k.coach) return; k.coach = 1;
  const has = (kind, ...ids) => ids.forEach(id => { k[`${kind}.${id}`] = 1; });
  if (k.keep) has('bike', 'keep');
  if (s.ski?.runs > 2) has('ski', 'go', 'turn', 'stop', 'tuck', 'jump');
  if (s.skate && !s.skate.fresh) has('board', 'push', 'lean', 'foot', 'tuck', 'slide');
  if (s.horse?.rides > 1) has('horse', 'go', 'run', 'jump');
  if (Object.values(s.boats?.told ?? {}).some(n => n > 1)) has('motor', 'go', 'steer', 'back');
}

// The first ride's lessons in Explore (story.js LESSONS): what to press now, up until the lesson is done. ev: what main.js has counted; v: m/s.
export function firstRide(id, ev, v, using, { fast = false, cruise = false, onFoot = false, far = 0 } = {}) {
  const on = (pad, keys, touch) => using === 'pad' ? pad : using === 'touch' ? touch : keys;
  if (id === 'ride') return v < 2 ? on('Hold [✕] to pedal', 'Hold [W] to pedal', 'Push the stick up to pedal') : on('[L stick] steers', '[A] [D] steer', 'The stick steers');
  if (id === 'keep') return cruise ? 'Hands off: your legs keep going' : 'Tap [✕] [✕] and let go';
  if (id === 'stand') return `Keep pedaling, and hold ${on('[□]', '[Shift]', '[Pump]')} to stand`;
  if (id === 'pump') return `Tap ${on('[□]', '[Shift]', '[Pump]')} as you roll`;
  if (id === 'hop') return on('[◯] to hop', '[Space] to hop', 'Slide [Pump] up to hop');
  if (id === 'stop') return ev.stops ? '' : fast ? on('[L2] is the front brake, [R2] the rear: squeeze both', 'Hold [S] to brake', 'Hold [Front] and [Rear] to brake') : 'Get some speed first';
  if (id === 'off') return onFoot ? far > 3 ? 'Walk back to the bike' : '' : v > 1 ? 'Roll to a stop' : `${on('[△]', '[Enter]', '[Act]')} gets you off`;      // (beside it, the button's own line says it)
  return '';
}

// A how-to written in words, with its buttons marked to be drawn: 'Tap Cross twice' is 'Tap [✕] twice'. Only what can't be an ordinary word: a lone A has to have D by it, and a touch button a small letter before it.
const SIGN = { Cross: '✕', Circle: '◯', Square: '□', Triangle: '△', 'left stick': 'L stick', 'the stick': 'L stick', 'right stick': 'R stick' };
export function marked(text, using) {
  if (using === 'pad') return text.replace(/\b(Cross|Circle|Square|Triangle|(?:the )?left stick|(?:the )?right stick|the stick|[LR][123]|Options|Create)\b/g, b => `[${SIGN[b.replace(/^the (?=left|right)/, '')] ?? b}]`);
  if (using === 'touch') return text.replace(/(?<=[a-z,(] ?)\b(Off bike|Pump|Lean|Front|Rear|Foot|Hop|Act|Bag|Toss|Grip|Stall)\b/g, '[$1]');
  return text.replace(/\bA (or|and) D\b/g, '[A] $1 [D]').replace(/\((I)\)|(?<=, )(A)(?=, )/g, (q, i, a) => i ? '([I])' : `[${a}]`).replace(/(?<!\[)\b(Space|Shift|Enter|Tab|Esc|[B-HJ-Z])\b(?![’'\]])/g, '[$1]');
}
