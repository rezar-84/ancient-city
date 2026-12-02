"""Level the baked DEM under large flat monuments (agoras, stadiums) — stdlib only.
Run: python3 -I scripts/level_terrain.py --config cities/<id>/city.config.json   (city:build runs it right after the bake)

The 30 m source DEM smears neighbouring slopes and tree cover across ground that was terraced flat in antiquity, so
the terrain pokes through a 200 m plaza at one end and leaves it hanging at the other. For each entry of the config's
`terrain.level` list — {name, lat, lon, length, width, bearing (compass direction of `length`), margin?} — every height
sample inside the rectangle is set to the median height found there, blending back to the untouched DEM across
`margin` metres (default 25). meta.json records what was levelled; a second run on the same bake is refused, because
blending an already-blended margin would creep. Re-bake (npm run city:build) to start from the source DEM."""
import argparse, array, json, math, os, statistics, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ap = argparse.ArgumentParser()
ap.add_argument('--config', required=True)
cfg = json.load(open(ap.parse_args().config))
areas = cfg.get('terrain', {}).get('level', [])
out = os.path.join(ROOT, cfg['terrain']['outDir'])
meta_path, bin_path = os.path.join(out, 'meta.json'), os.path.join(out, 'height.bin')
meta = json.load(open(meta_path))
if not areas:
    print(cfg['id'], 'no terrain.level entries'); sys.exit(0)
if meta.get('levelled'):
    if meta['levelled'] == areas:
        print(cfg['id'], 'already levelled for these areas'); sys.exit(0)
    sys.exit(f"{cfg['id']}: height.bin was already levelled with different areas; re-bake the terrain first (npm run city:build -- {cfg['id']})")

g = meta['grid']
h = array.array('f'); h.frombytes(open(bin_path, 'rb').read())
if sys.byteorder != 'little': h.byteswap()
assert len(h) == g * g, 'height.bin does not match meta.grid'
src = array.array('f', h)

def local(i, j):  # metres east / north of the bbox centre, for column i, row j (rows run north -> south)
    return (i / (g - 1) - 0.5) * meta['widthM'], (0.5 - j / (g - 1)) * meta['depthM']

for a in areas:
    cx = (a['lon'] - meta['lon0']) * meta['mPerDegLon']; cy = (a['lat'] - meta['lat0']) * meta['mPerDegLat']
    b = math.radians(a['bearing']); ux, uy = math.sin(b), math.cos(b)  # unit vector along `length`
    hl, hw, margin = a['length'] / 2, a['width'] / 2, a.get('margin', 25)
    inside, near = [], []
    for j in range(g):
        for i in range(g):
            x, y = local(i, j); dx, dy = x - cx, y - cy
            du, dv = abs(dx * ux + dy * uy) - hl, abs(dx * uy - dy * ux) - hw
            d = max(du, dv)  # <= 0 inside the rectangle, else distance beyond its nearer edge
            if d <= 0: inside.append(j * g + i)
            elif d < margin: near.append((j * g + i, d / margin))
    if not inside: sys.exit(f"{cfg['id']}: level area '{a.get('name')}' covers no height samples")
    target = statistics.median(src[k] for k in inside)
    for k in inside: h[k] = target
    for k, t in near:
        s = t * t * (3 - 2 * t)  # smoothstep back to the source DEM
        h[k] = target + (h[k] - target) * s
    print(f"{cfg['id']}: levelled {a.get('name', '?')} to {target - meta['minH']:.1f} m above the DEM minimum ({len(inside)} samples, {len(near)} blended)")

if sys.byteorder != 'little': h.byteswap()
open(bin_path, 'wb').write(h.tobytes())
meta['levelled'] = areas
open(meta_path, 'w', encoding='utf-8').write(json.dumps(meta, indent=2))
