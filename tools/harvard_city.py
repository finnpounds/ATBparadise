#!/usr/bin/env python3
"""Cuts Harvard Square, the Yard and the streets down to the Charles out of the City of Cambridge's open map layers and
writes tools/harvard_city.json, which build_harvard.mjs stands on its island. Needed again only if the crop changes.

    git clone --depth 1 https://github.com/burhanazeem/open-cambridge /some/where
    pip install pyshp shapely
    python3 tools/harvard_city.py /some/where

Only the 2D layers in sources/ and the facts in data/ are read: the City publishes them under the PDDL (public domain), and Open Cambridge
gathers them (its own code is MIT). Its 3D roof models have no stated license, so they are not used: roofs here are worked out from the
footprints, the eave and peak heights in the 2D layer, and what the assessors say each building is.
Metres, x east and z south, from the kiosk in the middle of the Square. Heights are metres above the City's zero."""
import csv, json, sys, os
import shapefile
from shapely.geometry import Polygon, MultiPolygon, LineString, Point, box
from shapely.ops import unary_union
from shapely import affinity

SRC = sys.argv[1]
E0, N0, F = 759127.8, 2961387.25, 0.3048006
# What is kept: the Common to the north, the Science Center and Memorial Hall, Quincy Street's museums, down to the river houses, and west to the Kennedy School.
CROP = Polygon([(-318, -508), (-88, -508), (-62, -345), (60, -318), (96, -420), (250, -420), (262, -352), (438, -372), (446, -100), (436, 112), (330, 160),
                (345, 262), (222, 268), (212, 420), (352, 520), (352, 640), (212, 652), (150, 545), (70, 470), (-60, 432), (-262, 480), (-300, 440), (-352, 368), (-402, 240), (-402, -290), (-350, -420)])
BOX = CROP.bounds


def rows(name, BOX=BOX):
    r = shapefile.Reader(f'{SRC}/sources/{name}.shp.zip')
    bb = [E0 + BOX[0] / F, N0 - BOX[3] / F, E0 + BOX[2] / F, N0 - BOX[1] / F]
    for s in r.iterShapeRecords(bbox=bb):
        g = s.shape
        if not g.points: continue
        ends = (list(getattr(g, 'parts', [])) or [0]) + [len(g.points)]
        yield [[((p[0] - E0) * F, -(p[1] - N0) * F) for p in g.points[a:b]] for a, b in zip(ends, ends[1:])], s.record.as_dict(), g


def shape_of(parts):          # rings, holes by the even-odd rule
    out = Polygon()
    for p in parts:
        if len(p) > 3: out = out.symmetric_difference(Polygon(p).buffer(0))
    return out


r1 = lambda v: round(v, 2)
flat = lambda ring: [r1(v) for p in list(ring.coords)[:-1] for v in p]


def polys(g, least=1.5, tol=0.12):
    out = []
    for p in getattr(g, 'geoms', [g]):
        if p.geom_type != 'Polygon' or p.area < least: continue
        q = p.simplify(tol)
        if q.is_empty or q.geom_type != 'Polygon': continue
        out.append([flat(q.exterior)] + [flat(h) for h in q.interiors if Polygon(h).area > 1.2])
    return out


def layer(name, keep=lambda r: True):
    return unary_union([shape_of(p).simplify(0.05) for p, r, _ in rows(name) if keep(r)]).intersection(CROP)


detail = {r['building_row']: r for r in csv.DictReader(open(f'{SRC}/data/building-detail.csv'))}
dates = {r['building_row']: r for r in csv.DictReader(open(f'{SRC}/data/building-dates.csv'))}
addr = {}
for a in csv.DictReader(open(f'{SRC}/data/addresses.csv')): addr.setdefault(a['building_id'], a['full_addr'])

blds = shapefile.Reader(f'{SRC}/sources/BASEMAP_Buildings.shp.zip')
buildings, solid, ground = [], [], []
for sr in blds.iterShapeRecords(bbox=[E0 + BOX[0] / F, N0 - BOX[3] / F, E0 + BOX[2] / F, N0 - BOX[1] / F]):
    i = sr.record.oid
    ends = list(sr.shape.parts) + [len(sr.shape.points)]
    g = shape_of([[((p[0] - E0) * F, -(p[1] - N0) * F) for p in sr.shape.points[a:e]] for a, e in zip(ends, ends[1:])])
    r = sr.record.as_dict()
    if g.is_empty: continue
    if g.geom_type != 'Polygon': g = max(g.geoms, key=lambda q: q.area)
    c = g.representative_point()
    if not CROP.contains(c) or g.area < 9: continue
    d, y = detail.get(str(i + 1), {}), dates.get(str(i + 1), {})
    q = g.simplify(0.25)
    base = (r['TOP_SL'] - r['TOP_GL']) * F
    ground.append([r1(c.x), r1(c.y), r1(base)])
    solid.append(g)
    buildings.append({k: v for k, v in {
        'id': r['BldgID'], 't': r['TYPE'], 'a': addr.get(r['BldgID'], ''), 'p': flat(q.exterior), 'holes': [flat(h) for h in q.interiors if Polygon(h).area > 8],
        'eave': r1(r['ELEV_GL'] * F), 'top': r1(r['TOP_GL'] * F), 'g': r1(base), 'wall': d.get('wall_family', ''), 'st': d.get('reported_stories', ''), 'roof': d.get('roof_form', ''),
        'use': d.get('parcel_use', ''), 'style': d.get('assessor_style', ''), 'yr': y.get('assessed_year_built', '')}.items() if v not in ('', [])})
built = unary_union(solid)

