// Frame building at the framebuilder (Finn, 2026-12-20: "It would be pretty neat if there was even an option to build
// frames as well"). You draw up a steel frame there: the widest tyre it is to take (Finn, 2026-12-22: "under 'kind' just have that be
// 'max tire clearance'"), which settles the wheel size and the sort of bike it is; its size, how slack the front is, how long the
// back is, the tubing, which tubes are bent (Finn, 2026-12-22: "put like bend in the tubes and stuff, and pick the lug style"),
// how it is joined, the brake mounts, dropouts, steerer, bosses and colour, and the builder makes it.
// It becomes a frame like any other (catalogue.js addFrames), owned and kept in the rider's save (state.myFrames), with
// the shop's name on the down tube. Rules only; workshop.js draws the bench and bikeMesh.js the frame.
//
// The kinds start from real frames' numbers: the trail 26" from the typical 90s hardtail (catalogue.js mtb), the
// hillibike from Rivendell's 650b Clem Smith Jr. and Surly's Bridge Club, the 29er from Surly's Karate Monkey and Krampus,
// the all-road from Black Mountain's Monstercross and All-City's Space Horse (Bike Insights, as in the catalogue). The
// sizes and the knobs are this game's own steps.
import { PARTS, addFrames, LIFT_650 } from './catalogue.js';
import { room } from './geometry.js';

// What there was to pick before the tyre. Frames built then are kept whole in the save; a link to one still carries its kind.
export const KINDS = {
  trail: { name: 'Trail 26"', wheel: '26', stack: 0.506, reach: 0.423, seatTube: 0.468, seatAngle: 73, headAngle: 71, headTube: 0.107, chainstay: 0.426, bbDrop: 0.04, rake: 0.041,
    note: 'A rigid 90s-style mountain bike: low, quick and chuckable' },
  hillibike: { name: '650b hillibike', wheel: '650b', stack: 0.58, reach: 0.405, seatTube: 0.5, seatAngle: 72, headAngle: 71, headTube: 0.15, chainstay: 0.47, bbDrop: 0.068, rake: 0.052,
    note: 'Tall front, long stays, fat 650b tyres: sit up and roll over things' },
  niner: { name: '29er', wheel: '700c', stack: 0.6, reach: 0.415, seatTube: 0.46, seatAngle: 73, headAngle: 70, headTube: 0.1, chainstay: 0.44, bbDrop: 0.065, rake: 0.047,
    note: 'Big wheels and a steady front: rolls through roots and rock gardens' },
  allroad: { name: 'All-road 700c', wheel: '700c', stack: 0.585, reach: 0.38, seatTube: 0.53, seatAngle: 73, headAngle: 72, headTube: 0.15, chainstay: 0.44, bbDrop: 0.072, rake: 0.05,
    note: 'Monstercross: quick on gravel and roads, fine on the trails' },
};
// The widest tyre it takes, by its size as sold: most is its width in mm (catalogue.js; 2.4s and 2.8s come a little either side
// of their name, so the widest of them). Nothing wider goes on. plus: past 65 mm. The rest is a kind's numbers, moved to suit the tyre.
export const TIRES = {
  '26x2.35': { ...KINDS.trail, tire: '26 × 2.35', most: 60 },
  '26x2.8': { ...KINDS.trail, tire: '26 × 2.8', most: 68, plus: true, name: 'Trail 26+', chainstay: 0.44,
    note: 'A 90s-style mountain bike with room for balloons: low, soft and forgiving' },
  '650bx48': { ...KINDS.allroad, tire: '650b × 48', most: 48, wheel: '650b', name: 'All-road 650b', chainstay: 0.435, bbDrop: 0.065,
    note: 'Small wheels and supple tyres: a quick, easy bike for roads, gravel and smooth trails' },
  '27.5x2.5': { ...KINDS.hillibike, tire: '27.5 × 2.5', most: 64 },
  '27.5x2.8': { ...KINDS.hillibike, tire: '27.5 × 2.8', most: 71, plus: true, name: '27.5+ hillibike',
    note: 'Tall front, long stays, big soft tyres: sit up and float over things' },
  '700x46': { ...KINDS.allroad, tire: '700 × 46', most: 46 },
  '29x2.4': { ...KINDS.niner, tire: '29 × 2.4', most: 62, chainstay: 0.45 },
  '29x3.0': { ...KINDS.niner, tire: '29 × 3.0', most: 76, plus: true, name: '29+', chainstay: 0.47,
    note: 'The biggest wheels there are: slow to turn, hard to stop, rolls over nearly anything' },
};
const RIM_ROOM = d => d.plus ? 8 : 4;   // mm a tyre spreads on the widest rim it is likely to go on: 39 mm inside for a plus tyre, 29 for others (why() in catalogue.js)
// Each choice: [label, what it does to the numbers]. d is the design, f the frame being made.
export const SIZES = { S: [-0.04, -0.03, -0.02, -0.03], M: [0, 0, 0, 0], L: [0.035, 0.025, 0.018, 0.025], XL: [0.07, 0.05, 0.034, 0.05] };   // seat tube, stack, reach, head tube
export const OPTIONS = {
  tire: Object.fromEntries(Object.entries(TIRES).map(([k, v]) => [k, v.tire])),
  size: { S: 'Small', M: 'Medium', L: 'Large', XL: 'Extra large' },
  head: { slack: 'Slack', mid: 'Standard', steep: 'Steep' },
  stays: { short: 'Short', mid: 'Standard', long: 'Long' },
  tubing: { light: 'Thin-wall', mid: 'Standard', stout: 'Oversize' },
  top: { straight: 'Straight', arch: 'Arched', swoop: 'Swooped', step: 'Step-through' },
  down: { straight: 'Straight', arch: 'Arched' },
  back: { straight: 'Straight', bow: 'Bowed' },
  fork: { raked: 'Raked', sweep: 'Long sweep', straight: 'Straight' },
  joins: { tig: 'TIG welded', fillet: 'Fillet brazed', lugs: 'Lugged' },
  lugs: { points: 'Pointed', spear: 'Spearpoint', plain: 'Plain', fancy: 'Scalloped', windows: 'Windowed' },
  mounts: { rim: 'Rim brake posts', disc: 'Disc tabs', both: 'Both' },
  dropout: { vertical: 'Vertical', horizontal: 'Horizontal' },
  steerer: { quill1: '1" threaded', quill: '1⅛" threaded', threadless: '1⅛" threadless' },
  bosses: { plain: 'Two bottles', loaded: 'Bikepacking' },
};
export const LABELS = { tire: 'Max tire clearance', size: 'Size', head: 'Head angle', stays: 'Chainstays', tubing: 'Tubing', top: 'Top tube', down: 'Down tube', back: 'Seat stays', fork: 'Fork blades', joins: 'Joints', lugs: 'Lugs', mounts: 'Brakes',
  dropout: 'Dropouts', steerer: 'Steerer', bosses: 'Bosses', color: 'Colour' };
