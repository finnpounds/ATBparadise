// Where everything on the bike sits, worked out from the chosen parts. Plain numbers, no drawing,
// so both the 3D model and the ride numbers use the same bike.
// Bike axes: +z forward, +y up, -x is the rider's right (the drive side). Points are [x, y, z] in metres.

export const RIM = { '20': 0.203, '26': 0.2795, '650b': 0.292, '700c': 0.311 };   // rim radius for each wheel size
export const TOP_STACK = 0.014;   // a threadless headset's top cup and cover, above the head tube
export const SPACERS_AT = 20;     // mm of spacers under a threadless stem at stem height 0
const rad = d => d * Math.PI / 180;
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

// One half of the handlebar: a line of points from the stem clamp out to the +x end, measured from
// the clamp. gripFrom is the point where the grip (or bar tape) starts; hand is where the palm rests.
export function barShape(b) {
  const W = b.width / 2000;
  if (b.type === 'drop') {
    // flare pushes the drops outwards on the way down, out turns their tails outwards; reach is how far ahead of the clamp the
    // bend goes, drop how far below the tops the tails are, rise how far the tops climb from the clamp.
    const f = Math.tan(rad(b.flare)), o = Math.tan(rad(b.out ?? 0)), r = (b.reach ?? 100) / 1000, d = (b.drop ?? 125) / 1000, y = (b.rise ?? 0) / 1000;
    const at = (down, z) => [W + down * f + Math.max(0, r * 0.5 - z) * o, y - down, z];
    return {
      line: [[0, 0, 0], [W, y, 0], [W, y, r * 0.75], at(d * 0.36, r), at(d * 0.84, r * 0.75), at(d, 0), at(d, -0.05)],
      gripFrom: 1, hand: [W, y + 0.02, r - 0.015],       // hands on the hoods
    };
  }
  const a = rad(b.sweep), rise = b.rise / 1000, GRIP = 0.13;
  const end = [W, rise, -b.back / 1000];
  // Bars with a shape of their own (Finn, 2026-12-20: "the Jones H-loop bar needs to look more like the actual H-loop, like
  // the Moloko"): a short crossbar from the clamp out to a junction on a long side tube swept back to the grip; extra holds
  // the rest of each half: the H-Bar's stub ahead of the crossbar, the Loop's sweep round in front of the stem, the
  // Moloko's wide loop out and forward and back in to a front crossbar. Each extra line ends on the centre line to meet
  // its mirror (or stops, on the plain H-Bar).
  if (b.shape) {
    const u = [Math.cos(a), 0, -Math.sin(a)], at = d => [end[0] - u[0] * d, rise, end[2] - u[2] * d];
    const J = at(b.shape === 'moloko' ? 0.17 : 0.2), S = at(GRIP);
    const line = [[0, 0, 0], [0.05, 0, 0], [J[0] * 0.6, rise * 0.7, J[2] * 0.5], J, S, end];
    const F = at(0.32), y = rise;
    const extra = b.shape === 'h' ? [[J, F]]
      : b.shape === 'hloop' ? [[J, F, [F[0] - 0.012, y, F[2] + 0.034], [F[0] - 0.036, y, F[2] + 0.062], [F[0] - 0.075, y, F[2] + 0.08], [0, y, F[2] + 0.086]]]
      : [[J, [J[0] + 0.04, y, J[2] + 0.07], [J[0] + 0.03, y, J[2] + 0.14], [J[0] - 0.04, y, J[2] + 0.175], [J[0] - 0.12, y, J[2] + 0.16], [0, y, J[2] + 0.14]]];
    return { line, extra, gripFrom: line.length - 2, hand: mul(add(S, end), 0.5) };
  }
  // A bent bar is three straight runs joined by two bends (bikeMesh.js rounds them): straight through the clamp, out to
  // the main bend climbing and, the more it sweeps, reaching a little ahead of the clamp, then one long straight tail
  // back to its end. The tail is as long as that reach allows, but leaves the climb room so a tall bar isn't a step.
  const start = [W - GRIP * Math.cos(a), rise, end[2] + GRIP * Math.sin(a)];
  const tail = Math.min((0.055 * Math.sin(a) - end[2]) / Math.sin(a), (W - 0.085 - rise * 0.9) / Math.cos(a));
  const bend = [W - tail * Math.cos(a), rise, end[2] + tail * Math.sin(a)];
  const line = [[0, 0, 0], [0.05, 0, 0], bend, start, end];
  return { line, cut: 0.035 + 0.045 * Math.sin(a), gripFrom: 3, hand: mul(add(start, end), 0.5) };
}

