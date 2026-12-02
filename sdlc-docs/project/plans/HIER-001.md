---
status: draft
owner: architect
last-reviewed: 2026-11-30
---

# Plan — HIER-001 Multi-city platform (engine + city packs, Aphrodisias Pack #2)

**Tier:** 1 **Effort:** Normal **Depends on:** none

## Problem

The application is hardcoded as a single-city Hierapolis build: city content is imported directly from `src/content/*` as module-level constants, media and terrain load from root paths (`/terrain/`, `/img/`, `/audio/`), 3D scene and walk modules hardcode Hierapolis landmark IDs (`apollo`, `ploutonion`, `antique-pool`, `frontinus-gate`) and coordinates (`37.9282, 29.1258`, `GEOID_N = 36`), and data pipelines hardcode the Hierapolis bounding box. Adding a second ancient city today requires forking the repository.

## Outcome

A new ancient city can be added by authoring a typed `CityPack` under `src/cities/<id>/` and running `npm run city:build -- <id>` with zero engine edits for standard monument types. Every city pack prioritises the three core modes — **Archaeological Map (`plan` + timeline)**, **3D Free Tour (`explore` + Today 3D Tiles)**, and **Guided Tour (`tour`)** — while **Game-like Walkthrough (`walk` mode, characters, crowd, voices)** is an opt-in capability decided separately per city. Hierapolis (`hierapolis`) renders and walks identically as Pack #1, Aphrodisias (`aphrodisias`) loads lazily from the runtime city picker as Pack #2 (core modes + print guide, `walk` disabled), and `npm run city:check` + `node --test tests/*.test.cjs` + `npm run build` pass.

## Approach

Adopts and hardens the upstream draft [`docs/plans/multi-city-platform.md`](../../../docs/plans/multi-city-platform.md) with codebase-verified fixes across 6 sequential phases:

1. **Phase 0 — Pack contract & centralisation (no behaviour change):**
   - Define `CityPack` in `src/cities/types.ts` with required core fields for the 3 priority modes (`id`, `name`, `subtitle`, `tagline`, `center`, `bbox`, `geoidOffsetM`, `defaultCamera`, `eras`, `landmarks`, `plan`, `ruins`, `tour`, `viewpoints`, `credits`, `assetBase`, `languages`, `capabilities: { walk: boolean; ar?: boolean; print?: boolean }`) and **optional** sections (`grid?`, `characters?`, `barks?`, `water?`, `effects?`, `builders?`, `print?` for glossary/numbers/heroLandmarks/historicMaps).
   - Add `cityId` and `switchCity(id)` to `src/store.ts`, plus `getCity()` / `useCity()` accessors and a `pickL10n(record, lang)` helper with `'en'` fallback.
   - Centralise duplicated constants (`WallMap` `IMAGERY`, `MapLayers` `IMG_BOX`, `PLAN_VIEW.imgBox`, `mapData` `M_LAT`, centre coords in `Experience.tsx` & `NavControls.tsx`, `GEOID_N` in `TodayTiles.tsx`, `water/pools.ts` coords) into the pack.
   - Add `"test": "node --test tests/*.test.cjs"` to `package.json`.

2. **Phase 1 — Hierapolis as Pack #1 + remove hardcoded IDs:**
   - Move city-specific TS modules into `src/cities/hierapolis/` exporting one `CityPack` (with `capabilities: { walk: true, ar: true, print: true }`); keep thin re-exports in `src/content/*` during migration, then remove once callers use `useCity()`/`getCity()`.
   - **Shared vs. per-city asset split:** keep engine-shared assets at root `public/` (`public/tex/`, `public/models/citizens/`, `public/models/animals/`, `public/brand/`, generic `public/audio/sfx/`). Move only city-specific assets (`terrain`, `img`, `renders`, `art`, `characters`, city `models`, narrated/voice/bark `audio`) to `public/cities/hierapolis/`. Resolve all city asset URLs through `pack.assetBase`.
   - Update `vite.config.ts` (`mediaManifest()` to include `cities`, `saveRenders()` to accept `city` validated with `/^[a-z0-9-]+$/`), `nginx.conf` (add `cities` to media cache regex), `public/sw.js` (per-city/shared manifest awareness without touching cross-origin Google 3D Tiles), `src/ar/ARViewer.tsx` (shared/pack HDR path), and `tests/*.test.cjs` paths.
   - Replace hardcoded Hierapolis landmark IDs with declarative `Landmark` metadata (`passable?: boolean`, `interiorGlow?: { heightOffset?: number }`, `groundOffset?: number`, `eraPhases?: ...`) and optional pack hooks (`pack.effects`, `pack.water`, `pack.details`) across `City.tsx`, `CityDetails.tsx`, `Effects.tsx`, `Torches.tsx`, `footprints.ts`, `Water.tsx`, `CityGrid.tsx`, `Crowd.tsx`, `Viewpoints.tsx`.
   - Update `src/scene/terrainData.ts` to `loadTerrain(cityId, assetBase)` with a keyed `Map<string, Terrain>` cache.

