"""Paint modern features (houses, hotels, roads, parking, pools, residential areas) out of a city's
satellite texture for the 'Ancient' view.
Usage:
  python3 -I scripts/bake_ancient_texture.py --config cities/<id>/city.config.json
  python3 -I scripts/bake_ancient_texture.py  # defaults to Hierapolis (cities/hierapolis/city.config.json)

Mask comes from local GeoJSON (if present, e.g. Hierapolis research/geo/all_features.geojson) or
OpenStreetMap Overpass API (cached under scripts/.tilecache/<id>/osm_modern.json), plus a subtle
colorimetric fallback for modern bright/asphalt roofs if OSM coverage is sparse.
Fill = multi-scale pyramid inpaint + organic Anatolian scrub/earth grain.
Outputs <outDir>/sat_ancient.jpg (4096) and <outDir>/sat_ancient_2k.jpg (2048)."""
import argparse, json, os, time, urllib.parse, urllib.request
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
parser = argparse.ArgumentParser()
parser.add_argument("--config", default=os.path.join(ROOT, "cities/hierapolis/city.config.json"))
args = parser.parse_args()

cfg = json.load(open(args.config, encoding="utf-8"))
CITY_ID = cfg["id"]
OUT = os.path.join(ROOT, cfg.get("terrain", {}).get("outDir", f"public/cities/{CITY_ID}/terrain"))
CACHE = os.path.join(ROOT, "scripts", ".tilecache", CITY_ID)
meta = json.load(open(os.path.join(OUT, "meta.json"), encoding="utf-8"))
B = meta["bbox"]
N = 4096
pxm = N / meta["widthM"]  # pixels per metre
sat = Image.open(os.path.join(OUT, "sat.jpg")).convert("RGB")
if sat.size != (N, N):
    sat = sat.resize((N, N), Image.LANCZOS)


def P(lon, lat):
    return ((lon - B["w"]) / (B["e"] - B["w"]) * N, (B["n"] - lat) / (B["n"] - B["s"]) * N)


def rings(g):
    if g["type"] == "Polygon":
        return [g["coordinates"][0]]
    if g["type"] == "MultiPolygon":
        return [p[0] for p in g["coordinates"]]
    return []


def fetch_overpass_features(bbox):
    os.makedirs(CACHE, exist_ok=True)
    cache_path = os.path.join(CACHE, "osm_modern.json")
    if os.path.exists(cache_path):
        return json.load(open(cache_path, encoding="utf-8"))
    s, w, n, e = bbox["s"], bbox["w"], bbox["n"], bbox["e"]
    query = f"""
    [out:json][timeout:30];
    (
      way["building"]({s},{w},{n},{e});
      way["highway"~"primary|secondary|tertiary|unclassified|residential|service|pedestrian|living_street|trunk"]({s},{w},{n},{e});
      way["landuse"~"residential|commercial|retail|industrial|construction|farmland|orchard|greenhouse_horticulture"]({s},{w},{n},{e});
      way["amenity"="parking"]({s},{w},{n},{e});
      way["leisure"~"swimming_pool|park|pitch|sports_centre|water_park"]({s},{w},{n},{e});
      way["tourism"~"hotel|motel|guest_house|camp_site|caravan_site"]({s},{w},{n},{e});
    );
    out body geom;
    """
    data = urllib.parse.urlencode({"data": query}).encode("utf-8")
    endpoints = [
        "https://overpass-api.de/api/interpreter",
        "https://maps.mail.ru/osm/tools/overpass/api/interpreter",
        "https://overpass.kumi.systems/api/interpreter",
    ]
    elements = []
    for url in endpoints:
        try:
            req = urllib.request.Request(url, data=data, headers={"User-Agent": "heritage-viz-bake/1.0"})
            raw = urllib.request.urlopen(req, timeout=15).read()
            elements = json.loads(raw.decode("utf-8")).get("elements", [])
            if elements:
                break
        except Exception as exc:
            print(f"[bake_ancient] Overpass retry ({url}): {exc}")
            time.sleep(1.0)
    feats = []
    for el in elements:
        geom = el.get("geometry")
        if not geom or len(geom) < 2:
            continue
        tags = el.get("tags", {})
        coords = [[pt["lon"], pt["lat"]] for pt in geom]
        is_closed = len(coords) >= 4 and coords[0] == coords[-1]
        if is_closed and not tags.get("highway"):
            feats.append({"properties": tags, "geometry": {"type": "Polygon", "coordinates": [coords]}})
        else:
            feats.append({"properties": tags, "geometry": {"type": "LineString", "coordinates": coords}})
    if feats:
        open(cache_path, "w", encoding="utf-8").write(json.dumps(feats))
    return feats


