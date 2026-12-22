# Writes fattire.html beside index.html: the game on Fat Tire Island on a fat bike, in a save of its own, starting at the top of First
# Tracks (off the glacier's snow, down to the sand). fattire.html?test=dunes starts out in the Big Dunes instead,
# fattire.html?test=flat on level ground, with buttons to jump between loose sand, the tide flats, snow and a trail (and the clock held).
# python3 tools/fatpage.py <folder>, then serve the folder. For trying the game locally; never published.
import sys
p = sys.argv[1]
boot = "<script type=\"module\">await import('./src/cloudboot.js');"
s = open(p + '/index.html').read()
assert s.count(boot) == 1
seed = """<script type="module">
if (!/test=(fat|dunes|flat)/.test(location.search)) { location.search = '?test=fat&map=fattire'; await new Promise(() => {}); }
if (!location.search.includes('map=')) { location.search += '&map=fattire'; await new Promise(() => {}); }
const dunes = location.search.includes('dunes'), flat = location.search.includes('test=flat'), key = 'altbike.rider?test=' + (dunes ? 'dunes' : flat ? 'flat' : 'fat');
if (!localStorage.getItem(key)) {
  const { WIDE, normalise } = await import('./src/catalogue.js'), rig = n => normalise(WIDE[n]);
  localStorage.setItem(key, JSON.stringify({ learn: 99, caps: 500, pass: true, free: true, clock: flat ? 17 : 15, year: flat ? 3.5 : 7.5, build: rig('Ice Cream Truck') }));
}
const wait = setInterval(async () => {
  if (!window.bike || !window.activities || !(window.renderer?.info.render.frame > 2)) return;
  clearInterval(wait);
  const w = await import('./src/world.js'), b = window.bike;
  if (flat) {
    const put = (x, z, heading) => Object.assign(b, { x, z, y: w.height(x, z), vx: 0, vz: 0, vy: 0, lean: 0, heading });
    const t = w.PATHS.find(p => p.name === 'Windward Loop').pts, west = -Math.PI / 2;
    const spots = { 'Loose sand': [0, -820, west], 'Wet sand': [0, -845, west], 'Snow': [40, -80, west], 'Flat trail': [t[4], t[5], Math.atan2(t[10] - t[4], t[11] - t[5])] };
    const bar = document.body.appendChild(document.createElement('div'));
    bar.style.cssText = 'position:fixed;top:56px;left:50%;transform:translateX(-50%);z-index:50;display:flex;gap:6px';
    for (const [name, at] of Object.entries(spots)) {
      const k = bar.appendChild(document.createElement('button'));
      k.textContent = name;
      k.style.cssText = 'font:600 13px system-ui;padding:6px 12px;border:0;border-radius:8px;background:#fffd;color:#222;cursor:pointer';
      k.addEventListener('mousedown', e => e.preventDefault());        // never takes the keys from the game
      k.addEventListener('click', () => put(...at));
    }
    setInterval(() => { window.altbike.clock = 17; }, 1000);           // the tide stays out and the light the same
    put(...spots['Loose sand']);
    return;
  }
  const q = w.PATHS.filter(t => t.name === (dunes ? 'Big Dune Line' : 'First Tracks')).flatMap(t => { const o = []; for (let i = 0; i < t.pts.length; i += 2) o.push([t.pts[i], t.pts[i + 1]]); return o; });
  if (!dunes && w.height(...q[0]) < w.height(...q.at(-1))) q.reverse();
  const [a, c] = [q[dunes ? q.length >> 1 : 2], q[dunes ? (q.length >> 1) + 4 : 6]];
  Object.assign(b, { x: a[0], z: a[1], y: w.height(...a), vx: 0, vz: 0, vy: 0, heading: Math.atan2(c[0] - a[0], c[1] - a[1]) });
}, 200);
</script>
"""
open(p + '/fattire.html', 'w').write(s.replace(boot, seed + boot))