// The saddle sits this far up the seat tube from the bottom bracket with the seatpost at 0. A seatpost
// can only go down until its clamp meets the frame's seat collar: on a tall frame that is soon.
const SADDLE = 0.68, POST_SHOWS = 0.085;   // clamp and a little post between the seat tube's top and the saddle
export const ABOVE = 0.03;                // how far the seat tube runs on above the top tube's middle, unless the frame has its own `above`
export const lowestPost = frame => Math.ceil((frame.seatTube + (frame.above ?? ABOVE) + POST_SHOWS - SADDLE) * 200) * 5;   // mm, in 5 mm steps
// The seatpost a rider's legs would have on the road, in mm: a saddle about 0.883 of the inseam up, and an inseam is about 0.46 of the height. 178 cm wants the saddle 740 mm up.
export const postFor = height => Math.round((740 * height / 178 - SADDLE * 1000) / 5) * 5;
// Where a bike's seatpost is set until somebody moves it, in mm (Finn, 2026-12-29: "Maybe just put the seats up a little higher on the originals for the most part"): 70 mm under road height, the knees as bent
// as they ever were; up from there by 20 mm until about 5" of post shows, and on a tall frame as far as road height until about 3" does. Guesses by eye. 65 mm of clamp and saddle sit above the post that shows.
export const TALL = 183;   // cm: how tall the rider is unless you say (apparel.js START_LOOK)
export function setPost(frame, height = TALL) {
  const road = postFor(height), showing = m => frame ? Math.ceil((frame.seatTube + (frame.above ?? ABOVE) + 0.065 + m - SADDLE) * 200) * 5 : -80;
  return Math.max(-80, Math.min(200, Math.max(road - 70, Math.min(road - 50, showing(0.125)), Math.min(road, showing(0.075)))));
}

