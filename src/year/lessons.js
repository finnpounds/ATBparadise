// One thing about riding after another, for a ride: each { when(way still to go, in meters, how fast), words(), done(input, dt) }, up till it has been done or `most` seconds are gone.
export function lessons(D, list) {
  const { S, b } = D; let n = 0, t = 0, up = false, was = '';
  return (i, dt, left) => {
    const o = list[n]; if (!o || !i) return; const v = Math.hypot(b.vx, b.vz);
    if (!up) { if (o.when(left, v)) { up = true; t = 0; was = ''; o.start?.(); } else return; }
    t += dt; if (o.done(i, dt, v) || t > (o.most ?? 9)) { up = false; n++; S.hint(); return; }
    const words = o.words(); if (words !== was) S.hint(was = words);
  };
}