export const DRAFT = { tire: '26x2.35', size: 'M', head: 'mid', stays: 'mid', tubing: 'mid', top: 'straight', down: 'straight', back: 'straight', fork: 'raked', joins: 'tig', lugs: 'points', mounts: 'rim', dropout: 'vertical', steerer: 'threadless', bosses: 'plain', color: 'red' };
// Caps: the steel, the time, more time for fillets and lugs, a trip to the bender for each bent tube (a raked fork is the usual one), and filing for the finer lugs.
export const FRAME_PRICE = 45, JOIN_PRICE = { tig: 0, fillet: 10, lugs: 15 }, BEND_PRICE = 3, LUG_PRICE = { spear: 3, fancy: 6, windows: 6 };
const BENT = ['top', 'down', 'back'];
export const priceOf = d => FRAME_PRICE + (JOIN_PRICE[d.joins] ?? 0) + BENT.filter(k => (d[k] ?? 'straight') !== 'straight').length * BEND_PRICE + (d.joins === 'lugs' ? LUG_PRICE[d.lugs] ?? 0 : 0);
// What the bends and lugs are to bikeMesh.js and partMesh.js (frameLook): looks only, the ride is the numbers'. Plain ones say nothing.
const shapes = d => ({
  ...{ arch: { hump: 0.03 }, swoop: { swoop: 0.74, climb: true }, step: { step: 0.6, lowStays: 0.33 } }[d.top],
  ...(d.down === 'arch' ? { arc: d.top === 'swoop' || d.top === 'step' ? 0.02 : 0.038 } : {}), ...(d.back === 'bow' ? { bow: 0.028 } : {}),   // (a low top tube leaves the down tube less room)
  ...{ sweep: { sweptFork: true }, straight: { straightFork: true } }[d.fork],
  ...(d.joins === 'lugs' ? { lugs: d.lugs } : {}),
});
export const DRAFT_ID = 'own-draft';