// Tyre clearance (Finn, 2026-12-20: a fat tyre drawn through the fork crown and down tube; "make some rules that make it
// so that this will always work on all bikes"). The fork is as long as the frame's numbers make it: the front axle sits at
// wheel height and the head tube's bottom is stack, head tube and angle from the bottom bracket, so the axle-to-crown length
// doesn't change with the tyre. Below the head tube come the lower headset cup and the crown, whose underside is CROWN down
// the steering axis (bikeMesh.js draws the crown's middle 12 mm above that). The front tyre must clear the crown and the
// down tube by TYRE_GAP; the back one the seat tube by REAR_GAP, and in horizontal or track dropouts the axle slides back up
// to SLOT to give it room, as a real one would. room() is the widest tyre, in mm, that this frame takes; catalogue.why()
// (a frame's own `slot` where it has one) locks anything wider, and check.mjs checks every frame against every tyre it allows.
export const CROWN = 0.037, TYRE_GAP = 0.006, REAR_GAP = 0.003, SLOT = 0.02;
// A cargo bike with its load bed over a small front wheel (`bed` on the frame: an Omnium) has two head tubes: the rider's, and
// a short one over the fork out in front, `front` ahead of the bottom bracket to the axle, joined by a rod. There the fork's own
// length (`fork`, axle to crown) sets the room; the crown underside is CROWN_LOW below its race. wheelF is a front wheel of another size.
const CROWN_LOW = 0.022, RACE = 0.015, FORK_HEAD = 0.055;   // RACE: the lower cup, between the crown and its head tube; FORK_HEAD: that tube's length
export const frontWheelOf = f => f.wheelF ?? f.wheel;
// How far the front axle is from the crown and the down tube, and the back axle from the seat tube (as drawn, at the
// chainstay's length), less the tubes' radii: metres the wheel has, rim and tyre together.
export function clearances(f) {
  const ha = rad(f.headAngle), sa = rad(f.seatAngle), k = f.fat ?? 1;
  const bb = [-f.bbDrop, 0], rear = [0, -Math.sqrt(f.chainstay ** 2 - f.bbDrop ** 2)];    // [y, z], from the axles' height
  const headTop = [bb[0] + f.stack, bb[1] + f.reach], down = [-Math.sin(ha), Math.cos(ha)];
  const at = (p, d, t) => [p[0] + d[0] * t, p[1] + d[1] * t];
  const headBot = at(headTop, down, f.headTube), crown = at(headBot, down, CROWN);
  const front = [0, headBot[1] + (headBot[0] + f.rake * Math.cos(ha)) / Math.sin(ha) * Math.cos(ha) + f.rake * Math.sin(ha)];
  const seg = (a, b, p) => {                  // how far p is from the line a to b
    const d = [b[0] - a[0], b[1] - a[1]], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * d[0] + (p[1] - a[1]) * d[1]) / (d[0] ** 2 + d[1] ** 2)));
    return Math.hypot(a[0] + d[0] * t - p[0], a[1] + d[1] * t - p[1]);
  };
  return {
    front: f.bed ? Math.hypot(Math.sqrt(f.bed.fork ** 2 - f.rake ** 2) - CROWN_LOW, f.rake) - TYRE_GAP : Math.min(Math.hypot(crown[0] - front[0], crown[1] - front[1]), seg(at(headBot, down, -0.02), bb, front) - 0.018 * k) - TYRE_GAP,
    rear: seg(bb, at(bb, [Math.sin(sa), -Math.cos(sa)], f.seatTube), rear) - 0.016 * k - REAR_GAP,
    slot: f.dropout && f.dropout !== 'vertical' ? (f.slot ?? SLOT) * Math.sin(sa) : 0,   // sliding back by SLOT moves the axle this much farther from the seat tube
  };
}
export function room(f, wheel = f.wheel) {
  const c = clearances(f);
  return Math.floor(Math.min(c.front - RIM[f.wheelF ?? wheel], c.rear + c.slot - RIM[wheel], (f.widest ?? Infinity) / 1000) * 1000 + 1e-6);
}
// How far back in its slots the axle sits so that a tyre of outer radius R clears the seat tube (0 in vertical dropouts). A fat or plus bike's is pulled farther back, for BACK more air, as far as the slot goes (Finn, 2026-12-28: "fat bike rear tire clearance is too tight").
const BACK = 0.018;
const slid = (f, R) => { const c = clearances(f); return c.slot ? Math.min(f.slot ?? SLOT, Math.max(0, R + (f.fatTyres || f.plus ? BACK : 0) - c.rear) / Math.sin(rad(f.seatAngle))) : 0; };

