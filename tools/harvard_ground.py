#!/usr/bin/env python3
"""Makes tools/harvard_drawn.json out of tools/harvard_city.json: the same shapes cut so that src/squareMesh.js can draw them without one lying over another
(the lawns and the brick between things as what is left when the rest is taken away), and each house's roof worked out from its footprint, since the City's
layer has no roof shapes: how far in and how high its slopes run. Quick (some seconds), needs shapely."""
import json, os
from shapely import set_precision
from shapely.geometry import Point, Polygon
from shapely.ops import unary_union

HERE = os.path.dirname(os.path.abspath(__file__))
C = json.load(open(HERE + '/harvard_city.json'))
ring = lambda r: [(r[i], r[i + 1]) for i in range(0, len(r), 2)]
poly = lambda q: Polygon(ring(q[0]), [ring(h) for h in q[1:]]).buffer(0)
whole = lambda k: unary_union([poly(q) for q in C[k]])
CORE = Polygon(ring([-172, 14, -168, -70, -118, -100, -4, -88, 3, -28, 20, 20, 100, 52, 150, 74, 138, 150, 110, 196, 40, 176, -10, 166, -95, 138, -178, 112]))   # the blocks of shops, where what is left over is brick and not grass
PIT = Point(7, 18.5).buffer(8.2, 24)   # as PIT there
d1 = lambda v: round(v * 10)
flat = lambda r: [d1(v) for p in list(r.coords)[:-1] for v in p]


def out(g, least=0.6, tol=0.05):
    o = []
    for p in getattr(g, 'geoms', [g]):
        if p.geom_type != 'Polygon' or p.area < least: continue
        # On the grid it is written on, and whole there: a ring that touched itself once rounded was drawn as a tangle, or not at all.
        q = set_precision(p.simplify(tol).buffer(0), 0.1)
        for p in getattr(q, 'geoms', [q]):
            if p.geom_type != 'Polygon' or p.area < least: continue
            o.append([flat(p.exterior)] + [flat(h) for h in p.interiors if Polygon(h).area > 0.5])
    return o


crop = Polygon(ring(C['crop'])).buffer(0)
road = whole('roads').difference(whole('isle')).intersection(crop).difference(PIT)
left = crop.difference(road).difference(PIT)
layers = {'road': road}
for k, src in [('brick', ['brick', 'isle']), ('concrete', ['concrete']), ('path', ['tar', 'paths']), ('drive', ['drives'])]:
    g = unary_union([whole(s) for s in src]).difference(whole('wells')).intersection(left)
    if k == 'brick': g = g.union(CORE.intersection(left).difference(unary_union([whole(s) for s in ('concrete', 'tar', 'paths', 'drives')])))
    layers[k] = g
    left = left.difference(g)
houses = unary_union([Polygon(ring(b['p']), [ring(h) for h in b.get('holes') or []]).buffer(0) for b in C['buildings'] if b['t'] != 'OVHD-WALKWAY'])
layers['lawn'] = left.difference(houses.buffer(-0.3))
ground = {k: out(g.buffer(0.01).buffer(-0.01) if k != 'road' else g) for k, g in layers.items()}

roofs = {}
for b in C['buildings']:
    p = Polygon(ring(b['p']), [ring(h) for h in b.get('holes') or []]).buffer(0)
    if p.geom_type != 'Polygon' or b['t'] not in ('BLDG', 'OUTBLDG'): continue
    eave, top = b['eave'], b['top']
    if b.get('st'): eave = min(eave, float(b['st']) * 4.1 + 2.2)
    lo, hi = 0.0, 40.0                                    # how far in the middle of it is
    for _ in range(18):
        m = (lo + hi) / 2
        if p.buffer(-m, join_style=2).is_empty: hi = m
        else: lo = m
    deep = lo
    shops = b.get('use') in ('Commercial', 'Office', 'Hotel', 'Government') or 'Commercial' in (b.get('use') or '')
    rise = min(top - eave, 9)
    sloped = rise > 1.4 and not (shops and p.area > 260) and p.area < 2600 and b['t'] == 'BLDG'
    r = {'h': round(eave, 1)}
    if sloped:
        into = min(deep * 0.93, 9)
        rise = min(rise, into * 1.15)
        q = p.buffer(-into, join_style=2, mitre_limit=3).simplify(0.1)
        rings = [flat(g.exterior) for g in getattr(q, 'geoms', [q]) if g.geom_type == 'Polygon' and g.area > 0.05]
        holes = [flat(h) for g in getattr(q, 'geoms', [q]) if g.geom_type == 'Polygon' for h in g.interiors]
        if rings: r.update(up=round(rise, 1), q=rings, **({'qh': holes} if holes else {}))
    roofs[b['id']] = r
json.dump({'ground': ground, 'roofs': roofs}, open(HERE + '/harvard_drawn.json', 'w'), separators=(',', ':'))
print({k: (len(v), sum(len(r) for q in v for r in q) // 2) for k, v in ground.items()}, 'sloped', sum('q' in r for r in roofs.values()), 'of', len(roofs), os.path.getsize(HERE + '/harvard_drawn.json'))