local_geo = os.path.join(ROOT, cfg["geoDir"], "all_features.geojson") if cfg.get("geoDir") else None
if local_geo and os.path.exists(local_geo):
    feats = json.load(open(local_geo, encoding="utf-8"))["features"]
else:
    feats = fetch_overpass_features(B)

trav = [f for f in feats if f["properties"].get("name") == "Pamukkale Travertenleri"]
mask = Image.new("L", (N, N), 0)
d = ImageDraw.Draw(mask)
ROAD_W = {
    "trunk": 18, "primary": 14, "secondary": 12, "tertiary": 9,
    "unclassified": 7, "residential": 7, "service": 5, "pedestrian": 6, "living_street": 6,
}

tpoly = None
if trav:
    tpoly = Image.new("L", (N, N), 0)
    ImageDraw.Draw(tpoly).polygon([P(*c) for c in rings(trav[0]["geometry"])[0]], fill=255)
    tpoly = np.asarray(tpoly) > 0

n_masked = 0
for f in feats:
    p, g = f["properties"], f["geometry"]
    name = p.get("name") or ""
    if (
        p.get("historic")
        or p.get("ruins")
        or p.get("archaeological_site")
        or p.get("building") == "ruins"
        or "Antik" in name
        or "Antique" in name
    ):
        continue
    poly = False
    width = 0
    if p.get("building"):
        poly = True
    elif p.get("landuse") in ("residential", "commercial", "retail", "industrial", "construction", "greenhouse_horticulture"):
        poly = True
    elif p.get("amenity") == "parking":
        poly = True
    elif p.get("leisure") in ("swimming_pool", "park", "pitch", "sports_centre", "water_park"):
        poly = True
    elif p.get("tourism") in ("hotel", "motel", "guest_house", "camp_site", "caravan_site"):
        poly = True
    elif p.get("natural") == "water":
        poly = True
    elif p.get("highway") in ROAD_W:
        width = ROAD_W[p["highway"]]
    else:
        continue

    if poly:
        for r in rings(g):
            pts = [P(*c) for c in r]
            if len(pts) < 3:
                continue
            if tpoly is not None and p.get("natural") == "water":
                cx, cy = np.mean([q[0] for q in pts]), np.mean([q[1] for q in pts])
                if 0 <= int(cy) < N and 0 <= int(cx) < N and tpoly[int(cy), int(cx)]:
                    continue
            d.polygon(pts, fill=255)
            n_masked += 1
    elif width and g["type"] == "LineString":
        d.line([P(*c) for c in g["coordinates"]], fill=255, width=max(3, int(width * pxm)), joint="curve")
        n_masked += 1

mask = mask.filter(ImageFilter.MaxFilter(9)).filter(ImageFilter.GaussianBlur(2))
M = np.asarray(mask).astype(np.float32) / 255.0
img = np.asarray(sat).astype(np.float32) / 255.0