// How a frame and fork are spread sideways for their tyres (Finn, 2026-12-21, of the Ice Cream Truck: "pretty significant tire
// overlap ... make the geometry on that kind of stuff make more sense"). All half widths, in metres, for the widest tyre the frame
// takes (a frame doesn't change with the tyre in it). Dropouts stand half the axle spacing out (`rear` in catalogue.js); the
// Pugsley's 135 mm rear end is offset to the drive side in life, drawn here as wide as that side. The drivetrain moves out by
// `wide`, what the spacing adds to a 135 mm one; fork blades stand 55 mm out and farther for fatter tyres.
const LUG = 0.004, AIR = 0.003, FAT_AIR = 0.009;         // what a tyre's side knobs stand out of its casing, and the air left beside them, more on a fat bike (Finn, 2026-12-28: "fat bike rear tire clearance is too tight")
export const STAY_R = { chain: 0.0085, seat: 0.0068 }, BLADE_R = 0.0135;   // tube radii beside the tyre (the stays' times the frame's fat)
export function spread(f) {
  const tyre = Math.min(room(f), f.fatTyres ? 130 : f.plus ? 86 : 70) / 2000, wide = Math.max(0, (f.rear - 135) / 2000, f.fatTyres ? 0.0225 : 0);
  return { tyre, wide, drop: Math.min(f.rear, 135) / 2000 + wide, shell: 0.034 + Math.min(wide, 0.016), blade: Math.max(0.055, tyre + LUG + (f.fatTyres ? FAT_AIR : AIR) + BLADE_R) };
}
// Chainrings and chain stays (Finn, 2026-12-22: "sometimes the front chainrings intersect the chainstays ... make this not happen").
// A chain stay is squeezed flat sideways where the rings and the tyre are both beside it, as real ones are, and round again by the
// time it is SQUEEZE[1] from the bottom bracket: stayHalf is half its width there, `e` metres back from the bottom bracket. What that
// doesn't clear, a longer spindle does: crankOut is how much farther out than usual the cranks, rings and pedals have to sit for
// `rings` (teeth) to pass the stay by RING_GAP: their teeth, the bolts' nuts behind them, and the arms as they come round.
const FLAT = 0.0058, PLATE = 0.0045, SQUEEZE = [0.125, 0.175], RING_GAP = 0.0025;
export const TOOTH = 0.00202;           // pitch radius per tooth: a 12.7 mm chain pitch / 2π
export const RING_X = 0.045, RING_STEP = 0.007, ARM_X = 0.072;   // the inmost ring, from one ring to the next, and the arms' middle, out from the middle of a 135 mm bike
export function stayHalf(f, e) {
  const t = Math.max(0, Math.min(1, (e - SQUEEZE[0]) / (SQUEEZE[1] - SQUEEZE[0])));
  const flat = f.plus || f.fatTyres ? PLATE : FLAT;
  return flat + (STAY_R.chain * (f.fat ?? 1) - flat) * t * t * (3 - 2 * t);
}
export const stayEnd = f => spread(f).shell - 0.014;      // where a chain stay meets the bottom bracket shell, out from the middle
export function crankOut(f, len, rings) {
  const line = stayLine(f, 'chain', len, stayEnd(f)), { wide } = spread(f), n = rings.length, big = [...rings].sort((a, b) => b - a);
  // [how far out its inner face is, how far from the crank's middle it reaches]
  const things = big.map((t, i) => [RING_X + (n - 1 - i) * RING_STEP - 0.0014, t * TOOTH + 0.004]);
  const low = n > 1 && big[n - 1] * TOOTH < 0.067;      // the small ring on a bolt circle of its own (crankset in partMesh.js)
  if (low) things.push([RING_X - 0.0053, 0.044]);
  things.push([RING_X + (n > 2 && low ? RING_STEP : 0) - 0.0054, Math.min(low ? 0.062 : 0.072, big[low ? n - 2 : n - 1] * TOOTH - 0.004)], [ARM_X - 0.0105, 0.183]);
  let out = 0;
  for (const [x, reach] of things) for (let e = 0.03; e < reach + 0.002; e += 0.002) out = Math.max(out, stayOut(line, len - Math.min(e, reach)) + stayHalf(f, Math.min(e, reach)) + RING_GAP - x - wide);
  return out;
}
// A stay's bend, seen from above: it runs from the dropout to its other end (`end` out from the middle, `len` metres on) as a string
// would if pulled tight round the outside of the widest tyre. Returns [how far from the axle, how far out] points; which: 'chain' or 'seat'.
export function stayLine(f, which, len, end) {
  const { tyre, drop } = spread(f), clear = tyre + LUG + (f.fatTyres ? FAT_AIR : AIR), at = RIM[f.wheel] + tyre, pts = [[0, drop]];
  const half = d => which === 'chain' ? stayHalf(f, len - d) : STAY_R.seat * (f.fat ?? 1);
  for (let i = 0; i <= 24; i++) { const a = Math.PI * (1 - i / 24), r = clear + half(at + Math.cos(a) * clear), d = at + Math.cos(a) * r; if (d > 0 && d < len) pts.push([d, Math.sin(a) * r]); }
  pts.push([len, end]);
  return taut(pts);
}
// A string pulled tight over points [along, out]: the outer side of their convex hull.
export function taut(pts) {
  const out = [];
  for (const p of pts) {
    while (out.length > 1) {
      const [a, b] = out.slice(-2);
      if ((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]) < 0) break;
      out.pop();
    }
    out.push(p);
  }
  return out;
}
// How far out a stay's line is, `d` metres from the axle.
export function stayOut(line, d) {
  let i = 1;
  while (i < line.length - 1 && line[i][0] < d) i++;
  const [a, b] = [line[i - 1], line[i]];
  return a[1] + (b[1] - a[1]) * Math.max(0, Math.min(1, (d - a[0]) / (b[0] - a[0])));
}

