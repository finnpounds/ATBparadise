// Every kendama trick the game calls out, as the presses that do it: check.mjs lands them all with these, and the trick guide (tools/kenguide) shows them.
//
// A trick is steps with | between them, each "what way". what: 't' toss, 'f' kenflip, 'g' the grip button ('H' held a moment, 'K' kept held), 's' the stall button, 'd' the regrip button, 'p' pressure (P, Q, W: held through a swing for one, two and three turns), which in the air is a tap,
// 'b' and 'r' the right stick to the left (barrel) and right (tre flip), 'I' inward held from there on. way: where the stick is held till it lands (GO).
// So 'tgg B' is a toss and a juggle with the stick back; 't L|s n' a small cup, then the stall button.
export const GO = { n: [0, 0], L: [-1, 0], R: [1, 0], F: [0, 1], B: [0, -1], RF: [0.71, 0.71], RB: [0.71, -0.71] };
export const HOW = { 'Kenflip juggle big cup': 'fgg n', 'Kenflip juggle spike': 'fgg B', 'Kenflip swap lighthouse': 'fg F', 'Kenflip juggle late kenflip juggle big cup': 'fggfgg n', 'Swap single tap lighthouse': 'tgp F',
  'Swap double tap airplane': 'tgpp B', 'Juggle single tap big cup': 'tggp n', 'Juggle single tap lighthouse': 'tggp F', 'Single tap juggle lighthouse': 'tpgg F', 'Single tap swap spike': 'tpg B',
  'Small cup': 't L', 'Base cup': 't F', Spike: 't B', 'Ken grip moshikame': 't n|t F', 'Kenflip big cup': 'f n', 'Kenflip spike': 'f B', 'Juggle big cup': 'tgg n', 'Juggle spike': 'tgg B',
  'Juggle bird': 'tggs n', 'Double flip juggle spike': 'tgfg B', 'Juggle swap lighthouse': 'tggg F', 'Double swap lighthouse': 'tgf F', 'Triple swap lighthouse': 'tK F', 'Double swap airplane': 'tgf B',
  'Inward kenflip big cup': 'If n', 'Inward kenflip spike': 'If B', 'Inward whirlwind': 't B|If B', 'Inward swap lighthouse': 'tIg F', 'Inward swap lunar': 'tIg n', 'Inward juggle spike': 'tIgg B',
  'Juggle sara base cup': 'tgg F', 'Inward stilt': 't L|s n', 'Single tap jumping stick': 't B|fp n', 'Double tap jumping stick': 't B|fpp n',
  'Triple tap jumping stick': 't B|fppp n', '6 tap jumping stick': 't B|fpppppp n', '6 tap juggle lighthouse': 'tppppppgg F', 'Single tap lighthouse flip': 't F|fp n', 'Single tap lighthouse': 'tp F', 'Double swap spike': 'tH B', 'Inward swap spike': 'tIg B', 'Juggle lighthouse': 'tgg F',
  'Juggle lunar': 'tgg n', 'Inward juggle airplane': 'tIgg B', 'Inward 1 turn lighthouse': 'If F', 'Lunar inward flip': 't n|If n', 'Lighthouse inward flip': 't F|If n',
  'Earth turn': 't B|t B', Whirlwind: 't B|f B', 'Triple kenflip big cup': 'fff n', Bird: 's n', 'Bird, in': 't R|t B', 'Bird flip': 't R|t R', Handlestall: 't F|s n', Nightingale: 't L|s n',
  'Over the valley': 't R|t RB', 'Kenflip bird': 'fs n', 'Toss lunar': 't n|g n', 'Swap stilt': 'tgs n', 'Around Bird': 't n|t R|t L|t R|t F|t R', 'Around Lunar': 't n|g n|g L|g n|g F|g n',
  'Swap lighthouse': 'tg F', 'Swap airplane': 'tg B', 'Toss lighthouse': 't n|g F', 'Sara base cup': 't F', 'Sara big cup': 't n', 'Sara small cup': 't L', 'Kenflip sara base cup': 'f F',
  Lighthouse: 't F', Airplane: 't B', Lunar: 't n', 'Fall in': 't F|t B', 'Lunar, in': 't n|t B', '1 turn lighthouse': 'f F', '1 turn airplane': 'f B', 'Lunar flip': 't n|f n', 'Lighthouse flip': 't F|f n',
  'Inward lunar': 't L', 'Half flip inward lunar': 't n|t L', Stilt: 't n|s n', 'Stilt, in': 't R|t B', 'Lunar barrel': 't n|b n', 'Lunar tre flip': 't n|r n', 'Stilt barrel': 't R|b n', 'Lunar flip, inward lunar': 't n|f L', 'Juggle inward lunar': 'tgg L', 'Inward juggle inward lunar': 'Itgg L', 'Double lunar flip': 't n|ff n',
  'Triple lunar flip': 't n|fff n', '1-2-3 lunar flips': 't n|f n|ff n|fff n', 'Lunar flip, in': 't n|f B', 'Jumping stick': 't B|f n', 'Trade spike': 't F|g B', 'Swap spike': 'tg B', 'Juggle small cup': 'tgg L', 'Inward juggle small cup': 'tIgg L', 'Double flip juggle base cup': 'tgfg F', 'Triple flip juggle small cup': 'tgffg L', 'Swap lunar': 'tg n',
  Stuntplane: 't n', 'Fast hands ken grip': 't n|d n',
  Downspike: 't B', 'Downspike earth turn': 't B|t B', 'Downspike whirlwind': 't B|f B', 'Kenflip downspike': 'f B', 'Juggle downspike': 'tgg B', '1.5 kenflip big cup': 'fd n', 'Regrip big cup': 't n|d n', 'Regrip sara big cup': 't n|d n',
  'Regrip sara base cup': 't F|d n', '1.5 kenflip downspike': 'fd B', '1.5 juggle downspike': 'tggd B', 'Double earth turn': 't B|tt B', 'Inward earth turn': 't B|It B', 'Fast hands stuntplane': 't B|d n', 'Fast hands airplane': 't B|d n', 'Downspike, fast ken grip': 't B|d F',
  'Fast hands downspike': 't B|d n', 'Airplane, fast ken grip': 't B|d F', 'Swap downspike': 'tdg B',
  'Pressure lunar': 't n|p n', 'Pressure inward lunar': 't L|p n', 'Pressure lighthouse': 't F|p n', 'Pressure airplane': 't B|p n', 'Pressure stilt': 't R|p n', 'Pressure sara big cup': 't n|p B', 'Pressure big cup': 't n|p n', 'Pressure base cup': 't F|p n',
  'Pressure spike': 't B|p n', 'Pressure stuntplane': 't B|p n', 'Pressure downspike': 't n|p B', 'Lunar hop': 't n|t n',
  // '.' is a wait for the ken to be caught, '!' starts the next step the moment this one lands.
  'Swing spike': 'p B', 'Swing big cup': 'p n', 'Swing airplane': 'p B', 'Swing lunar': 'p n', 'Swing stilt': 'p R', 'Swing inward lunar': 'p L', 'Swing 1 turn lighthouse': 'p F', 'Swing 1 turn airplane': 'P B', 'Swing 1 turn stilt': 'P R', 'Swing 1 turn lunar': 'P n',
  'Swing 2 turn lighthouse': 'P F', 'Swing 2 turn airplane': 'Q B', 'Swing 3 turn airplane': 'W B', 'Swing 2 turn lunar': 'Q n', 'Swing 2 turn spike': 'P B', 'Swing swap spike': 'pg B', 'Swing juggle lunar': 'pgg n', 'Swing triple tap airplane': 'pppp B', 'Swing juggle spike': 'pgg B', 'Swing downspike': 'p B',
  'Insta lighthouse flip': 't F!|f n', 'Insta lunar flip': 't n!|f n', 'Insta fall in': 't F!|t B', 'Insta trade spike': 't F!|g B', 'Kenflip late kenflip spike': 'f.f B', 'Juggle late kenflip spike': 'tggf B', 'Juggle double late kenflip spike': 'tggff B', 'Juggle triple late kenflip spike': 'tggfff B',
  'Juggle late kenflip late kenflip spike': 'tggf.f B', 'Swing triple tap swap juggle triple late kenflip juggle swap triple tap swap juggle handlestall': 'ppppgggfffgggpppgggs F',
  'Juggle ghost lighthouse': 'tggt F', 'Juggle ghost juggle spike': 'tggtg B', 'Juggle ghost stuntplane': 'tggt L', Moshikame: 't n|t F', 'Stuntplane flip': 't n|f n', 'Double stuntplane flip': 't n|ff n', 'Fast hands penguin grip': 't n|d B', 'Penguin, fast hands ken grip': 't n|d B|d n' };

