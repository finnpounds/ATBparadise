// The riding for bermride.mjs and check.mjs: a player's corner, stick slammed over near the start of the bend.
const DT = 1 / 60, wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const near = (pts, x, z, from = 0, to = pts.length - 1) => {   // nearest place on a line: how far along, how far off (positive to the right), which way it runs
  let best = { d: Infinity };
  for (let i = from; i < Math.min(to, pts.length - 1); i++) {
    const [ax, az] = pts[i], dx = pts[i + 1][0] - ax, dz = pts[i + 1][1] - az, L = Math.hypot(dx, dz) || 1;
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (L * L))), d = Math.hypot(x - ax - dx * t, z - az - dz * t);
    if (d < best.d) best = { d, i, t, off: ((x - ax) * -dz + (z - az) * dx) / L, a: Math.atan2(dx, dz) };
  }
  return best;
};
const even = (flat, step = 1) => {                       // a line's points every metre
  const out = [];
  for (let i = 0; i < flat.length - 2; i += 2) { const L = Math.hypot(flat[i + 2] - flat[i], flat[i + 3] - flat[i + 1]), n = Math.max(1, Math.round(L / step)); for (let k = 0; k < n; k++) out.push([flat[i] + (flat[i + 2] - flat[i]) * k / n, flat[i + 1] + (flat[i + 3] - flat[i + 1]) * k / n]); }
  return out;
};
// One bend: line (points a metre apart), the bend from index a to e, sg +1 left. `late` metres after its start the stick goes over.
function bend(world, P, line, a, e, v, late, skid) {
  const from = Math.max(0, a - 12), h0 = Math.atan2(line[from + 2][0] - line[from][0], line[from + 2][1] - line[from][1]);
  const outA = (() => { let s = 0; for (let i = a; i < e; i++) s += wrap(Math.atan2(line[i + 1][0] - line[i][0], line[i + 1][1] - line[i][1]) - Math.atan2(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1])); return s; })();
  const sg = Math.sign(outA), b = P.createBike(...line[from], h0, world);
  b.vx = Math.sin(h0) * v; b.vz = Math.cos(h0) * v;
  let on = false, done = false, slow = false, wide = 0, inside = 0, air = 0, airOn = 0, hit = 0, k = from, t = 0;
  for (; t < 20; t += DT) {
    const q = near(line, b.x, b.z, Math.max(0, k - 4), k + 14); k = Math.max(k, q.i);
    if (q.i >= Math.min(line.length - 3, e + 6)) break;
    if (!on && q.i >= a + late) on = true;
    const ahead = line[Math.min(line.length - 1, q.i + Math.max(3, Math.round(v * 0.55)))];
    const err = wrap(Math.atan2(ahead[0] - b.x, ahead[1] - b.z) - b.heading), exit = Math.atan2(line[Math.min(line.length - 1, e + 2)][0] - b.x, line[Math.min(line.length - 1, e + 2)][1] - b.z);
    if (on && !done && (wrap(exit - b.heading) * sg < 0.12 && q.i > a + (e - a) * 0.4)) done = true;
    const steer = on && !done ? -sg : Math.max(-1, Math.min(1, -err * 2.5));
    const locked = skid && on && !done && q.i < Math.min(a + (e - a) * 0.5, a + late + 8) && !slow;   // the back wheel locked for 8 m, to the middle of the bend or until half the speed is gone, then pedalled out
    if (locked && Math.hypot(b.vx, b.vz) < v * 0.5) slow = true;
    P.stepBike(b, { pedal: Math.hypot(b.vx, b.vz) < v * 0.8 && !locked ? 1 : 0, brake: 0, steer, rear: locked ? 1 : 0 }, DT, world);
    if (Math.abs(b.y - world.height(b.x, b.z)) > 0.3) { air += DT; if (on && !done) airOn += DT; }
    const off = near(line, b.x, b.z, Math.max(0, k - 6), k + 14);
    wide = Math.max(wide, off.off * sg); inside = Math.max(inside, -off.off * sg); hit = Math.max(hit, b.hit || 0);
    if (b.looped || off.d > 6) break;
  }
  const out = Math.hypot(b.vx, b.vz);
  return { ok: !b.looped && wide < 3 && inside < 3 && hit < 2 && k >= Math.min(line.length - 3, e + 6) - 1, wide, inside, air, airOn, out: out / v, crash: !!b.looped, hit, t };
}
export function slamBerms(world, P, v, skid = 0, some = 1) {
  const all = [];
  world.BERMS.forEach((B, n) => {
    if (n % some) return;
    const c = [B.p[0], B.p[1]], m = B.p.length / 2, mid = [B.p[2 * (m >> 1)], B.p[2 * (m >> 1) + 1]];
    for (const p of world.PATHS) {
      if (!p.name) continue;
      const pts = even(p.pts), s = near(pts, ...c), f = near(pts, ...mid), l = near(pts, B.p[2 * m - 2], B.p[2 * m - 1]);
      if (s.d > 0.8 || f.d > 0.8 || l.d > 0.8 || s.i < 3 || !(s.i < f.i && f.i < l.i) || l.i > pts.length - 6) continue;
      let kink = 0;
      for (let i = 2; i < B.p.length - 2; i += 2) kink = Math.max(kink, Math.abs(wrap(Math.atan2(B.p[i + 2] - B.p[i], B.p[i + 3] - B.p[i + 1]) - Math.atan2(B.p[i] - B.p[i - 2], B.p[i + 1] - B.p[i - 1]))));
      for (const late of [2, 4, 6]) all.push({ ...bend(world, P, pts, s.i, l.i, v, late, skid), n, name: p.name, late, kink });
      break;
    }
  });
  return all;
}
// Every berm come into along its line with the same stick all the way round (0.3 is a light touch, 0 none): is the bike thrown off the top?
export function lightBerms(world, P, v, stick) {
  return world.BERMS.filter(B => B.p.length >= 10).map(B => {
    const p = B.p, pts = even(p), dir = i => Math.atan2(p[i + 2] - p[i], p[i + 3] - p[i + 1]), a = dir(0);
    let kink = 0, over = false, air = 0;
    for (let i = 2; i < p.length - 2; i += 2) kink = Math.max(kink, Math.abs(wrap(dir(i) - dir(i - 2))));
    const b = P.createBike(p[0], p[1], a, world);
    b.vx = Math.sin(a) * v; b.vz = Math.cos(a) * v;
    for (let t = 0; t < 5; t += DT) {
      const q = near(pts, b.x, b.z);
      if (q.i >= pts.length - 2 || q.d > 8) break;
      if (q.off * B.side > 3.3 * (B.wide ?? 1)) over = true;
      P.stepBike(b, { pedal: 0, brake: 0, steer: -B.side * stick }, DT, world);
      if (over) air = Math.max(air, b.y - world.height(b.x, b.z));
    }
    return { kink, over, air };
  });
}
// Every berm come into at three places across it, with a hop and then nothing on the stick: how many times in a second the bars swing back the other
// way (by 1.5 degrees or more, wheels on the ground), at worst.
export function calmBerms(world, P, v) {
  return world.BERMS.filter(B => B.p.length >= 10).flatMap(B => [-1, 0.5, 2].map(out => {
    const p = B.p, pts = even(p), a = Math.atan2(p[2] - p[0], p[3] - p[1]), turns = [];
    const b = P.createBike(p[0] - Math.cos(a) * out * B.side, p[1] + Math.sin(a) * out * B.side, a, world);
    b.vx = Math.sin(a) * v; b.vz = Math.cos(a) * v;
    let way = 0, far = 0;
    for (let t = 0; t < 4; t += DT) {
      if (near(pts, b.x, b.z).d > 8 || Math.hypot(b.vx, b.vz) < 3) break;
      P.stepBike(b, { pedal: 0.6, brake: 0, steer: 0, hop: Math.abs(t - 0.3) < DT / 2 }, DT, world);
      if (!b.grounded) { way = 0; far = b.steer; continue; }
      if ((b.steer - far) * (way || 1) > 0 && way) far = b.steer;
      else if (Math.abs(b.steer - far) > 0.026) { if (way) turns.push(t); way = Math.sign(b.steer - far); far = b.steer; }
    }
    return Math.max(0, ...turns.map(u => turns.filter(w => w >= u && w < u + 1).length));
  }));
}
// A little skid in a berm: the back wheel locked for half a second in the turn, then let go. How far it kicks out (degrees), how long it takes to come
// back in line, and the speed left 1.6 s in as a share of the same ride without the skid.
export function skidBerms(world, P, v, hold = 0.5) {
  return world.BERMS.filter(B => B.p.length >= 12).map(B => {
    const p = B.p, dir = i => Math.atan2(p[i + 2] - p[i], p[i + 3] - p[i + 1]), a = dir(0);
    let kink = 0, kick = 0, back = 9;
    for (let i = 2; i < p.length - 2; i += 2) kink = Math.max(kink, Math.abs(wrap(dir(i) - dir(i - 2))));
    const ride = skid => {
      const b = P.createBike(p[0], p[1], a, world);
      b.vx = Math.sin(a) * v; b.vz = Math.cos(a) * v;
      for (let t = 0; t < 1.6; t += DT) {
        const locked = skid && t > 0.3 && t < 0.3 + hold;
        P.stepBike(b, { pedal: 0, brake: 0, steer: -B.side, rear: locked ? 1 : 0 }, DT, world);
        if (!skid) continue;
        const out = Math.abs(wrap(b.heading - Math.atan2(b.vx, b.vz))) * 57.3;
        kick = Math.max(kick, out);
        if (t > 0.3 + hold && back === 9 && out < 6) back = t - 0.3 - hold;
      }
      return Math.hypot(b.vx, b.vz);
    };
    return { kink, keeps: ride(true) / ride(false), kick, back };
  });
}
// How much of the turn a berm takes over (b.rail) in its middle, at a speed kept just so, with the same stick all the way: the middling berm.
export function holdBerms(world, P, v, stick) {
  const all = world.BERMS.filter(B => B.p.length >= 12).flatMap(B => {
    const a = Math.atan2(B.p[2] - B.p[0], B.p[3] - B.p[1]), b = P.createBike(B.p[0], B.p[1], a, world), had = [];
    b.vx = Math.sin(a) * v; b.vz = Math.cos(a) * v;
    for (let t = 0; t < 14; t += DT) {
      const on = world.bermLine(b.x, b.z, B), at = on ? on.s / on.run : 0;
      if (t > 0.2 && on?.b !== B || at > 0.6) break;
      if (at > 0.4) had.push(b.rail);
      P.stepBike(b, { pedal: 0, brake: 0, steer: -B.side * stick }, DT, world);
      const k = v / Math.max(0.1, Math.hypot(b.vx, b.vz)); b.vx *= k; b.vz *= k;
    }
    return had.length ? [had.sort((x, y) => x - y)[had.length >> 1]] : [];
  });
  return all.sort((x, y) => x - y)[all.length >> 1];
}
// Steering in a berm: the stick over to the first quarter of it, then somewhere else. How far up the bank the bike rides in its middle (m from the berm's line), and is it held there?
export function lineBerms(world, P, v, stick) {
  return world.BERMS.filter(B => B.p.length >= 12).map(B => {
    const a = Math.atan2(B.p[2] - B.p[0], B.p[3] - B.p[1]), b = P.createBike(B.p[0], B.p[1], a, world), ds = [];
    b.vx = Math.sin(a) * v; b.vz = Math.cos(a) * v;
    let at = 0;
    for (let t = 0; t < 8; t += DT) {
      const on = world.bermLine(b.x, b.z, B);
      if (t > 0.2 && on?.b !== B) break;
      if (on) { at = on.s / on.run; if (at > 0.45 && at < 0.65) ds.push(on.d); }
      P.stepBike(b, { pedal: Math.hypot(b.vx, b.vz) < v ? 1 : 0, brake: 0, steer: -B.side * (at > 0.25 ? stick : 0.8) }, DT, world);
    }
    return { up: ds.length ? ds.sort((x, y) => x - y)[ds.length >> 1] : null, held: at > 0.7 };
  });
}
// Steering out of a berm: railed with the stick `from` over, and `left` metres before its end moved to `to` (into the turn positive). How far (degrees) the bike has turned that way 0.6 s later.
export function leaveBerms(world, P, v, from, to, left) {
  return world.BERMS.filter(B => B.p.length >= 12).flatMap(B => {
    const a = Math.atan2(B.p[2] - B.p[0], B.p[3] - B.p[1]), b = P.createBike(B.p[0], B.p[1], a, world), way = () => Math.atan2(b.vx, b.vz);
    b.vx = Math.sin(a) * v; b.vz = Math.cos(a) * v;
    let was = null, n = 0;
    for (let t = 0; t < 8 && n < 36; t += DT) {
      const on = world.bermLine(b.x, b.z, B);
      if (was === null && t > 0.2) { if (on?.b !== B) return []; if (on.run - on.s <= left) was = way(); }
      if (was !== null) n++;
      P.stepBike(b, { pedal: was === null && Math.hypot(b.vx, b.vz) < v ? 1 : 0, brake: 0, steer: -B.side * (was === null ? from : to) }, DT, world);
    }
    return was === null || b.looped ? [] : [wrap(way() - was) * B.side * Math.sign(to) * 57.3];
  });
}
// Plain corners: bends of 50 degrees or more within 14 m on named dirt trails with no berm.
export function slamCorners(world, P, v, some = 7) {
  const all = []; let c = 0;
  for (const p of world.PATHS) {
    if (!p.name || p.surface !== 'dirt') continue;
    const pts = even(p.pts), dir = i => Math.atan2(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]);
    for (let i = 14; i < pts.length - 26; i++) {
      const turn = wrap(dir(i + 14) - dir(i));
      if (Math.abs(turn) < 0.87 || Math.abs(wrap(dir(i) - dir(i - 8))) > 0.25) continue;
      if (c++ % some === 0 && !world.bermLift(...pts[i + 7]) && world.surfaceAt(...pts[i + 7]) === 'dirt') all.push({ ...bend(world, P, pts, i, i + 14, v, 2, 0), name: p.name, n: i, late: 2 });
      i += 20;
    }
  }
  return all;
}
const pct = (a, f) => Math.round(100 * a.filter(f).length / a.length) + '%', med = a => a.sort((x, y) => x - y)[a.length >> 1];
export const say = a => `${a.length} rides, ${pct(a, r => r.ok)} round clean; too wide ${pct(a, r => r.wide >= 3)}, cut in ${pct(a, r => r.inside >= 3)}, crash ${pct(a, r => r.crash)}, tree ${pct(a, r => r.hit >= 2)}, air in the bend ${pct(a, r => r.airOn > 0.15)}; wide ${med(a.map(r => r.wide)).toFixed(1)} m, inside ${med(a.map(r => r.inside)).toFixed(1)} m, keeps ${Math.round(100 * med(a.map(r => r.out)))}% speed`;

