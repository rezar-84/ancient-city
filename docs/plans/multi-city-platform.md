# Plan: turn Hierapolis into a multi-city platform

## Context
The app is a single-city build. City data is TypeScript modules in `src/content/` imported as module-level constants (`LANDMARKS`, `PLAN`, `TIMELINE`, `GRID`, `RUINS`). Terrain, imagery and audio load from fixed absolute paths (`/terrain/…`, `/img/…`). The store has no city field. Geography constants are duplicated in several places. The data pipelines hardcode the Hierapolis bounding box. A second city today means forking the repo.

Goal: add a city by adding a data pack and running a pipeline, with no engine code changes for common building types. Hierapolis becomes pack #1 and must keep working throughout.

## Approach: engine + city packs

### Phase 0: Prep, no behaviour change
- Add `CityPack` type: `id`, `name` (L10n), `center`, `bbox`, `projection` meta, `eras`, `landmarks`, `plan`, `grid`, `ruins`, `tour`, `characters`, `viewpoints`, `credits`, `assetBase`, `languages`.
- Add a typed `getCity()` / `useCity()` accessor and a `cityId` field in `src/store.ts`.
- Centralise the duplicated constants (WallMap `IMAGERY`, MapLayers `IMG_BOX`, `PLAN_VIEW.imgBox`, `mapData` `M_LAT`, centre `(37.9282, 29.1258)` in `Experience.tsx` and `NavControls.tsx`, `water/pools.ts` coordinates) into the pack.
- Add an `npm test` script (`node --test tests/*.test.cjs`); there is none today.

### Phase 1: Move Hierapolis into `cities/hierapolis/`
- Move the `src/content/*` city data into a pack module that exports one `CityPack`; `src/content/*` becomes thin re-exports until all imports are migrated.
- Move public assets under `public/cities/hierapolis/{img,terrain,audio,models,…}`; resolve every path through `pack.assetBase`.
- `terrainData.ts`: `getTerrain(cityId)` keyed cache, paths from the pack.
- Service worker cache name and `index.html` title/description come from the pack.
- Gate: all existing tests pass and the app looks identical.

### Phase 2: Routing and shell
- Hash route `#/<city>/…` (keep the existing `#/guide`, `#/wallmap`, `#/poster`, `#/place/<id>` as Hierapolis aliases so old links work).
- City picker on the intro screen (globe or list); lazy-load each pack and its assets by dynamic import.
- Replace Hierapolis-only UI strings (`title`, `subtitle`, `tagline`, `planNote`) with pack-supplied text; `Lang` widens from `en | tr` to a per-pack language list with English fallback.

### Phase 3: Pipelines parameterised by city
- One `cities/<id>/city.config.json` (bbox, DEM/imagery zoom, language name maps, research manifest path).
- Parameterise `scripts/bake_terrain.py`, `research/scripts/overpass_query.txt` + `osm_to_geojson.py`, `build_ruins.py`, `build_images.py` to read it; remove the hardcoded `PHOTO` and Turkish name maps into the config.
- Single command: `npm run city:build -- <id>` (terrain, ruins, images, plan scaffolding).

### Phase 4: Generators
- Keep the generic `BUILDERS` (theatre, temple, baths, agora, church, wall, colonnadedStreet, necropolis, nymphaeum, latrine, house) driven by `builderOpts`.
- Move `frontinusGate`, `byzantineGate`, `martyrium` and the Hierapolis pools/travertine into the Hierapolis pack as pack-registered builders (`pack.builders`), so other cities can register their own.
- Add a generic fallback block-massing builder so an unmodelled landmark still appears.

### Phase 5: Second city proof
- Pick a second site (candidate: Ephesus, Pergamon or Aphrodisias, all with rich OSM and published plans) and ship a minimal pack: terrain, 5 to 8 landmarks, one era set, tour, no characters.
- This validates the pack contract; fix whatever leaks.

### Phase 6: Platform polish
- Pack validator (`npm run city:check`): schema, missing assets, missing translations, landmark ids referenced by characters and tours.
- Per-city offline cache, per-city print guide / wall map (they read pack data already via shared modules).
- Docs: `docs/cities.md` ("how to add a city"), add to `docs/tech/`.

## Critical files
`src/store.ts`, `src/App.tsx` (hash route), `src/i18n.ts`, `src/content/*`, `src/scene/terrainData.ts`, `src/scene/generators/index.ts`, `src/scene/Experience.tsx`, `src/ui/NavControls.tsx`, `src/guide/{WallMap,MapLayers,mapData}.tsx`, `src/scene/water/pools.ts`, `public/sw.js`, `index.html`, `scripts/*.py`, `research/scripts/*`, `Dockerfile`.

## Verification
- After each phase: `npx tsc --noEmit`, `npm test`, `npm run build`.
- Phase 1 gate: Hierapolis renders and walks identically; compare screenshots in explore, plan, tour and walk modes.
- Phase 5: second city loads from the picker, terrain grounded, landmarks clickable, print guide builds.
- `city:check` passes for both packs.

## Open decisions for you
1. Which city is second?
2. One deployment with a picker (recommended), or one subdomain per city?
3. Which languages beyond EN/TR (per city: local language + English)?
4. Is the Hierapolis-only content (characters, voices, audio) expected for other cities, or are they data-only at first?