export const PRESS = { t: { toss: true }, f: { flip: true }, g: { alt: true }, H: { alt: true }, K: { alt: true }, s: { stall: true }, d: { down: true }, p: { press: true }, P: { press: true }, Q: { press: true }, W: { press: true }, b: { flip: true, trick: 'barrel' }, r: { flip: true, trick: 'tre' } };
const LONG = { H: 0.24, K: 0.5, P: 0.45, Q: 0.61, W: 0.78 };                  // seconds those are held
// One step of a trick, for a game g of kendama.js: go(input) is called for every frame of dt seconds until it has landed and sat for `after` seconds.
export function play(step, g, go, dt, after = 0.8) {
  const [what, way0 = 'n'] = step.split(' '), [x, y] = GO[way0.replace('!', '')];
  let inward = false, first = true;
  for (const b of what) {
    if (b === '.') { for (let n = 0; n < 3 / dt && (g.next || g.other || g.todo.length || g.flip > 0 || g.asked || !g.did.at(-1)?.flip); n++) go({ x, y }); first = true; continue; }
    if (b === 'I') { inward = true; continue; }
    if (!first) for (let i = 0; i < (b === 'f' ? 2 : 7) / 60 / dt - 1e-6; i++) go({ x, y, inward });
    for (let t = 0; t < (LONG[b] ?? dt); t += dt) go({ x, y, inward, ...PRESS[b], button: b });
    go({ x, y, inward }); first = false;
  }
  for (let i = 0; i < 0.15 / dt && g.phase === 'rest' && g.queued >= 0; i++) go({ x, y });      // pressed right as it landed: the stall is touched, or the tama sits, before it goes again
  for (let i = 0; i < 7 / dt && (g.phase === 'fly' || g.phase === 'swing'); i++) go({ x, y });
  if (way0.endsWith('!')) return;
  for (let t = 0; t < after; t += dt) go({});
}
