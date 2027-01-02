// One tree of skills for everybody, and three abilities, one of them on your button. Numbers only; skills.js is the screen, main.js and guns.js do what they say.
// It was three classes once; Finn, 2027-01-02: "merge all skill trees into one", "make it so you can select ability". Each ability still has three branches that lean its way, but all nine are yours.
// Changing your mind costs nothing: the ability and the points can be changed at any time.
import { clamp } from './planet.js';

// A branch is two skills of three steps and one that ends it, which opens once four points are in the branch.
const S = (id, name, what, most = 3) => ({ id, name, what, most });
export const ABILITIES = [
  { id: 'deadeye', tint: 0x6fd6ff, ability: 'Long Blink', does: 'Everything slows down. You do not.', secs: 5, rest: 26, tree: [
    ['Glass', S('crit', 'Steady hand', 'Crits hit 12% harder a step'), S('charge', 'Fast glass', 'Scopes charge and bolts work 14% faster a step'), S('noon', 'High noon', 'A quickscope hits twice as hard', 1)],
    ['Nerve', S('cold', 'Cold blood', 'Scrap one and hit 8% harder a step for 4 seconds'), S('blink', 'Deep breath', 'Long Blink lasts 1 second longer a step'), S('bounce', 'Trick shot', 'Every crit bounces into one more robot', 1)],
    ['Feet', S('swift', 'Light boots', 'Run and ride rails 6% faster a step'), S('air', 'Air rifle', 'Hit 9% harder a step while off the ground'), S('again', 'One more', 'A crit that scraps somebody gives back 3 seconds of Long Blink', 1)]] },
  { id: 'tinker', tint: 0xffc83c, ability: 'Pet Project', does: 'Throws down a little turret that shoots for you.', secs: 14, rest: 24, tree: [
    ['Workshop', S('barrel', 'Bigger barrel', 'The turret hits 25% harder a step'), S('lead', 'Longer lead', 'It lasts 3 seconds longer a step'), S('two', 'Two of them', 'There are two', 1)],
    ['Kitchen', S('coat', 'Spare parts', '12 more health and shield a step'), S('soup', 'Warm soup', 'Near a turret you heal 4 a second a step'), S('post', 'Rocket post', 'Turrets fire rockets as well', 1)],
    ['Attic', S('luck', 'Good eye', 'Better finds, 15% a step'), S('purse', 'Deep pockets', '10% more embers a step'), S('spring', 'Clockwork', 'Everything you scrap winds the ability on by a second', 1)]] },
  { id: 'hothead', tint: 0xff6b4a, ability: 'Both Hands', does: 'Two of whatever gun you are holding.', secs: 8, rest: 28, tree: [
    ['Hands', S('rate', 'Loose grip', 'Every gun is 5% faster a step'), S('temper', 'Long temper', 'Both Hands lasts 1.5 seconds longer a step'), S('more', 'And another', 'Scrapping somebody makes Both Hands last a second longer', 1)],
    ['Noise', S('blast', 'Louder', 'Blasts hit 12% harder a step'), S('close', 'Close talker', 'Hit 9% harder a step at arm’s length'), S('boom', 'Pass it on', 'Robots you scrap blow up', 1)],
    ['Skin', S('skin', 'Thick skin', 'You are hurt 7% less a step'), S('eat', 'Bolt eater', 'Embers heal half as much again a step'), S('wind', 'Second wind', 'Once a minute, what would have flattened you goes off in their faces instead', 1)]] },
];
export const OPEN = 4, TOP = 30, need = l => 40 + 18 * (l - 1);      // need: what it takes to get from level l to the next
export const TREE = ABILITIES.flatMap(a => a.tree.map(branch => ({ a, branch }))), ALL = TREE.flatMap(t => t.branch.slice(1));
// you.cls: the ability on your button
export const you = { cls: ABILITIES[0], level: 1, xp: 0, ranks: {}, left: 0, on: 0, on0: 1, wait: 0, wind: 0 };
// What it all adds up to. Everything else only ever reads this.
export const buff = {}; const rank = id => you.ranks[id] ?? 0;
export const extra = { shield: 0, clock: 0, luck: 0, glass: 0 };    // from the shops
export function tally() {
  const r = rank; you.left = you.level - 1 - ALL.reduce((n, s) => n + r(s.id), 0);
  return Object.assign(buff, { power: 1 + 0.03 * (you.level - 1), crit: 0.12 * r('crit'), charge: 1 + 0.14 * r('charge'), noon: r('noon'), cold: 0.08 * r('cold'), bounce: r('bounce'), swift: 1 + 0.06 * r('swift'), air: 0.09 * r('air'), again: r('again'), barrel: 1 + 0.25 * r('barrel'), two: r('two'), coat: 12 * r('coat'), soup: 4 * r('soup'), post: r('post'), luck: (1 + 0.15 * r('luck')) * (1 + 0.2 * extra.luck), purse: 1 + 0.1 * r('purse'), spring: r('spring'), rate: 1 + 0.05 * r('rate'), more: r('more'), blast: 1 + 0.12 * r('blast'), close: 0.09 * r('close'), boom: r('boom'), skin: 1 - 0.07 * r('skin'), eat: 1 + 0.5 * r('eat'), wind: r('wind'), shield: 1 + 0.2 * extra.shield, quick: 0.38 + 0.08 * extra.glass,
    secs: you.cls.secs + { deadeye: r('blink'), tinker: 3 * r('lead'), hothead: 1.5 * r('temper') }[you.cls.id], rest: you.cls.rest * (1 - 0.13 * extra.clock) });
}
export const spent = branch => branch.slice(1).reduce((n, s) => n + (you.ranks[s.id] ?? 0), 0);
export const can = (branch, s) => you.left > 0 && (you.ranks[s.id] ?? 0) < s.most && (s.most > 1 || spent(branch) >= OPEN);
export function learn(branch, s) { if (!can(branch, s)) return false; you.ranks[s.id] = (you.ranks[s.id] ?? 0) + 1; tally(); return true; }
// Puts another ability on the button. One that is going stops; the wait for the next goes on as it was.
export function pick(id) { const c = ABILITIES.find(c => c.id === id) ?? ABILITIES[0]; if (c !== you.cls) { you.cls = c; you.on = 0; } tally(); you.wait = Math.min(you.wait, buff.rest); return c; }
export function reset() { you.ranks = {}; tally(); }
// Returns how many levels that was.
export function gain(xp) { if (you.level >= TOP) return 0; you.xp += xp; let n = 0; while (you.level < TOP && you.xp >= need(you.level)) { you.xp -= need(you.level); you.level++; n++; } if (n) tally(); return n; }
export const pack = () => ({ cls: you.cls.id, level: you.level, xp: Math.round(you.xp), ranks: { ...you.ranks } });
export function unpack(s, done = 0) {                              // done: probes scrapped, for a save from before there were levels
  Object.assign(you, { level: 1, xp: 0, ranks: {}, cls: ABILITIES[0], on: 0, wait: 0, wind: 0 }); if (s) { you.level = clamp(Math.round(s.level) || 1, 1, TOP); you.xp = Math.max(0, +s.xp || 0); you.cls = ABILITIES.find(c => c.id === s.cls) ?? ABILITIES[0]; } tally(); if (!s) gain(260 * done);
  for (const pass of [0, 1]) for (const { branch: b } of TREE) for (const q of b.slice(1)) if ((q.most === 1) === !!pass) for (let i = clamp(s.ranks?.[q.id] | 0, 0, q.most); i--;) learn(b, q);
}
tally();
