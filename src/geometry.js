// Where everything on the bike sits, worked out from the chosen parts. Plain numbers, no drawing,
// so both the 3D model and the ride numbers use the same bike.
// Bike axes: +z forward, +y up, -x is the rider's right (the drive side). Points are [x, y, z] in metres.

const RIM = { '26': 0.2795, '650b': 0.292, '700c': 0.311 };   // rim radius for each wheel size
export const TOP_STACK = 0.014;   // a threadless headset's top cup and cover, above the head tube
export const SPACERS_AT = 20;     // mm of spacers under a threadless stem at stem height 0
const rad = d => d * Math.PI / 180;
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

// One half of the handlebar: a line of points from the stem clamp out to the +x end, measured from
// the clamp. gripFrom is the point where the grip (or bar tape) starts; hand is where the palm rests.
function barShape(b) {
  const W = b.width / 2000;
  if (b.type === 'drop') {
    const f = Math.tan(rad(b.flare));            // flare pushes the drops outwards
    return {
      line: [[0, 0, 0], [W, 0, 0], [W, 0, 0.075], [W + 0.045 * f, -0.045, 0.1], [W + 0.105 * f, -0.105, 0.075],
        [W + 0.125 * f, -0.125, 0], [W + 0.125 * f, -0.125, -0.05]],
      gripFrom: 1, hand: [W, 0.02, 0.085],       // hands on the hoods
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
  const start = [W - GRIP * Math.cos(a), rise, end[2] + GRIP * Math.sin(a)];
  // A curve from the straight middle section out to where the grip starts. Swept bars bulge
  // outwards before coming back; flat bars barely bend.
  const from = [0.05, 0, 0], bend = [from[0] + (start[0] - from[0]) * (0.5 + 0.6 * Math.sin(a)), rise * 0.3, 0];
  const line = [[0, 0, 0]];
  for (let i = 0; i <= 6; i++) {
    const t = i / 6, u = 1 - t;
    line.push([0, 1, 2].map(k => u * u * from[k] + 2 * u * t * bend[k] + t * t * start[k]));
  }
  line.push(end);
  return { line, gripFrom: line.length - 2, hand: mul(add(start, end), 0.5) };
}

// The saddle sits this far up the seat tube from the bottom bracket with the seatpost at 0. A seatpost
// can only go down until its clamp meets the frame's seat collar: on a tall frame that is soon.
const SADDLE = 0.68, POST_SHOWS = 0.115;   // collar, clamp and a little post between the seat tube's top and the saddle
export const lowestPost = frame => Math.ceil((frame.seatTube + POST_SHOWS - SADDLE) * 200) * 5;   // mm, in 5 mm steps

// parts is what catalogue.resolve() returns. k is the rider's size (apparel.js riderScale: 1 for 178 cm): a taller rider's
// back and arms are longer, so the rider sits more upright to reach the same grips. The ride numbers use k = 1.
export function layout({ frame: f, tyres, bars, stem, fit = { post: 0, stem: 0, bars: 0 } }, k = 1) {
  const rim = RIM[f.wheel], R = rim + tyres.width / 1000;
  const bb = [0, R - f.bbDrop, -0.03];
  const rear = [0, R, bb[2] - Math.sqrt(f.chainstay ** 2 - f.bbDrop ** 2)];
  const seatDir = [0, Math.sin(rad(f.seatAngle)), -Math.cos(rad(f.seatAngle))];  // up the seat tube
  const headTop = [0, bb[1] + f.stack, bb[2] + f.reach];
  const steerer = [0, -Math.sin(rad(f.headAngle)), Math.cos(rad(f.headAngle))];  // down the head tube
  const headBot = add(headTop, mul(steerer, f.headTube));
  // The front axle sits at wheel height, the fork's rake (offset) ahead of the steering axis.
  const ha = rad(f.headAngle), down = (headBot[1] + f.rake * Math.cos(ha) - R) / Math.sin(ha);
  const front = [0, R, headBot[2] + down * Math.cos(ha) + f.rake * Math.sin(ha)];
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

  return { R, rim, bb, rear, front, seatDir, steerer, headTop, headBot, cluster, saddle, stemTop, clamp, bar, stemLength: reachOut * 1000,
    hip, hand, lean, stretch, shoulder: shoulderAt(lean), pivotZ: (headTop[2] + headBot[2]) / 2,
    spacers: spaced ? SPACERS_AT + (fit.stem || 0) : 0 };
}
