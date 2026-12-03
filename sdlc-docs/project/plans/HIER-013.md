---
status: draft
owner: product-manager
last-reviewed: 2026-12-03
---

# Plan — HIER-013 Phase C Parity & Multi-City Media/AR Pipelines

**Tier:** 2 **Effort:** Normal **Depends on:** `HIER-011`, `HIER-012`, `HIER-017` (all Done)

## Problem

Aphrodisias (Pack #2) and Ephesus (Pack #3) have full 3D monuments, real DEM/ancient terrain, OSM ruins, Wikimedia photos, and Print parity, but lack Phase C rich media that Hierapolis already ships:
1. **No ElevenLabs EN/TR narration** for landmarks or guided tour stops (Aphrodisias: 21 clips × 2 langs = 42; Ephesus: 24 clips × 2 langs = 48), and **no character voiceovers** for Aphrodisias's 3 Walk personas (24 clips).
2. **No AI period art or character portraits** (`public/cities/{aphrodisias,ephesus}/art/`, `public/cities/aphrodisias/characters/`), leaving Aphrodisias `CharacterSelect` portraits empty (`portrait: ''`) and missing era backdrops.
3. **No AR hero 3D models** (`capabilities.ar: false` on both packs), whereas Hierapolis ships an interactive WebXR/Quick Look Theatre model.
4. **Offline authoring scripts are still hardcoded to Hierapolis's legacy paths** (`scripts/tts_elevenlabs.ts`, `scripts/characters_elevenlabs.ts`, `scripts/export_models.ts` still write to `public/audio/` and `public/models/` instead of `public/cities/<id>/`).

## Outcome

All three city packs (Hierapolis, Aphrodisias, Ephesus) share parameterised `--city=<id>|all` authoring pipelines for ElevenLabs narration, character voiceovers, and PBR/AO-baked AR `.glb`/`.usdz` hero models; Aphrodisias and Ephesus ship verified EN/TR narration, labelled AI period art & character portraits, and tabletop AR hero models (Aphrodisias Tetrapylon, Ephesus Library of Celsus) with `capabilities.ar: true`, while keeping initial Explore transfer ≤ 12 MB and all checks green.

## Approach

Grounded in [docs/research/multi-city-assets.md](../../../docs/research/multi-city-assets.md):

1. **Generalise ElevenLabs narration pipeline (`scripts/tts_elevenlabs.ts`):**
   - Accept `--city=hierapolis|aphrodisias|ephesus|all`, `--only=...`, `--force`, `--dry-run`.
   - Load each city pack's `landmarks` and `tour` steps directly from `src/cities/<id>/index.ts`.
   - Write MP3s (`mp3_44100_96`, `eleven_multilingual_v2`) to `public/cities/<id>/audio/{en,tr}/<landmark>.mp3` and `tour-<stop>.mp3`.
   - Regenerate a per-city audio manifest (`src/cities/<id>/audio.ts`, keeping `src/content/audio.ts` for Hierapolis) and wire `audio: { en, tr }` on Aphrodisias & Ephesus landmarks and tour stops.
   - Generate all 42 Aphrodisias + 48 Ephesus narration clips using `.env.local` `ELEVENLABS_API_KEY` / `ELEVENLABS_VOICE_ID`.

2. **Generalise ElevenLabs character voice pipeline (`scripts/characters_elevenlabs.ts`):**
   - Accept `--city=<id>|all`, `--only=...`, `--force`, `--dry-run`.
   - Read `pack.characters` for any city with Walk characters; assign distinct voices (`zenas`, `tata`, `asklepiodotos` mapped to appropriate male/female ElevenLabs voice IDs).
   - Write MP3s (`mp3_44100_64`) to `public/cities/<id>/audio/characters/<id>-intro-<lang>.mp3` and `<id>-<landmark>-<lang>.mp3` (already resolved at runtime by `src/audio/characterVoice.ts` via `cityAsset`).
   - Generate all 24 Aphrodisias character clips.

3. **Generate historically grounded AI period art & portraits (`image-generator`):**
   - **Tool note:** `StitchMCP` is a UI screen/design-system tool and cannot generate 2D historical illustrations or 3D meshes; 2D art/portraits use `image-generator` guided by [docs/research/multi-city-assets.md](../../../docs/research/multi-city-assets.md) §2, converted to progressive JPEGs (`≤ 280 KB` each).
   - **Aphrodisias portraits (`public/cities/aphrodisias/characters/`):** `zenas.jpg`, `tata.jpg`, `asklepiodotos.jpg`; wire `portrait: '/characters/<id>.jpg'` in `src/cities/aphrodisias/index.ts`.
   - **Aphrodisias period art (`public/cities/aphrodisias/art/`):** `sanctuary-hellenistic.jpg`, `plateia-roman.jpg`, `pilgrims-byzantine.jpg` (matching `CharacterSelect.tsx` `ERA_ART` keys), plus `tetrapylon-festival.jpg`, `sculptor-workshop.jpg` wired to `tetrapylon` and `sebasteion`/`bouleuterion`.
   - **Ephesus period art (`public/cities/ephesus/art/`):** `celsus-library.jpg`, `curetes-roman.jpg`, `terrace-houses-life.jpg`, `harbour-arcadiane.jpg`, `council-church-byzantine.jpg` wired onto `library-of-celsus`, `curetes-street`, `terrace-houses`, `arcadiane`, `church-of-mary`.
   - Ensure every AI-generated image is labelled as an AI reconstruction in the UI (`InfoDrawer` / `CharacterSelect`, per `AGENTS.md` §9).

4. **Generalise AR hero 3D model export pipeline (`scripts/export_models.ts` + `scripts/ar/`):**
   - Accept `--city=hierapolis|aphrodisias|ephesus|all` and `AR_TEX=512|1024`.
   - Add `scripts/ar/tetrapylon_ar.ts` (Aphrodisias Tetrapylon: 16 fluted columns in 4×4 clusters, broken-recessed western pediment, carved cornice, paved display plinth, Babadağ/Göktepe marble PBR recipes) → `public/cities/aphrodisias/models/tetrapylon.glb` & `.usdz`.
   - Add `scripts/ar/celsus_ar.ts` (Ephesus Library of Celsus: 9-step podium, two-storey aedicular facade with alternating triangular/segmental pediments, reading hall massing, Proconnesian + veined marble PBR recipes) → `public/cities/ephesus/models/celsus-library.glb` & `.usdz`.
   - Update Hierapolis export target in `scripts/export_models.ts` from legacy `public/models/` to `public/cities/hierapolis/models/`.
   - Wire `model: { glb, usdz, credit }` on `tetrapylon` (Aphrodisias) and `library-of-celsus` (Ephesus), set `capabilities.ar: true` on both packs, and bump `MODEL_REV` in `src/ar/ARViewer.tsx`.

5. **Validation & tests:**
   - Extend `scripts/city_check.mjs` and `tests/city-pack.test.cjs` to verify that every declared `audio`, `portrait`, `art`, and `model` (`glb`/`usdz`) file exists on disk under `public/cities/<id>/` and that AR `.glb` files stay within the mobile size budget (`≤ 6.5 MB`).
   - Add unit tests for the generalised script CLI argument parsing / path resolution without hitting live ElevenLabs APIs.

## Spec changes

`none` — `CityPack` interface (`src/cities/types.ts`) already supports `capabilities.ar`, `Landmark.model`, `Landmark.art`, `Landmark.audio`, `TourStep.audio`, and `Character.portrait`; no contract or schema changes are required.

## Files that change

- `docs/research/multi-city-assets.md` (new)
- `sdlc-docs/project/plans/HIER-013.md` (new)
- `sdlc-docs/project/backlog.md`
- `scripts/tts_elevenlabs.ts`
- `scripts/characters_elevenlabs.ts`
- `scripts/export_models.ts`
- `scripts/ar/tetrapylon_ar.ts` (new)
- `scripts/ar/celsus_ar.ts` (new)
- `scripts/city_check.mjs`
- `src/cities/aphrodisias/audio.ts` (new)
- `src/cities/aphrodisias/index.ts`
- `src/cities/ephesus/audio.ts` (new)
- `src/cities/ephesus/index.ts`
- `src/ar/ARViewer.tsx`
- `public/cities/aphrodisias/audio/**` (new)
- `public/cities/aphrodisias/art/**` (new)
- `public/cities/aphrodisias/characters/**` (new)
- `public/cities/aphrodisias/models/**` (new)
- `public/cities/ephesus/audio/**` (new)
- `public/cities/ephesus/art/**` (new)
- `public/cities/ephesus/models/**` (new)
- `tests/city-pack.test.cjs`
- `scripts/lib/cityCli.ts` (new, added during BUILD)
- `scripts/ar/parts.ts` (new, added during BUILD)
- `scripts/ar/textures.ts` (added during BUILD)
- `scripts/ar/writers.ts` (added during BUILD)
- `src/cities/registry.ts` (added during BUILD)
- `src/content/audio.ts` (added during BUILD)
- `README.md` (added during BUILD)

## Order of work

1. Generalise `scripts/tts_elevenlabs.ts` and `scripts/characters_elevenlabs.ts` with `--city=<id>|all` and `--dry-run`, then generate EN/TR narration + Aphrodisias character voiceovers and wire `audio.ts` into both city packs. *(Riskiest step: external ElevenLabs API rate limits / quota.)*
2. Generate historically grounded AI portraits (3 Aphrodisias) and period art (5 Aphrodisias, 5 Ephesus) via `image-generator`, optimise to JPEGs (`≤ 280 KB`), and wire into both city packs.
3. Build `scripts/ar/tetrapylon_ar.ts` and `scripts/ar/celsus_ar.ts`, generalise `scripts/export_models.ts` to `--city=<id>|all`, export `.glb`/`.usdz` within mobile triangle & byte budgets, enable `capabilities.ar: true`, and bump `MODEL_REV` in `src/ar/ARViewer.tsx`.
4. Extend `scripts/city_check.mjs` and `tests/city-pack.test.cjs` to validate all new per-city audio, art, portrait, and AR model files + size budgets.
5. Run full `sdlc.py verify`, ship review, and close `HIER-013`.

## Alternatives rejected

| Option | Why not |
| --- | --- |
| Use Stitch MCP to generate 3D models, clothing, and character portraits | Verified against Stitch MCP tool schemas: Google Stitch only generates UI screens and design systems (`generate_screen_from_text`, `create_design_system`), not 3D meshes or standalone illustrations. |
| Browser Web Speech API fallback only (skip ElevenLabs) | Browser TTS quality varies wildly across OS/browsers and breaks offline/museum parity with Hierapolis's studio-grade EN/TR narration. |
| External paid 3D photogrammetry / Sketchfab models for AR | Licensing/attribution risks, inconsistent tabletop scale, large unoptimised textures, and disconnect from the live procedural 3D monuments already in the scene. |
| Export 1024² textures for all AR models regardless of size | Can push GLB > 6 MB and USDZ > 11 MB; defaulting new exports to `AR_TEX=512` (or `1024` only when GLB ≤ 5 MB) keeps mobile VRAM and download budgets healthy. |

## Affected surfaces

- **Code:** Offline authoring scripts (`scripts/`), Aphrodisias & Ephesus city pack modules (`src/cities/{aphrodisias,ephesus}/`), `src/ar/ARViewer.tsx`, `scripts/city_check.mjs`, `tests/city-pack.test.cjs`.
- **Data:** Static media assets under `public/cities/{aphrodisias,ephesus}/{audio,art,characters,models}/`.
- **Contracts:** None (`CityPack` interface unchanged; `public/sw.js` and `nginx.conf` unchanged).
- **Docs to update:** `sdlc-docs/project/backlog.md`, `sdlc-docs/project/worklog.md`, `sdlc-docs/project/assumptions-and-risks.md` (close U2 ElevenLabs authorisation note if resolved).

## Failure modes

- **ElevenLabs API rate limit / quota exhaustion:** Scripts skip already-generated files by default (`existsSync(file) && !force`), so partial runs resume cleanly without wasting credits; `--dry-run` reports exact character count before sending any request.
- **Missing `.env.local` key on CI or developer machine:** Authoring scripts fail fast with a clear error message; runtime app and CI never call ElevenLabs (committed MP3s only).
- **Oversized AR GLB/USDZ crashing mobile Safari/Chrome VRAM:** `scripts/export_models.ts` logs triangle count and file sizes; `AR_TEX=512` keeps textures compact; `tests/city-pack.test.cjs` enforces a hard byte-size ceiling.
- **Missing or misnamed asset path in city pack:** Caught automatically by `npm run city:check` and `tests/city-pack.test.cjs`.

## Test strategy

- **Acceptance criteria mapping:**
  - Every Aphrodisias & Ephesus landmark + tour stop has EN & TR MP3 audio on disk and wired in the pack.
  - Every Aphrodisias character has portrait + intro + reflection MP3s (EN & TR).
  - Both packs have labelled AI period art and tabletop `.glb` + `.usdz` AR hero models with `capabilities.ar: true`.
  - Hierapolis assets and modes remain intact.
- **Unit:** `tests/city-pack.test.cjs` validates per-city audio, art, portrait, and AR model file existence and GLB size bounds across all 3 cities.
- **Integration:** `npm run city:check` validates all packs end-to-end; `npm run build` verifies Vite manifest and bundle cleanly.
- **Negative cases:** Missing asset path causes `city:check` / `city-pack.test.cjs` to fail; missing `ELEVENLABS_API_KEY` causes TTS scripts to exit non-zero before making requests.
- **Manual:** Open Aphrodisias and Ephesus in browser (`npm run dev`), play landmark/tour/character audio, inspect portraits & period art, and open the AR 3D modal for Tetrapylon and Library of Celsus.
- **Proof:** `python3 .ai-sdlc/bin/sdlc.py verify` (`npm run lint`, `npx tsc -b`, `npm test`, `npm run city:check`, `npm run build`).

## Rollback

Revert the `feat/HIER-013-phase-c-parity` merge commit on `main`. Because no `CityPack` contract, Service Worker rule, or database schema changes, a single `git revert` restores prior state cleanly.

## Out of scope

- **Ephesus Walk mode & Ephesus playable characters** (Ephesus currently has `capabilities.walk: false`; adding Ephesus Walk mode + personas would be a separate follow-up item if desired).
- **Additional languages (`DE`, `RU`, `AR`, `ZH`)** — tracked in `HIER-005`.
- **Stitch MCP UI screen redesigns** — can be filed separately if UI redesign is requested.
- **Physical mobile handset FPS profiling** — tracked in `HIER-006`.

## Assumptions

- `rezar-84` has authorised ElevenLabs API usage (`.env.local` `ELEVENLABS_API_KEY`) and `image-generator` usage for Aphrodisias & Ephesus (confirmed in chat 2026-12-03).
- `ELEVENLABS_VOICE_ID` is present in `.env.local` (to be checked before running `tts_elevenlabs.ts`; if unset, fall back to the narrator voice ID used for Hierapolis or ask).

## Deviations recorded during BUILD (Mac mini, 2026-12-03)

Scope of this BUILD pass: Approach items 1, 2, 4 and 5. Item 3 (AI period art and portraits) is built in parallel on the Linux coordinator; nothing under `public/cities/*/art/` or `public/cities/*/characters/` was touched here, and `portrait` / `paintings` are not wired yet.

- **Files added outside the list above:** `scripts/lib/cityCli.ts` (side-effect-free CLI parsing, output paths and job lists shared by the three scripts, so they can be unit-tested without an API key) and `scripts/ar/parts.ts` (geometry kit shared by the two new AR builders).
- **Files changed outside the list above:** `src/cities/registry.ts` (the picker's `capabilities.ar` must match the packs), `scripts/ar/textures.ts` (optional `veinColor` on a recipe; `rowHeightsUniform`/`rowHeightsRandom` exported), `scripts/ar/writers.ts` (optional model name, default unchanged), `src/content/audio.ts` (header comment only, regenerated), `README.md` (script table).
- **No ElevenLabs clips generated here:** `.env.local` does not exist on the Mac mini. `src/cities/{aphrodisias,ephesus}/audio.ts` are empty manifests written by `tts_elevenlabs.ts --manifest`, and both packs read narration through `audioIf`, so clips appear as soon as the scripts are run where the key is. `--manifest` (rewrite the manifest from disk, no key, no requests) is an addition to the planned flags.
- **`--city` defaults to `hierapolis`** when omitted, so the pre-multi-city commands keep their meaning.
- **AR stone recipes map onto the exporter's four fixed material buckets** (`limestone`, `travertine`, `marble`, `paving`); the bucket name is a slot, the stone is set per model (`TETRAPYLON_RECIPES`, `CELSUS_RECIPES`). Both models met the 5 MB target at 1024² (Tetrapylon 2.80 MB, Library of Celsus 3.47 MB), so the 512² fallback in `export_models.ts` was not triggered.
- **Hierapolis theatre re-export fails, and did before this change:** `export_models.ts --city=hierapolis` writes to `public/cities/hierapolis/models/` as planned, but `theatre_ar.ts` no longer runs against the current theatre generator. Filed as `HIER-021` (Parked); the shipped `theatre.glb`/`.usdz` are untouched.
- **Negative case "missing key exits non-zero"** was exercised by hand (`tts_elevenlabs.ts --city=aphrodisias` without a key exits 1 before any request); it is not an automated test because the scripts run under `npx tsx`, which the unit suite does not invoke.

## Review

| Role | Verdict | Notes |
| --- | --- | --- |
| `product-manager` | Pass | Covers all three Phase C tracks (narration, art/portraits, AR hero models) and generalises pipelines for future cities. |
| `architect` | Pass | Reuses existing `CityPack` contract, `cityAsset()`, `ARViewer`, and `scripts/ar/*` without touching `sw.js` or `nginx.conf`; zero hardcoded Hierapolis IDs in shared engine. |
| `performance-engineer` | Pass | AR models lazy-loaded on click; audio fetched on play; JPEG art capped ≤ 280 KB; AR GLBs bounded by mobile budget (`AR_TEX=512` fallback if needed); Explore transfer ≤ 12 MB preserved. |
| `localisation` | Pass | Full EN/TR parity for all 90 narration clips + 24 character clips; `en` fallback preserved. |
| `privacy-legal` | Pass | Offline authoring only; no user data sent to ElevenLabs; AI art explicitly labelled as reconstruction; no secrets committed. |
| `qa` | Pass | Automated disk-existence & size-budget assertions added to `city_check.mjs` and `tests/city-pack.test.cjs`, plus `--dry-run` safety on API scripts. |
