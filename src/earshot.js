// What the places round you sound like: a lift, a dock, a fire, the bar's yard; an animal now and then, somebody at work in a bike shop, a door down the street, a train going by.
// near() works out twice a second, from the camera, how much there is of each of recorded.js's PLACES, 0 to 1, and frame() asks for them every frame
// (sound.place), so all of it stops by itself when the game does. Numbers in here are metres and guesses: nobody has heard them (2026-12-27).
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const close = (d, r) => clamp(1 - d / r) ** 1.5;           // all there up to it, nothing at r metres

// The nearest of a list of [x, z, ...], and how far.
function nearest(list, x, z) { let best = null, d = Infinity; for (const p of list) { const q = Math.hypot(p[0] - x, p[1] - z); if (q < d) { d = q; best = p; } } return [best, d]; }
// How much of a street there is about: 0 with fewer than four houses within 45 m, all of it with nine.
export const streetAt = (houses, x, z) => { let n = 0; for (const h of houses) if (Math.abs(h.x - x) < 45 && Math.abs(h.z - z) < 45 && Math.hypot(h.x - x, h.z - z) < 45) n++; return clamp((n - 3) / 6); };
// Which animals may be heard, by how far they carry (m), and the least and most seconds between two calls from any of them.
// A town by day is quiet, with one small thing now and then (Finn, 2027-01-02: "the default bike shop or town noise sounds are pretty bad", of a looped murmur). Nothing here goes on sounding.
// What somebody is heard doing in a bike shop: [a sound, how many times, the seconds between them]. And in a street: [a sound, how likely, how far off].
const JOBS = [['allen_turn', 2, 1.7], ['pump_stroke', 4, 1], ['wheel_true', 1, 0], ['torque_click', 2, 0.9], ['stand_clamp', 1, 0], ['cassette_on', 1, 0], ['tire_on', 1, 0]];
const STREET = [['door', 0.6, 0], ['bike_lean', 0.25, 0], ['dog', 0.15, 60]];
const SHOP = 35, LULL = [14, 40];                          // m a shop's work carries; the least and most seconds between two of these
const CARRY = { cow: 80, sheep: 65, hen: 24, horse_breath: 9, horse_whinny: 45 }, CALLS = [16, 48];
const PEAK = 8;                                            // s into the train's sound that it is alongside