# Colorimetric fallback if OSM Overpass was unavailable: detect modern synthetic roofs (vivid terracotta/blue/white
# plastic/metal) and dark neutral asphalt outside the immediate archaeological core so ancient view still paints out modern clutter.
if n_masked == 0:
    r, g, b = img[..., 0], img[..., 1], img[..., 2]
    maxc = np.maximum(np.maximum(r, g), b)
    minc = np.minimum(np.minimum(r, g), b)
    sat_c = maxc - minc
    lum0 = 0.299 * r + 0.587 * g + 0.114 * b
    modern_roof = ((r - g > 0.14) & (r - b > 0.18) & (lum0 > 0.28)) | ((b - r > 0.08) & (lum0 > 0.25))
    bright_sheet = (lum0 > 0.86) & (sat_c < 0.08)
    asphalt = (sat_c < 0.035) & (lum0 > 0.18) & (lum0 < 0.38)
    cmask = Image.fromarray(((modern_roof | bright_sheet | asphalt).astype(np.uint8)) * 255)
    cmask = cmask.filter(ImageFilter.MaxFilter(7)).filter(ImageFilter.GaussianBlur(2))
    M = np.asarray(cmask).astype(np.float32) / 255.0

# Pyramid inpaint: average known pixels at coarser scales, fill holes coarse-to-fine
def down(a, w):
    h2, w2 = a.shape[0] // 2, a.shape[1] // 2
    a = a[: h2 * 2, : w2 * 2]
    w = w[: h2 * 2, : w2 * 2]
    aw = (a * w[..., None]).reshape(h2, 2, w2, 2, 3).sum((1, 3))
    ws = w.reshape(h2, 2, w2, 2).sum((1, 3))
    return aw / np.maximum(ws, 1e-6)[..., None], np.minimum(ws, 1)


levels = []
a, w = img, 1.0 - M
while a.shape[0] > 8:
    levels.append((a, w))
    a, w = down(a, w)
fill = a
for a, w in reversed(levels):
    up = np.asarray(
        Image.fromarray((np.clip(fill, 0, 1) * 255).astype(np.uint8)).resize((a.shape[1], a.shape[0]), Image.BILINEAR)
    ).astype(np.float32) / 255.0
    fill = a * w[..., None] + up * (1.0 - w[..., None])

# Organic multi-octave noise grain + nudge inpainted fill toward dry Anatolian scrub / earth tones
rng = np.random.default_rng(7)
grain = np.zeros((N, N), np.float32)
for cell, amp in ((3, 0.035), (12, 0.04), (48, 0.05), (192, 0.04)):
    small = rng.standard_normal((N // cell + 1, N // cell + 1)).astype(np.float32)
    grain += np.asarray(Image.fromarray(small).resize((N, N), Image.BICUBIC))[:N, :N] * amp

scrub = np.array([0.52, 0.49, 0.38], np.float32)
fill = fill * 0.65 + scrub * 0.35
grain_rgb = grain[..., None] * np.array([1.0, 0.95, 0.8], np.float32)

# Subtle warm ancient-landscape tone grade across the whole map so ancient view is clearly distinct from modern
lum = img[..., 0] * 0.299 + img[..., 1] * 0.587 + img[..., 2] * 0.114
base_ancient = img * 0.78 + lum[..., None] * 0.22
base_ancient = np.clip(base_ancient * np.array([1.03, 0.99, 0.91], np.float32), 0, 1)

out = base_ancient * (1.0 - M[..., None]) + np.clip(fill + grain_rgb, 0, 1) * M[..., None]
res = Image.fromarray((np.clip(out, 0, 1) * 255).astype(np.uint8))
res.save(os.path.join(OUT, "sat_ancient.jpg"), quality=82)
res.resize((2048, 2048), Image.LANCZOS).save(os.path.join(OUT, "sat_ancient_2k.jpg"), quality=82)
print(f"[{CITY_ID}] masked features: {n_masked}, coverage: {M.mean() * 100:.1f}% -> {OUT}/sat_ancient*.jpg")