// parts is what catalogue.resolve() returns. k is the rider's size (apparel.js riderScale: 1 for 178 cm): a taller rider's
// back and arms are longer, so the rider sits more upright to reach the same grips. The ride numbers use k = 1.
export function layout({ frame: f, tyres, bars, stem, fit = { post: 0, stem: 0, bars: 0 } }, k = 1) {
  const rim = RIM[f.wheel], R = rim + tyres.width / 1000, rimF = RIM[frontWheelOf(f)], Rf = f.wheelF ? rimF + (tyres.front?.width ?? tyres.width) / 1000 : R;
  // The bike's middle is midway between its wheels, near enough: a cargo bike's rider sits well back from it.
  const bb = [0, R - f.bbDrop, f.bed ? -0.03 - (f.bed.front - 0.6) / 2 : -0.03];
  const rear = [0, R, bb[2] - Math.sqrt(f.chainstay ** 2 - f.bbDrop ** 2) - slid(f, R)];   // horizontal dropouts: slid back for a big tyre
  const seatDir = [0, Math.sin(rad(f.seatAngle)), -Math.cos(rad(f.seatAngle))];  // up the seat tube
  const headTop = [0, bb[1] + f.stack, bb[2] + f.reach];
  const steerer = [0, -Math.sin(rad(f.headAngle)), Math.cos(rad(f.headAngle))];  // down the head tube
  const headBot = add(headTop, mul(steerer, f.headTube));
  // The front axle sits at wheel height, the fork's rake (offset) ahead of the steering axis.
  const ha = rad(f.headAngle), down = (headBot[1] + f.rake * Math.cos(ha) - Rf) / Math.sin(ha);
  const front = [0, Rf, f.bed ? bb[2] + f.bed.front : headBot[2] + down * Math.cos(ha) + f.rake * Math.sin(ha)];
  // A cargo bike's fork: from the axle back by the rake and up the steering axis to the crown, its head tube above, and the
  // vertical line it turns about.
  let cargo = null;
  if (f.bed) {
    const race = add(add(front, [0, -f.rake * Math.cos(ha), -f.rake * Math.sin(ha)]), mul(steerer, -Math.sqrt(f.bed.fork ** 2 - f.rake ** 2)));
    const bot = add(race, mul(steerer, -RACE)), top = add(bot, mul(steerer, -FORK_HEAD));
    cargo = { bot, top, pivotZ: (bot[2] + top[2]) / 2, bed: { ...f.bed, y: bb[1] + f.bed.up, from: bb[2] + f.bed.from } };
  }
  const cluster = add(bb, mul(seatDir, f.seatTube));                // top tube meets seat tube (seat tube length, centre to centre)
  const saddle = add(bb, mul(seatDir, SADDLE + Math.max(fit.post, lowestPost(f)) / 1000));   // saddle height suits the rider's legs; the seatpost setting moves it from there
  // The stem: spacers (or how far a quill is pulled up) raise it up the steerer; tall quills stand
  // higher, and a threadless stem on a threaded fork sits on a quill adapter. Then it reaches forward
  // its length, square to the steerer tilted up by its rise. A Bullmoose bar is its own stem.
  // A threadless stem on a threadless fork sits on its spacers, which sit on the headset's top cup and cover (TOP_STACK);
  // its middle is half its clamp (20 mm) above them. Everything else stands 70 mm up the steerer from the head tube.
  const own = !stem || bars.type === 'bullmoose', spaced = !own && stem.kind === 'threadless' && !f.threaded;
  const raise = own ? 0 : (stem.tall ?? 0) * 0.6 + (stem.kind === 'threadless' && f.threaded ? 30 : 0);
  const stemTop = add(headTop, mul(steerer, spaced ? -(TOP_STACK + 0.02 + (SPACERS_AT + (fit.stem || 0)) / 1000) : -0.07 - ((fit.stem || 0) + raise) / 1000));
  const up = rad(own ? 0 : stem.rise), sq = [0, Math.cos(ha), Math.sin(ha)], along = mul(steerer, -1);
  const reachOut = own ? bars.stem / 1000 : stem.length / 1000;
  const clamp = own ? add(stemTop, [0, 0.015, reachOut])
    : add(stemTop, add(mul(sq, reachOut * Math.cos(up)), mul(along, reachOut * Math.sin(up))));
  const bar = barShape(bars), roll = rad(fit.bars), turn = ([x, y, z]) => [x, y * Math.cos(roll) + z * Math.sin(roll), z * Math.cos(roll) - y * Math.sin(roll)];
  bar.line = bar.line.map(turn);                             // the bars rolled in the stem clamp
  if (bar.extra) bar.extra = bar.extra.map(l => l.map(turn));
  bar.hand = turn(bar.hand);
  const hip = add(saddle, [0, 0.05, 0.02]), hand = add(clamp, bar.hand);

  // Lean the rider's back (degrees from upright) until nearly straight arms reach the grips.
  const shoulderAt = deg => add(hip, [0.17 * k, 0.48 * k * Math.cos(rad(deg)), 0.48 * k * Math.sin(rad(deg))]);
  const gap = deg => dist(shoulderAt(deg), hand) - 0.56 * k, miss = deg => Math.abs(gap(deg));
  let lean = 10;
  for (let d = 12; d <= 62; d += 2) if (miss(d) < miss(lean)) lean = d;
  // How far the arms are from reaching (+, stretched) or bent short of it (-), in metres, at the best lean.
  const stretch = gap(lean);

  return { R, rim, Rf, rimF, cargo, bb, rear, front, seatDir, steerer, headTop, headBot, cluster, saddle, stemTop, clamp, bar, stemLength: reachOut * 1000,
    hip, hand, lean, stretch, shoulder: shoulderAt(lean), pivotZ: (headTop[2] + headBot[2]) / 2,
    spacers: spaced ? SPACERS_AT + (fit.stem || 0) : 0 };
}

// How far a dropper post lets the saddle down on this bike, metres: what it is made to do, or as much as there is of it above the frame. 0 with any other post.
export function dropOf(p) {
  if (!p.post?.drop) return 0;
  const L = layout(p), shows = Math.hypot(...L.saddle.map((q, i) => q - L.cluster[i])) - 0.066;
  return Math.max(0, Math.min(p.post.drop, shows - (p.frame.above ?? ABOVE) - 0.022));   // the seat tube runs on above the top tube, and the collar sits on that
}
