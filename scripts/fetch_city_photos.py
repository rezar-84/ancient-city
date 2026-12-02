"""Fetch CC-licensed / Public Domain Wikimedia Commons photos for a city's landmarks,
resize to 1280px progressive JPEGs in public/cities/<id>/img/, and generate src/cities/<id>/images.ts
with exact author, license, title, and Wikimedia Commons URL attribution.

Usage:
  python3 -I scripts/fetch_city_photos.py
"""
import io, json, os, re, time, urllib.parse, urllib.request
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
UA = "AncientCities3D/1.0 (https://ar.ferially.com; heritage visualization)"

# Landmark ID -> Wikimedia Commons search queries (ordered by specificity)
CITY_QUERIES = {
    "aphrodisias": {
        "temple-of-aphrodite": ["Aphrodisias Temple of Aphrodite columns", "Temple of Aphrodite Aphrodisias"],
        "tetrapylon": ["Aphrodisias Tetrapylon", "Tetrapylon Aphrodisias"],
        "sebasteion": ["Aphrodisias Sebasteion", "Sebasteion Aphrodisias"],
        "stadium": ["Aphrodisias Stadium", "Stadium Aphrodisias Turkey"],
        "theatre": ["Aphrodisias Theatre", "Theater Aphrodisias"],
        "south-agora": ["Aphrodisias South Agora", "Portico of Tiberius Aphrodisias"],
        "bouleuterion": ["Aphrodisias Bouleuterion", "Odeon Aphrodisias"],
        "hadrianic-baths": ["Aphrodisias Hadrian Baths", "Baths of Hadrian Aphrodisias"],
        "north-agora": ["Aphrodisias North Agora"],
        "bishops-palace": ["Aphrodisias Bishop Palace"],
        "city-walls": ["Aphrodisias city wall", "Aphrodisias walls"],
        "museum": ["Aphrodisias Museum", "Aphrodisias sculpture museum"],
    },
    "ephesus": {
        "great-theatre": ["Ephesus Great Theatre", "Great Theater Ephesus"],
        "library-of-celsus": ["Library of Celsus Ephesus", "Celsus Library Ephesus"],
        "curetes-street": ["Curetes Street Ephesus", "Ephesus Curetes"],
        "terrace-houses": ["Terrace Houses Ephesus", "Ephesus Hanghäuser"],
        "temple-of-hadrian": ["Temple of Hadrian Ephesus"],
        "tetragonos-agora": ["Ephesus Agora", "Commercial Agora Ephesus"],
        "arcadiane": ["Arcadiane Ephesus", "Harbour Street Ephesus"],
        "odeon": ["Ephesus Odeon", "Bouleuterion Ephesus"],
        "fountain-of-trajan": ["Fountain of Trajan Ephesus", "Nymphaeum Traiani Ephesus"],
        "herakles-gate": ["Gate of Heracles Ephesus", "Hercules Gate Ephesus"],
        "scholastika-baths": ["Baths of Scholastica Ephesus", "Scholastika Baths Ephesus"],
        "prytaneion": ["Prytaneion Ephesus"],
        "domitian-temple": ["Temple of Domitian Ephesus"],
        "church-of-mary": ["Church of Mary Ephesus"],
    },
}

ALLOWED_LICENSES = ("CC BY", "CC0", "Public domain", "PD")


def strip_html(s):
    return re.sub(r"<[^>]+>", "", s or "").strip()


def api_get(params):
    url = "https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode(params)
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    raw = urllib.request.urlopen(req, timeout=20).read()
    return json.loads(raw.decode("utf-8"))


def search_commons(query, limit=6):
    data = api_get({
        "action": "query",
        "format": "json",
        "generator": "search",
        "gsrnamespace": "6",
        "gsrsearch": f"{query} filetype:bitmap",
        "gsrlimit": str(limit),
        "prop": "imageinfo",
        "iiprop": "url|size|mime|extmetadata",
        "iiurlwidth": "1280",
    })
    pages = list((data.get("query") or {}).get("pages", {}).values())
    results = []
    for p in pages:
        infos = p.get("imageinfo") or []
        if not infos:
            continue
        info = infos[0]
        if info.get("mime") not in ("image/jpeg", "image/png"):
            continue
        w, h = info.get("width", 0), info.get("height", 0)
        if w < 600 or h < 400:
            continue
        meta = info.get("extmetadata") or {}
        lic = strip_html((meta.get("LicenseShortName") or {}).get("value", ""))
        if not any(lic.startswith(ok) or ok in lic for ok in ALLOWED_LICENSES):
            continue
        author = strip_html((meta.get("Artist") or {}).get("value", "")) or "Wikimedia Commons contributor"
        author = re.sub(r"\s+", " ", author)[:60]
        title = (p.get("title") or "").replace("File:", "")
        title = re.sub(r"\.(jpg|jpeg|png)$", "", title, flags=re.I)[:140]
        thumb_url = info.get("thumburl") or info.get("url")
        desc_url = info.get("descriptionurl") or f"https://commons.wikimedia.org/wiki/{urllib.parse.quote(p.get('title', ''))}"
        results.append({
            "url": thumb_url,
            "desc_url": desc_url,
            "author": author,
            "license": lic,
            "title": title,
        })
    return results


def download_jpg(url, dst_path):
    if os.path.exists(dst_path):
        return True
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    raw = urllib.request.urlopen(req, timeout=25).read()
    im = Image.open(io.BytesIO(raw)).convert("RGB")
    if im.width > 1280:
        im = im.resize((1280, round(im.height * 1280 / im.width)), Image.LANCZOS)
    im.save(dst_path, quality=78, optimize=True, progressive=True)
    return True


for city_id, queries in CITY_QUERIES.items():
    out_dir = os.path.join(ROOT, "public", "cities", city_id, "img")
    os.makedirs(out_dir, exist_ok=True)
    manifest = {}
    used_urls = set()
    for lid, qlist in queries.items():
        picks = []
        for q in qlist:
            if len(picks) >= 2:
                break
            try:
                hits = search_commons(q, limit=6)
            except Exception as exc:
                print(f"[{city_id}/{lid}] search error: {exc}")
                continue
            for h in hits:
                if len(picks) >= 2:
                    break
                if h["desc_url"] in used_urls:
                    continue
                fname = f"{lid}_{len(picks) + 1}.jpg"
                dst = os.path.join(out_dir, fname)
                try:
                    download_jpg(h["url"], dst)
                    used_urls.add(h["desc_url"])
                    picks.append({
                        "src": f"/img/{fname}",
                        "credit": f"{h['author']} · {h['license']} · via Wikimedia Commons",
                        "kind": "photo",
                        "title": h["title"],
                        "url": h["desc_url"],
                    })
                except Exception as exc:
                    print(f"[{city_id}/{lid}] download error: {exc}")
                time.sleep(0.25)
        if picks:
            manifest[lid] = picks
    ts_path = os.path.join(ROOT, "src", "cities", city_id, "images.ts")
    ts = "import type { Img } from '../../content/types'\n"
    ts += "/** GENERATED by scripts/fetch_city_photos.py from Wikimedia Commons (CC / PD). */\n"
    ts += f"export const IMAGES: Record<string, Img[]> = {json.dumps(manifest, ensure_ascii=False, indent=2)}\n"
    open(ts_path, "w", encoding="utf-8").write(ts)
    total_imgs = sum(len(v) for v in manifest.values())
    print(f"[{city_id}] saved {total_imgs} photos across {len(manifest)} landmarks -> {ts_path}")
