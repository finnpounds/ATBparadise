# Writes paintball.html beside index.html: the game starting at the Four Winds paintball course, every weapon owned, in a save of its own.
# python3 tools/paintpage.py <folder>, then serve the folder. For trying the game locally; never published.
import sys
p = sys.argv[1]
boot = "<script type=\"module\">await import('./src/cloudboot.js');"
s = open(p + '/index.html').read()
assert s.count(boot) == 1
seed = """<script>
if (!location.search.includes('test=paint')) location.search = '?test=paint&map=fourwinds';
else if (!localStorage.getItem('altbike.rider?test=paint')) localStorage.setItem('altbike.rider?test=paint', JSON.stringify({
  learn: 99, caps: 100, pass: true, beers: 6, smokes: 10, clock: 10, year: 7.5,
  gear: { discs: ['aviar'], disc: 'aviar', slings: SLINGS, locker: { rifles: ['cz457', 't3x', 'henry', 'r1022', 'sharps'], shotguns: ['r870', 'citori', 'coach', 'm2'] } } }));
</script>
<script type="module">
const wait = setInterval(async () => {
  if (!window.paint || !window.bike || !window.activities) return;
  clearInterval(wait);
  const { PAINT } = await import('./src/paintball.js'), w = await import('./src/world.js'), b = window.bike, s = PAINT.sign;
  Object.assign(b, { x: s.x, z: s.z, y: w.height(s.x, s.z), vx: 0, vz: 0, vy: 0, heading: Math.atan2(PAINT.x - s.x, PAINT.z - s.z) });
}, 200);
</script>
"""
import re
g = open(p + '/src/gear.js').read()
block = g[g.index('export const SLINGS = {'):]; block = block[:block.index('\n};')]
ids = re.findall(r"^  (\w+): \{", block, re.M)
seed = seed.replace('SLINGS', repr(ids))
open(p + '/paintball.html', 'w').write(s.replace(boot, seed + boot))
print(ids)