3. **Phase 2 — Routing, lazy city picker, teardown & i18n:**
   - Hash routes `#/<city>/...` while preserving `#/guide`, `#/wallmap`, `#/poster`, `#/place/<id>` as `hierapolis` aliases.
   - City registry (`src/cities/registry.ts`) with lightweight metadata + dynamic `import()` loaders so only the active city pack is downloaded.
   - Runtime city picker on `Intro.tsx` and switcher in `TopBar.tsx`; update `document.title` and `<meta name="description">` dynamically (keep `index.html` platform-neutral).
   - **City-switch teardown:** `switchCity(id)` resets `selected`, `hovered`, `tourIndex`, `tourPlaying`, `year`, `character`, `walkSession`, clears module-level caches (`HOUSE_RECTS`, `STREET_SEGS`, `MONUMENT_FOOTPRINTS`, `TORCH_SPOTS`, `regionCache`, `PlaceAudio` pos ref), and keys `<Experience key={cityId} />` so R3F disposes GPU resources cleanly.
   - **Opt-in Walk capability gate:** when `pack.capabilities.walk` is `false` (or `pack.characters` is absent), hide Walk mode entry points (`Intro.tsx`, `TopBar.tsx`), skip mounting `Crowd`, `MarketSheep`, `WalkControls`, `WalkHUD`, `WalkBarks`, `FastTravel`, and `CharacterSelect`, and guard `setMode('walk' | 'choose')` cleanly so core-only cities never load walk models or crash on `CHARACTERS[2]`.
   - Widen `Lang` from `'en' | 'tr'` to `string` (`pack.languages` with `'en'` fallback; `L` shortcut cycles `pack.languages`).

4. **Phase 3 — Parameterised data pipelines:**
   - Add `cities/<id>/city.config.json` (bbox, centre, geoid offset, DEM/imagery zoom, OSM query overrides, language name maps, research manifest path).
   - Parameterise `scripts/bake_terrain.py`, `scripts/build_ruins.py`, `scripts/build_images.py`, and `research/scripts/` to read `city.config.json` instead of hardcoded Hierapolis bounds/maps.
   - Add `npm run city:build -- <id>` orchestrating terrain, ruins, images, and pack scaffolding.

5. **Phase 4 — Generic vs. pack-registered builders:**
   - Keep generic builders (`theatre`, `temple`, `baths`, `agora`, `church`, `wall`, `colonnadedStreet`, `necropolis`, `nymphaeum`, `latrine`, `house`) in `src/scene/generators/`.
   - Move Hierapolis-specific builders (`frontinusGate`, `byzantineGate`, `martyrium`, Hierapolis water/travertine) into `src/cities/hierapolis/builders.ts` registered via `pack.builders`.
   - Add a generic fallback block-massing builder (`massing`) so any unmodelled landmark renders proportionally on terrain.

6. **Phase 5 — Pack #2 proof: Aphrodisias (`aphrodisias`):**
   - Run `city:build -- aphrodisias` (bbox around `37.709° N, 28.724° E`, verified EGM96 geoid offset).
   - Author core-tier pack (`capabilities: { walk: false, ar: false, print: true }`): terrain, archaeological map/plan + timeline, 5–8 landmarks (Sebasteion, Tetrapylon, Stadium, Theatre, Temple of Aphrodite, South Agora, Bouleuterion), 3D free tour (`explore` + Today 3D Tiles), guided tour (`tour`, EN/TR subtitles, optional audio), and print guide. No game-like walkthrough (`HIER-002` tracks walk mode separately).
   - Exercise Archaeological Map (`plan`), 3D Free Tour (`explore` + Today 3D Tiles), Guided Tour (`tour`), and Print Guide; fix any leaked Hierapolis assumptions.