// about(): { x, y, z, e (the camera's matrix, for left and right), bike, speed, day 0 to 1, h (the hour), rain, dt } and what is going on:
// lift, train (you are on one), shop (the parts screen is open: nothing of its own to hear, and no animal calls), roof ('tent', 'roof' or null: what the rain is on), folk (how many are in the bar's yard), fires [[x, z, burn]].
export function createEarshot({ world, sound, lifts, runs, trains, herds, docks, tubs, roarAt }) {
  const stations = lifts.filter(l => !l.boat).flatMap(l => (l.stops ?? []).map(s => [l.from[0] + l.ux * s.t * l.len, l.from[1] + l.uz * s.t * l.len, l]));
  const towers = lifts.flatMap(l => (l.towers ?? []).filter(t => !t.station).map(t => [l.from[0] + l.ux * t.t * l.len, l.from[1] + l.uz * t.t * l.len]));
  const hens = world.BUILDINGS.filter(b => b.hens).map(b => [b.x, b.z]), parks = world.PARKS?.parks ?? [], shops = (world.WORKSHOPS ?? []).filter(w => w.kind && !w.hidden).map(w => w.door ?? [w.x, w.z]);
  let want = {}, since = 1, call = 12, over = null, train = null, trainWait = 0, ice = 20, lull = 8, job = null;
  const was = new Map();
  const heard = (A, x, z) => { const dx = x - A.x, dz = z - A.z, d = Math.hypot(dx, dz) || 1; return [clamp((dx * A.e[0] + dz * A.e[2]) / d, -1, 1) * Math.min(0.8, d / 8), d]; };   // which side, how far

  function near(A) {
    const { x, y, z, day, h, rain } = A, up = Math.max(0, y - world.height(x, z) - 8), far = 1 / (1 + up / 15), dry = 1 - 0.75 * rain, w = {};
    const put = (name, k) => { if (k * far > 0.01) w[name] = Math.max(w[name] ?? 0, k * far); };
    const [st, sd] = nearest(stations, x, z); if (st && !A.lift && sd < 45) put('lift_station', close(Math.max(0, sd - 4), 41) * (runs(st[2]) ? 1 : 0));
    put('falls_near', roarAt(x, z));
    for (const [fx, fz, burn = 1] of A.fires) put('fire_camp', burn * close(Math.max(0, Math.hypot(fx - x, fz - z) - 2.5), 14));
    if (world.BAR) put('room_bar', clamp(A.folk / 7) * close(Math.max(0, Math.hypot(world.BAR.yard[0] - x, world.BAR.yard[1] - z) - 7), 34));
    put('dock', close(Math.max(0, nearest(docks, x, z)[1] - 5), 22) * (1 - 0.4 * day));
    put('tub', close(Math.max(0, nearest(tubs, x, z)[1] - 1), 8));
    if (A.told) return w;                                  // a told story says for itself who is about
    if (h > 9 && h < 21.5) for (const p of parks) put('park_skate', dry * close(Math.max(0, Math.hypot(p.x - x, p.z - z) - Math.max(p.w, p.d) / 2), 30));
    return w;
  }
  // One animal of those about says something.
  function speak(A) {
    if (A.day < 0.3 || A.rain > 0.5) return;
    const list = [];
    for (const f of herds) { const [p, d] = nearest(f.animals, A.x, A.z); if (!p) continue; for (const kind of f.kind === 'horse' ? ['horse_breath', 'horse_whinny'] : [f.kind]) if (d < CARRY[kind]) list.push([kind, p]); }
    const [q, d] = nearest(hens, A.x, A.z); if (q && d < CARRY.hen) list.push(['hen', q]);
    if (!list.length) return;
    const [kind, p] = list[Math.floor(Math.random() * list.length)]; sound.beast(kind, ...heard(A, p[0], p[1]));
  }
  // Somebody at work in the shop you are by, or something small in the street. Never nearer than 8 m, so it isn't taken for your own bike.
  function town(dt, A) {
    if (job) { if ((job.wait -= dt) < 0) { const [pan, d] = heard(A, ...job.at); sound.beast(job.kind, pan, Math.max(8, d, job.far)); job.wait = job.gap; if (!--job.left) job = null; } return; }
    if ((lull -= dt) > 0) return;
    lull = LULL[0] + Math.random() * (LULL[1] - LULL[0]);
    if (A.h < 8 || A.h > 18.5 || A.rain > 0.5 || A.y - world.height(A.x, A.z) > 25) return;
    const [at, d] = nearest(shops, A.x, A.z), street = streetAt(world.BUILDINGS, A.x, A.z);
    if (at && d < SHOP && Math.random() < 0.7) { const [kind, left, gap] = JOBS[Math.floor(Math.random() * JOBS.length)]; job = { kind, left, gap, at, far: 0, wait: 0 }; return; }
    if (Math.random() > street) return;
    const near = world.BUILDINGS.filter(b => Math.hypot(b.x - A.x, b.z - A.z) < 45), b = near[Math.floor(Math.random() * near.length)]; if (!b) return;
    let r = Math.random(); const [kind, , far] = STREET.find(s => (r -= s[1]) < 0) ?? STREET[0]; job = { kind, left: 1, gap: 0, at: b.door ?? [b.x, b.z], far, wait: 0 };
  }
  function trainBy(dt, A) {
    trainWait -= dt;
    let best = null;
    trains.forEach((m, i) => {
      const p = m.position, w = was.get(i), v = w ? Math.hypot(p.x - w[0], p.z - w[1]) / Math.max(dt, 1e-3) : 0, d = Math.hypot(p.x - A.x, p.y - A.y, p.z - A.z);
      was.set(i, [p.x, p.z, d]);
      if (m.visible && v > 2 && v < 60 && (!best || d < best.d)) best = { d, v, i, coming: w && d < w[2] };
    });
    if (A.train) { train = null; return; }
    // It will be alongside in about PEAK seconds.
    if (!train && trainWait <= 0 && best?.coming && best.d < Math.min(130, best.v * PEAK) && sound.trainBy(0, true)) { train = { t: 0 }; trainWait = 45; }
    if (train) { train.t += dt; sound.trainBy(best ? clamp(1.15 - best.d / 130) : 0); if (train.t > 17) train = null; }
  }
  return {
    want: () => want,
    frame(dt, A) {
      if ((since += dt) > 0.5) { since = 0; want = near(A); if (A.lift) for (const k of ['lift_station', 'dock']) delete want[k]; }
      for (const k in want) sound.place(k, want[k]);
      if (A.lift) {
        sound.place('lift_ride', 1);
        const [t, d] = nearest(towers, A.bike.x, A.bike.z); if (t && d < 4 && t !== over) { over = t; sound.tower(); } else if (d > 6) over = null;
      }
      if (A.train) sound.place('train_ride', 1);
      if (A.roof && A.rain > 0.05) sound.place(A.roof === 'tent' ? 'rain_tent' : 'rain_roof', Math.sqrt(A.rain));
      if ((call -= dt) < 0) { call = CALLS[0] + Math.random() * (CALLS[1] - CALLS[0]); if (!A.shop) speak(A); }
      if (A.told || A.shop) job = null; else town(dt, A);
      trainBy(dt, A);
      // A frozen lake settles, now and then, for somebody out on it or beside it.
      if (A.ice && (ice -= dt) < 0) { ice = 35 + Math.random() * 70; sound.groan(Math.random() * 1.2 - 0.6, 25); }
    },
  };
}