roads = layer('BASEMAP_Roads').difference(built)
walks = {k: layer('BASEMAP_Sidewalks', lambda r, k=k: r['TYPE'] == t).difference(built).difference(roads) for k, t in (('brick', 'SW-BRICK'), ('concrete', 'SW-CONCRETE'), ('tar', 'SW-BITMINOUS'))}
wells = layer('BASEMAP_Sidewalks', lambda r: r['TYPE'] == 'TREE-WELL')
isle = layer('BASEMAP_Roads', lambda r: r['TYPE'] == 'RD-TRAF-ISLAND')
paths = layer('BASEMAP_PublicFootpaths').difference(built).difference(roads).difference(unary_union(list(walks.values())))
drives = unary_union([layer('BASEMAP_Driveways'), layer('BASEMAP_ParkingLots')]).difference(built).difference(roads).difference(paths).difference(unary_union(list(walks.values())))
print('buildings', len(buildings), 'roads', roads.area, 'walks', {k: round(v.area) for k, v in walks.items()}, 'paths', paths.area, 'drives', drives.area)

lines = {'fence': [], 'hedge': [], 'wall': []}
for parts, r, _ in rows('BASEMAP_Fences'):
    for p in parts:
        l = LineString(p).intersection(CROP)
        for q in getattr(l, 'geoms', [l]):
            if q.geom_type == 'LineString' and q.length > 3: lines['hedge' if r['TYPE'] == 'HEDGE' else 'fence'].append([r1(v) for c in q.simplify(0.2).coords for v in c])
for parts, r, g in rows('BASEMAP_Walls'):
    if r['TYPE'] == 'PLAZA-STRUCT': continue
    for p in parts:
        l = LineString(p).intersection(CROP)
        for q in getattr(l, 'geoms', [l]):
            if q.geom_type == 'LineString' and q.length > 3: lines['wall'].append([r1(v) for c in q.simplify(0.2).coords for v in c])

marks = {'cross': [], 'lane': [], 'bike': [], 'stop': []}
for parts, r, _ in rows('TRAFFIC_PavementMarkings'):
    k = {'PM-CROSSWALK': 'cross', 'PM-LANEMARKER': 'lane', 'PM-BIKE': 'bike', 'PM-STOPLINE': 'stop', 'PM-DIRECTIONAL': 'bike'}.get(r['TYPE'])
    if not k: continue
    for p in parts:
        l = LineString(p)
        if not CROP.contains(l): continue
        l = l.simplify(0.04)
        marks[k].append([r1(v) for c in l.coords for v in c])

stairs = []
for parts, r, g in rows('BASEMAP_Stairs'):
    s = shape_of(parts)
    if s.is_empty or not CROP.contains(s.centroid) or s.area < 3: continue
    if s.geom_type != 'Polygon': continue
    stairs.append(flat(s.simplify(0.15).exterior))

trees = []
for parts, r, _ in rows('ENVIRONMENTAL_StreetTrees'):
    if r['SiteType'] != 'Tree': continue
    x, z = parts[0][0]
    p = Point(x, z)
    if not CROP.contains(p) or roads.distance(p) < 0.25 or built.distance(p) < 1.1: continue
    trees.append((x, z, r['diameter'] or 6))
trees.sort(key=lambda t: -t[2])
kept = []
for t in trees:
    if all((t[0] - k[0]) ** 2 + (t[1] - k[1]) ** 2 > 5.2 ** 2 for k in kept): kept.append(t)
lamps = []
for parts, r, _ in rows('INFRA_StreetLights'):
    x, z = parts[0][0]
    if CROP.contains(Point(x, z)) and all((x - a) ** 2 + (z - b) ** 2 > 14 ** 2 for a, b in lamps): lamps.append((x, z))
streets = []
for parts, r, _ in rows('TRANS_Centerlines'):
    for p in parts:
        l = LineString(p).intersection(CROP.buffer(4))
        for q in getattr(l, 'geoms', [l]):
            if q.geom_type == 'LineString' and q.length > 8: streets.append([r['Street']] + [r1(v) for c in q.simplify(0.4).coords for v in c])
# The river, from the bend above the Kennedy School to the one below Dunster House, both banks.
RIVER = (-1000, -200, 500, 1000)
water = unary_union([shape_of(p) for p, r, _ in rows('HYDRO_WaterBodies', RIVER)]).intersection(box(*RIVER))
river = max(getattr(water, 'geoms', [water]), key=lambda g: g.area).simplify(1.2)
print('trees', len(kept), 'lamps', len(lamps), 'stairs', len(stairs), {k: len(v) for k, v in lines.items()}, {k: len(v) for k, v in marks.items()}, 'streets', len(streets))

out = {'about': 'City of Cambridge, Massachusetts, GIS open data (PDDL), gathered by Open Cambridge. Made by tools/harvard_city.py. Metres from the Harvard Square kiosk, x east, z south.',
       'crop': [r1(v) for c in list(CROP.exterior.coords)[:-1] for v in c], 'buildings': buildings, 'ground': ground,
       'roads': polys(roads), 'isle': polys(isle), 'brick': polys(walks['brick']), 'concrete': polys(walks['concrete']), 'tar': polys(walks['tar']), 'wells': polys(wells, 0.4), 'paths': polys(paths), 'drives': polys(drives, 6),
       'lines': lines, 'marks': marks, 'stairs': stairs, 'trees': [[r1(x), r1(z), round(d, 1)] for x, z, d in kept], 'lamps': [[r1(x), r1(z)] for x, z in lamps], 'streets': streets, 'river': flat(river.exterior)}
path = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'harvard_city.json')
json.dump(out, open(path, 'w'), separators=(',', ':'))
print(os.path.getsize(path), {k: len(json.dumps(v)) for k, v in out.items()})
