# Writes fattire.html beside index.html: the game on Fat Tire Island on a fat bike, in a save of its own, starting at the top of First
# Tracks (off the glacier's snow, down to the sand). fattire.html?test=dunes starts out in the Big Dunes instead.
# python3 tools/fatpage.py <folder>, then serve the folder. For trying the game locally; never published.
import sys
p = sys.argv[1]
boot = "<script type=\"module\">await import('./src/cloudboot.js');"
s = open(p + '/index.html').read()
assert s.count(boot) == 1
seed = """<script type="module">
if (!/test=(fat|dunes)/.test(location.search)) { location.search = '?test=fat&map=fattire'; await new Promise(() => {}); }
if (!location.search.includes('map=')) { location.search += '&map=fattire'; await new Promise(() => {}); }
const dunes = location.search.includes('dunes'), key = 'altbike.rider' + (dunes ? '?test=dunes' : '?test=fat');
if (!localStorage.getItem(key)) {
  const { WIDE, normalise } = await import('./src/catalogue.js'), rig = n => normalise(WIDE[n]);
  localStorage.setItem(key, JSON.stringify({ learn: 99, caps: 500, pass: true, free: true, clock: 15, year: 7.5, build: rig('Ice Cream Truck') }));
}
const wait = setInterval(async () => {
  if (!window.bike || !window.activities || !(window.renderer?.info.render.frame > 2)) return;
  clearInterval(wait);
  const w = await import('./src/world.js'), b = window.bike;
  const q = w.PATHS.filter(t => t.name === (dunes ? 'Big Dune Line' : 'First Tracks')).flatMap(t => { const o = []; for (let i = 0; i < t.pts.length; i += 2) o.push([t.pts[i], t.pts[i + 1]]); return o; });
  if (!dunes && w.height(...q[0]) < w.height(...q.at(-1))) q.reverse();
  const [a, c] = [q[dunes ? q.length >> 1 : 2], q[dunes ? (q.length >> 1) + 4 : 6]];
  Object.assign(b, { x: a[0], z: a[1], y: w.height(...a), vx: 0, vz: 0, vy: 0, heading: Math.atan2(c[0] - a[0], c[1] - a[1]) });
}, 200);
</script>
"""
open(p + '/fattire.html', 'w').write(s.replace(boot, seed + boot))