7. **Phase 6 — Platform polish & validator:**
   - Add `npm run city:check` validating schema, missing local assets, missing `'en'` fallbacks, dangling landmark IDs in tours/characters/viewpoints, capability consistency (`walk: true` requires valid walk config/characters), and valid coordinates within bbox.
   - Per-city offline cache partitioning in `public/sw.js` and `vite.config.ts`.
   - Move hardcoded print/poster/wallmap copy (`printContent.ts`, `Posters.tsx`, `WallMap.tsx`) to `pack.print` with clean fallbacks.
   - Author `docs/cities.md` ("how to add a city").

See ADR: [`sdlc-docs/project/adr/0001-city-pack-architecture.md`](../adr/0001-city-pack-architecture.md).

## Spec changes

none — no living specs exist in `sdlc-docs/project/specs/` yet; `HIER-001` establishes the initial `CityPack` contract and will seed `sdlc-docs/project/specs/city-pack.md` during Phase 0/1.

## Files that change

- `package.json`
- `index.html`
- `vite.config.ts`
- `nginx.conf`
- `public/sw.js`
- `public/cities/hierapolis/**` (new)
- `public/cities/aphrodisias/**` (new)
- `src/store.ts`
- `src/App.tsx`
- `src/i18n.ts`
- `src/cities/types.ts` (new)
- `src/cities/registry.ts` (new)
- `src/cities/hierapolis/**` (new)
- `src/cities/aphrodisias/**` (new)
- `src/content/**`
- `src/scene/terrainData.ts`
- `src/scene/Terrain.tsx`
- `src/scene/TodayTiles.tsx`
- `src/scene/Experience.tsx`
- `src/scene/City.tsx`
- `src/scene/CityDetails.tsx`
- `src/scene/CityGrid.tsx`
- `src/scene/Effects.tsx`
- `src/scene/Torches.tsx`
- `src/scene/Water.tsx`
- `src/scene/water/pools.ts`
- `src/scene/footprints.ts`
- `src/scene/generators/index.ts`
- `src/scene/generators/massing.ts` (new)
- `src/walk/CharacterSelect.tsx`
- `src/walk/Crowd.tsx`
- `src/walk/FastTravel.tsx`
- `src/walk/MarketSheep.tsx`
- `src/walk/WalkBarks.tsx`
- `src/walk/WalkControls.tsx`
- `src/walk/WalkHUD.tsx`
- `src/walk/spots.ts`
- `src/audio/PlaceAudio.tsx`
- `src/audio/characterVoice.ts`
- `src/ar/ARViewer.tsx`
- `src/modes/Tour.tsx`
- `src/ui/Intro.tsx`
- `src/ui/Loader.tsx`
- `src/ui/TopBar.tsx`
- `src/ui/NavControls.tsx`
- `src/ui/Viewpoints.tsx`
- `src/ui/LandmarkPanel.tsx`
- `src/ui/PlanOverlay.tsx`
- `src/guide/mapData.ts`
- `src/guide/MapLayers.tsx`
- `src/guide/PrintGuide.tsx`
- `src/guide/printContent.ts`
- `src/guide/Posters.tsx`
- `src/guide/WallMap.tsx`
- `src/guide/WallMapBack.tsx`
- `scripts/bake_terrain.py`
- `scripts/build_ruins.py`
- `scripts/build_images.py`
- `scripts/city_build.mjs` (new)
- `scripts/city_check.mjs` (new)
- `cities/hierapolis/city.config.json` (new)
- `cities/aphrodisias/city.config.json` (new)
- `tests/*.test.cjs`
- `docs/cities.md` (new)

## Order of work