// A whole line from end to end, bend into bend, hands as in flowline.mjs.
const cl = (v, a, b) => Math.max(a, Math.min(b, v));
const HANDS = { eyes: 0, slam: 1, light: 0.35, late: 1 };
export function flow(world, P, line, v0, hand, trace) {
  const pts = [];
  for (let i = 0; i < line.length - 2; i += 2) { const L = Math.hypot(line[i + 2] - line[i], line[i + 3] - line[i + 1]), n = Math.max(1, Math.round(L)); for (let k = 0; k < n; k++) pts.push([line[i] + (line[i + 2] - line[i]) * k / n, line[i + 1] + (line[i + 3] - line[i + 1]) * k / n]); }
  const dir = i => Math.atan2(pts[Math.min(pts.length - 1, i + 1)][0] - pts[Math.max(0, i - 1)][0], pts[Math.min(pts.length - 1, i + 1)][1] - pts[Math.max(0, i - 1)][1]), a = dir(3);
  const b = P.createBike(...pts[3], a, world); b.vx = Math.sin(a) * v0; b.vz = Math.cos(a) * v0;
  let k = 3, off = 0, wide = 0, air = 0, hit = 0, jolt = 0, jolts = 0, turn = 0, was = 0, vs = [], held = 0, inBank = 0, t = 0, end = 'through', asked = [], thumb = 0;
  const y0 = world.height(...pts[3]);
  for (; t < 400; t += DT) {
    let best = 1e9, at = k; for (let i = Math.max(0, k - 5); i < Math.min(pts.length, k + 12); i++) { const d = Math.hypot(pts[i][0] - b.x, pts[i][1] - b.z); if (d < best) [best, at] = [d, i]; } k = Math.max(k, at);
    if (k >= pts.length - 8) break;
    const v = Math.hypot(b.vx, b.vz), ahead = pts[Math.min(pts.length - 1, at + Math.max(3, Math.round(v * 0.55)))], look = cl(-2.5 * wrap(Math.atan2(ahead[0] - b.x, ahead[1] - b.z) - b.heading), -1, 1);
    const bend = wrap(dir(Math.min(pts.length - 1, at + 4)) - dir(Math.max(0, at))) / 4, side = Math.abs(bend) > 0.028 ? -Math.sign(bend) : 0;
    let steer = look;
    if (hand !== 'eyes') {
      const over = wrap(dir(Math.min(pts.length - 1, at + 5)) - b.heading) * -side; asked.push(side ? over < -0.12 ? 0 : side * HANDS[hand] : 0);
      steer = (hand === 'late' ? asked[asked.length - 31] ?? 0 : asked.at(-1)) || (!side && best > 1.5 ? look * 0.6 : 0);
    }
    steer = thumb += cl(steer - thumb, -12 * DT, 12 * DT);      // a thumb takes a twelfth of a second to push the stick over
    P.stepBike(b, { pedal: v < 5 ? 1 : 0, brake: 0, steer }, DT, world);
    vs.push(v); wide = Math.max(wide, best); if (trace && (b.hit || 0) > 1.5) console.log(`hit something at ${at} (${b.x.toFixed(1)}, ${b.z.toFixed(1)})`); hit = Math.max(hit, b.hit || 0);
    if (b.y - world.height(b.x, b.z) > 0.25) air += DT;
    const acc = (b.turning - was) / DT; was = b.turning; if (t > 0.3) { const j = Math.abs(acc); if (j > 6) jolts++; if (trace === 'j' && j > 25) console.log(`jerk ${acc.toFixed(0)} at ${at} (${b.x.toFixed(1)}, ${b.z.toFixed(1)}) v ${v.toFixed(1)} rail ${b.rail.toFixed(2)} yaw ${b.railYaw.toFixed(2)} turning ${b.turning.toFixed(2)} hit ${(b.hit || 0).toFixed(1)} skid ${!!b.skid} air ${(b.y - world.height(b.x, b.z)).toFixed(2)} steer ${steer.toFixed(2)} ground ${b.grounded} s ${world.surfaceAt(b.x, b.z)}`); jolt = Math.max(jolt, j); }
    if (Math.abs(bend) > 0.04) { inBank++; if (b.rail > 0.5) held++; }
    if (trace === true && Math.round(t / DT) % 6 === 0) console.log(t.toFixed(1), 'at', at, 'v', v.toFixed(1), 'off', best.toFixed(2), 'bend', bend.toFixed(3), 'steer', steer.toFixed(2), 'rail', b.rail.toFixed(2), 'lean', (b.lean * 57.3).toFixed(0), 'turn', b.turning.toFixed(2), 'air', (b.y - world.height(b.x, b.z)).toFixed(2));
    if (b.looped) { end = 'CRASH at ' + at; break; }
    if (best > 9) { end = 'LEFT IT at ' + at; break; }
    if (v < 0.8 && t > 3) { end = 'STUCK at ' + at; break; }
  }
  const fall = y0 - world.height(b.x, b.z);
  return { end, t, wide, air, hit, jolt, jolts, held: inBank ? held / inBank : 0, mean: vs.reduce((a, c) => a + c, 0) / vs.length, least: Math.min(...vs), most: Math.max(...vs), fall, len: pts.length };
}
