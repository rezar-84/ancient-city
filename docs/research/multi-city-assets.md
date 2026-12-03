# Multi-City Historical Research, Material Design & 3D Asset Pipeline Specification

> **Work item:** `HIER-013` · **Cities covered:** Hierapolis (baseline), Aphrodisias (Pack #2), Ephesus (Pack #3)
> **Accuracy rule (`AGENTS.md` §9):** Every archaeological date, dimension, material, and institutional attribution below is grounded in published scholarship (UNESCO WHC 485 / 1519 / 1018, MAIER, NYU/Oxford Aphrodisias Excavations, Austrian Archaeological Institute ÖAI). All AI-generated period art and portraits must be clearly labelled as **illustrative reconstructions**, never archaeological records.

---

## 1. Comparative Historical & Material Matrix

| Dimension | Hierapolis (Phrygia) | Aphrodisias (Caria) | Ephesus (Ionia) |
| --- | --- | --- | --- |
| **UNESCO / Lead Mission** | WHC 485 (1988) · MAIER (Italian Mission, F. D'Andria) | WHC 1519 (2017) · NYU / Oxford (K. Erim 1961–90; R.R.R. Smith 1991–) | WHC 1018 (2015) · ÖAI (Austrian Archaeological Institute, 1895–) |
| **Peak Urban Eras** | Hellenistic (190 BC) → Roman Imperial (AD 60–300) → Byzantine (AD 400–650) | Late Hellenistic (100 BC) → Roman Imperial (AD 1–330) → Late Antique/Byzantine (AD 330–700) | Hellenistic Lysimachean (290 BC) → Roman Imperial Capital of Asia (AD 1–300) → Late Antique/Council Era (AD 350–650) |
| **Primary Stone & Material Palette** | Warm cream **Pamukkale travertine** (thermal calcium carbonate deposits), local limestone ashlar, white/brecciated marble accents | **Babadağ / local quarry** medium-to-coarse white & blue-grey marble for civic blocks; **Göktepe** (~40 km SW) fine-grained pure white, *nero antico* black, and banded marble for prestige columns & statuary | **Proconnesian** (Marmara Island) white-and-grey banded marble for streets, pavings, civic monuments; **Phrygian *Pavonazzetto*** purple-veined marble (Library of Celsus shafts); brick-faced *opus caementicium* vaults; terracotta pan-and-cover roof tiles |
| **Urban Morphology & Map Plan** | Hippodamian grid on travertine plateau along Frontinus Street (N–S plateia), anchored by Sacred Pool/Ploutonion and Theatre hillside | Regular Hellenistic–Roman marble grid aligned to Temple of Aphrodite & North–South Agora axis, framed by Stadium (N, ~270 m) and Theatre hill (S) | Valley-saddle urbanism between Panayırdağ (Mount Pion) and Bülbüldağ (Mount Koressos): Harbour → Arcadiane → Great Theatre → Marble Road → Library of Celsus → sloped Curetes Street → Upper State Agora |
| **Signature AR Hero Monument** | **Roman Theatre** (existing `theatre.glb` / `.usdz`, 1:150 scale) | **Tetrapylon** (mid–late 2nd c. AD Antonine sanctuary gateway; 16 spiral-fluted & carved columns in 4×4 groups; broken-recessed western pediment with Erotes-and-acanthus relief; anastylosis 1991 with ~85% original blocks) | **Library of Celsus** (c. AD 110–135; two-storey scenographic marble facade ~17 m high × 21 m wide on 9-step podium; optical curvature; 4 Virtue niches—*Sophia, Arete, Episteme, Ennoia*; reading hall ~10.9 × 16.7 m; crypt of Celsus beneath apse) |

---

## 2. Peoples, Clothing & Everyday Objects (Visual Direction for Portraits & Period Art)

### 2.1 Aphrodisias (Caria)
- **Zenas (`zenas`, AD 200, Master Marble Sculptor):**
  - **Clothing:** Undyed/ochre wool *exomis* (one-shoulder artisan tunic belted at waist) dusted with fine white marble powder, leather sandals (*crepidae*), linen head-tie or bareheaded with weathered sun-tanned features.
  - **Objects:** Iron point & claw chisels (*gradina*), wooden mallet, bronze calipers, unfinished marble portrait bust or acanthus capital block in the Bouleuterion workshop courtyard.
- **Tata (`tata`, AD 200, Civic Benefactress & Priestess):**
  - **Clothing:** Fine pleated linen *chiton* in warm terracotta/madder rose draped beneath a cream/ochre wool *himation* rendered with deep classical folds (echoing Aphrodisian *wet-fold* marble drapery), modest gold earrings and civic wreath/diadem.
  - **Objects:** Waxed civic decree tablet or papyrus roll, bronze libation *phiale*, shaded marble colonnade of the South Agora reflecting pool (170 m) with plane trees behind.
- **Asklepiodotos (`asklepiodotos`, AD 500, Late Antique Philosopher):**
  - **Clothing:** Slate-blue/grey Late Antique wool *himation* (philosopher's mantle, *tribon*) over a long-sleeved cream tunic (*tunica manicata*) with subtle woven gold-ochre *clavi* trim; trimmed beard.
  - **Objects:** Bound parchment codex (reflecting the 5th-century shift from scroll to codex), reed stylus, colonnaded peristyle near the Bouleuterion and converted Temple-Cathedral basilica.

### 2.2 Ephesus (Ionia — Roman Provincial Capital of Asia)
- **Civic & Imperial Society (for period scenes):**
  - **Clothing:** Roman provincial citizens in woollen *tunica* and draped *toga* (magistrates with *toga praetexta* purple border); elite women in layered *stola* and *palla* in madder, Tyrian-inspired purple, saffron, and fine imported linen with gold *fibulae* (brooches) and leather sandals; harbour porters and merchants in belted knee-length wool tunics; Late Antique clergy and bishops (Council of Ephesus, AD 431) in white *alb* and patterned *dalmatica*/*phelonion*.
  - **Objects:** Papyrus scrolls in wooden *capsae* (Library of Celsus held ~12,000–15,000 scrolls), marble street paving slabs, oil lamps, terracotta amphorae from Aegean maritime trade, frescoed peristyle dining couches (*triclinium*) and geometric mosaics (Terrace Houses).

---

## 3. Latest 3D Modeling, AR & Web Performance Standards (2025–2026)

### 3.1 Tooling Roles (Verified Against Active Environment)
- **Stitch MCP (`StitchMCP`):** Google Stitch is an AI **UI screen & design-system generator** (`generate_screen_from_text`, `create_design_system`). It does **not** generate 3D meshes, GLB/USDZ files, or standalone historical illustrations/portraits. It may optionally be used later if UI layout concepts (e.g., Character Chooser or Museum Card layouts) are desired.
- **2D Historical Art, Portraits, Clothing & Scene Illustrations:** Generated via the **`image-generator`** subagent from the historical briefs in §2, post-processed to web-optimised progressive JPEGs (`120–280 KB`, 16:9 for era/landmark art, 3:4 or 1:1 for portraits) matching Hierapolis's `public/cities/hierapolis/{art,characters}/` budget.
- **3D AR Hero Models (`.glb` + `.usdz`):** Generated via our pure-TypeScript procedural PBR + AO bake pipeline (`scripts/export_models.ts` + `scripts/ar/*`), extended to `--city=<id>|all` with city-specific stone PBR recipes and monument builders (`tetrapylon_ar.ts`, `celsus_ar.ts`, `theatre_ar.ts`).
- **Voice Narration & Character Audio:** Generated via generalised ElevenLabs `eleven_multilingual_v2` scripts (`scripts/tts_elevenlabs.ts --city=<id>|all` and `scripts/characters_elevenlabs.ts --city=<id>|all`) outputting 44.1 kHz MP3 (`96 kbps` narration, `64 kbps` character voiceovers) under `public/cities/<id>/audio/`.

### 3.2 Mobile & WebGL Performance Budgets (`charter.md` + 2025/2026 Industry Targets)
| Metric | Budget / Target | How Enforced |
| --- | --- | --- |
| **Initial Explore transfer** | ≤ 12 MB (lazy-gate walk & AR models) | AR `.glb`/`.usdz` loaded only inside `<ARViewer>` on click; per-city audio fetched on play; portraits loaded only in Walk `CharacterSelect`. |
| **AR Hero GLB size** | Target ≤ 5 MB (ideal 1.5–4 MB); `AR_TEX=512` default for new hero exports if `1024` exceeds 5 MB | `scripts/export_models.ts` logs byte size; `tests/city-pack.test.cjs` checks file presence & size ceiling. |
| **AR Hero triangle count** | < 100k tris (target 15k–60k tris after buried-face culling in `scripts/ar/bake.ts`) | Logged by `scripts/export_models.ts` during export. |
| **AR Texture VRAM** | ≤ 30–50 MB uncompressed GPU memory (≤ 4 material buckets × 512² or 1024² base/normal/ORM) | Shared material buckets in `scripts/ar/soup.ts` (`limestone`, `travertine`, `marble`, `paving`, plus city-tuned marble recipes). |
| **Cross-platform AR** | `<model-viewer>` with `ar-modes="webxr scene-viewer quick-look"`, GLB (`src`) + USDZ (`ios-src`), tabletop scale (`~0.6–0.8 m` wide on plinth) | Existing [ARViewer.tsx](file:///home/rubuntu/Projects/ferial/hierapolis/src/ar/ARViewer.tsx) already resolves `cityAsset(city, l.model.glb/usdz)`. |
| **Future upgrade path (noted, not blocking `HIER-013`)** | Meshopt (`EXT_meshopt_compression`) + KTX2/BasisU (`KHR_texture_basisu` ETC1S albedo / UASTC normal) via `gltf-transform` | Already used for `public/models/citizens/*.glb` (`createMeshoptGLTFLoader`); can be added as a post-pass to `export_models.ts` if AR hero GLBs approach the 5 MB ceiling. |