1. **Pre-flight:** Resolve or isolate existing uncommitted changes on `plan/multi-city` (`WalkControls.tsx`, `escape.ts`, `walk-escape.test.cjs`, `docs/tech/`) so `HIER-001` lands cleanly.
2. **Phase 0:** Add `CityPack` types, `cityId`/`useCity`/`pickL10n`, centralise constants (`GEOID_N`, centres, boxes), add `npm test`. Verify `npx tsc -b && npm test && npm run build`.
3. **Phase 1 (Riskiest step):** Move Hierapolis data + city-only assets to `src/cities/hierapolis/` and `public/cities/hierapolis/`; update `vite.config.ts`, `nginx.conf`, `sw.js`, `tests/`; eliminate all hardcoded landmark IDs and non-null assertions in scene/walk/guide. Verify zero visual/functional regressions on Hierapolis.
4. **Phase 2:** Add `#/<city>/...` routing + legacy aliases, lazy city registry, Intro/TopBar picker, `switchCity` full state/cache teardown, generic walker fallback, and `Lang` widening. Verify city switching and empty-characters walk mode.
5. **Phase 3:** Parameterise Python/TS data pipelines via `cities/<id>/city.config.json` and add `npm run city:build -- <id>`. Verify re-running on `hierapolis` matches existing outputs.
6. **Phase 4:** Move Hierapolis-only builders into `src/cities/hierapolis/builders.ts` via `pack.builders` and add fallback `massing` builder. Verify `tests/landmarks-audit.test.cjs`.
7. **Phase 5:** Build and wire `aphrodisias` Pack #2 (5–8 landmarks, terrain, tour, print guide, no characters). Fix any leaked assumptions.
8. **Phase 6:** Add `npm run city:check`, per-city SW caching, print/poster pack migration, and `docs/cities.md`.

## Alternatives rejected

| Option | Why not |
| --- | --- |
| Fork the repo per city | Duplicates 13k LOC of 3D engine, shaders, walk physics, and bug fixes across every site; unmaintainable. |
| One subdomain / separate build per city | Multiplies Dokploy containers, nginx configs, and deploy pipelines; prevents in-app discovery between sites. |
| Move *all* `public/` assets into `public/cities/<id>/` | Duplicates ~20+ MB of shared PBR textures (`public/tex/`), rigged citizens (`public/models/citizens/`), animals, and generic SFX across every city. |
| Require Walk mode for every new city pack | Game-like walkthrough (walkable interiors, crowd routes, characters, barks, physics QA) multiplies per-city authoring cost; gating it behind `capabilities.walk` lets new cities ship Archaeological Map, 3D Free Tour, and Guided Tour fast while deciding Walk separately per city. |
| Statically import all city packs into main bundle | Grows initial JS bundle linearly with every added city; dynamic `import()` keeps initial load flat. |

## Affected surfaces

- **Code:** Store, router, i18n, 3D scene/generators/water/effects, walk mode/crowd, audio, print/poster/wallmap views, Vite build plugins, Python/TS data scripts.
- **Data:** `public/cities/<id>/*` layout, `cities/<id>/city.config.json`, `CityPack` TypeScript contract.
- **Contracts:** `CityPack` interface, legacy hash URL aliases (`#/guide`, `#/wallmap`, `#/poster`, `#/place/<id>`), `public/sw.js` media manifest format, `nginx.conf` media cache regex.
- **Docs to update:** `README.md`, `docs/plans/multi-city-platform.md`, `docs/cities.md` (new), `sdlc-docs/project/charter.md` (update `checks.contract` once `city:check` exists).

## Failure modes

- **Missing optional pack section (`grid`, `characters`, `water`, `effects`, `print`) or `capabilities.walk === false`:** Engine guards every optional section cleanly (no `!` non-null assertions); when `capabilities.walk` is `false`, Walk UI is hidden, Walk components are not mounted, and programmatic `setMode('walk' | 'choose')` falls back to `'explore'`.
- **Unknown city ID in URL hash (`#/unknown/...`):** Fall back cleanly to default city (`hierapolis`) or city picker with no unhandled rejection.
- **City switch mid-audio / mid-walk / mid-tour:** `switchCity()` stops active narration/ambient/barks, exits walk/tour cleanly, clears module caches, and remounts `<Experience key={cityId} />`.
- **Missing or failed dynamic pack import / terrain fetch:** Surface error state in `Loader.tsx` with option to return to city picker rather than hanging indefinitely.
- **Cross-origin Google 3D Tiles caching:** `public/sw.js` must continue ignoring cross-origin requests (`url.origin !== self.location.origin`).
- **Stale SW manifest after moving assets:** `vite.config.ts` `mediaManifest()` scans `public/cities/` and `public/sw.js` `activate` purges old cache keys.