// A design with anything missing or unknown set to the plain choice. One from before the tyre was picked keeps its kind instead.
export const designOf = d => {
  const { tire, ...rest } = Object.fromEntries(Object.entries(DRAFT).map(([k, v]) => [k,
    k === 'color' ? (PARTS.paint.some(q => q.id === d?.color && q.color != null) ? d.color : v) : d?.[k] in OPTIONS[k] ? d[k] : v]));
  return !(d?.tire in TIRES) && d?.kind in KINDS ? { kind: d.kind, ...rest } : { tire, ...rest };
};
export const baseOf = d => KINDS[d.kind] ?? TIRES[d.tire];
// Room for the tyre asked for, whatever else was picked: the stays and the fork are made longer, a millimetre at a time, until it has it.
function clear(f, need) {
  for (let i = 0; i < 80 && room(f) < need; i++) {
    if (room({ ...f, chainstay: f.chainstay + 0.01 }) > room(f)) f.chainstay = +(f.chainstay + 0.001).toFixed(3); else f.stack = +(f.stack + 0.001).toFixed(3);
  }
  return f;
}

// The frame a design makes. builder: the shop's name, on the down tube; n: which of your frames this is.
export function makeFrame(design, { id = DRAFT_ID, builder = 'Framebuilder', n = 1, name, year = new Date().getFullYear() } = {}) {
  const d = designOf(design), K = baseOf(d), [st, sk, rc, ht] = SIZES[d.size];
  const seatTube = K.seatTube + st;
  const size = K.wheel === '26' ? `${Math.round(seatTube / 0.0254 * 2) / 2}"` : `${Math.round((seatTube + 0.03) * 100)} cm`;
  const head = { slack: -1.5, mid: 0, steep: 1.5 }[d.head], [steer, threaded] = { quill1: [1, true], quill: [1.125, true], threadless: [1.125, false] }[d.steerer];
  const f = {
    id, brand: builder, name: name || `${K.name} No. ${n}`, year, size, wheel: K.wheel,
    color: PARTS.paint.find(q => q.id === d.color)?.color ?? 0xb3261e,
    stack: +(K.stack + sk).toFixed(3), reach: +(K.reach + rc).toFixed(3), seatTube: +seatTube.toFixed(3), seatAngle: K.seatAngle - (d.size === 'XL' ? 0.5 : 0),
    headAngle: K.headAngle + head, headTube: +(K.headTube + ht).toFixed(3), rake: +(K.rake + (head > 0 ? -0.005 : head < 0 ? 0.006 : 0)).toFixed(3),
    chainstay: +(K.chainstay + { short: -0.02, mid: 0, long: 0.025 }[d.stays]).toFixed(3), bbDrop: K.bbDrop,
    fat: { light: 0.9, mid: 1, stout: 1.15 }[d.tubing], metal: 'steel', mounts: d.mounts, dropout: d.dropout, rear: 135,
    steerer: steer, threaded, routing: 'down',
    look: { joins: d.joins, dropout: d.dropout === 'horizontal' ? 'forged' : 'plate', ...shapes(d), ...(d.bosses === 'loaded' ? { bosses: { down: 2, top: 1, fork: 3 } } : {}) },
    design: d,
  };
  if (!K.most) return f;
  f.takes = { [K.wheel]: K.most, ...(K.wheel === '26' && K.plus ? { '650b': Math.floor(K.most - LIFT_650) } : {}) };
  if (K.plus) f.plus = true;
  return clear(f, K.most + RIM_ROOM(K));
}

// The rider's frames, put into the catalogue: on load, and after each one is made.
export const loadFrames = state => addFrames(state.myFrames ?? []);
// Draw up the design on the bench: it goes into the catalogue as the draft frame, to be tried on.
export const draft = (design, builder) => addFrames([makeFrame(design, { builder, n: 0, name: 'Drawing board' })]);
// Have it built: a new frame of your own, returned (the caller takes it and pays).
export function build(state, design, builder, name) {
  const mine = state.myFrames ??= [], n = mine.length + 1;
  const f = makeFrame(design, { id: `own-${n}-${Date.now().toString(36)}`, builder, n, name });
  mine.push(f);
  addFrames([f]);
  return f;
}