## Test strategy

- **Acceptance criteria mapping:**
  - Hierapolis parity → existing 65 tests in `tests/*.test.cjs` + visual comparison in Explore, Plan, Tour, Walk, Print.
  - Aphrodisias Pack #2 loads lazily with core modes (Archaeological Map, 3D Free Tour + Today, Guided Tour, Print Guide) and Walk mode cleanly hidden → new pack & city-switch tests + `city:check`.
- **Unit:** `pickL10n` fallback, hash route parser (including legacy aliases), `switchCity` state/cache reset, `capabilities.walk === false` mode guard, `massing` fallback builder geometry bounds.
- **Integration:** `tests/landmarks-audit.test.cjs` and `tests/terrain-grounding.test.cjs` parameterised over registered packs; `npm run city:check` validating both `hierapolis` and `aphrodisias`.
- **Negative cases (Tier 1 required):**
  - Unknown city ID in hash route does not throw.
  - Pack with `capabilities.walk: false`, `characters: []`, `grid: undefined`, `water: undefined`, `effects: undefined` renders core modes cleanly and refuses/redirects `setMode('walk' | 'choose')` without throwing.
  - `city:check` exits non-zero on missing asset file, missing `'en'` translation, out-of-bbox landmark, or dangling tour landmark ID.
- **Manual:** Visual inspection of Hierapolis (Explore, Plan, Tour, Walk, Today, `#/guide`, `#/wallmap`, `#/poster`) before/after Phase 1; visual inspection of Aphrodisias in Phase 5; `window.__benchmark()` walk-mode check.
- **Proof:** `npm run lint`, `npx tsc -b`, `npm test`, `npm run build`, and `npm run city:check` executed via `python3 .ai-sdlc/bin/sdlc.py verify` at each phase gate.

## Rollback

Because Phases 0–6 land on feature branches (`feat/HIER-001-...`) and `main` deploys as an immutable Docker image on Dokploy, rollback at any stage is a single `git revert` (or redeploying the previous image/commit in Dokploy). Legacy hash URLs (`#/guide`, `#/wallmap`, `#/poster`, `#/place/<id>`) remain valid throughout, and `public/sw.js` revalidates on `no-cache` and purges obsolete cache keys on `activate`.

## Out of scope

- Game-like walkthrough (Walk mode, characters, crowd, barks, ElevenLabs narration/voices, AI illustrations) for Aphrodisias — opt-in per city, decided separately and tracked in `HIER-002`.
- Non-Hippodamian / terraced acropolis procedural urban fill (e.g., Pergamon) — deferred until a non-grid city is chosen.
- Backend API / CMS / database for dynamic city authoring (stays static build-time packs).
- Subdomain-per-city deployment.

## Assumptions

Logged in [`sdlc-docs/project/assumptions-and-risks.md`](../assumptions-and-risks.md): A1 (Aphrodisias data-only Pack #2 + generic walker), A2 (single deployment + picker + legacy hash aliases), A3 (per-city local language + EN fallback), A4 (shared vs. city-specific asset split), A5 (per-city `geoidOffsetM`).

## Review

| Role | Verdict | Notes |
| --- | --- | --- |
| product-manager | Pass with conditions | `sdlc-docs/project/reviews/HIER-001-design.md` (needs named human in `people.json` + Tier 1 approval) |
| architect | Pass | `sdlc-docs/project/reviews/HIER-001-design.md` (S3 findings #2, #3 fixed in plan) |
| security | Pass | `sdlc-docs/project/reviews/HIER-001-design.md` (S3 finding #4 fixed in plan) |
| qa | Pass | `sdlc-docs/project/reviews/HIER-001-design.md` |
| devops-sre | Pass | `sdlc-docs/project/reviews/HIER-001-design.md` (S4 Docker size note) |
| localisation | Pass | `sdlc-docs/project/reviews/HIER-001-design.md` (S3 `formatYear` fallback test noted) |
| performance-engineer | Pass | `sdlc-docs/project/reviews/HIER-001-design.md` |
