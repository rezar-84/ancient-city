---
status: active
owner: architect
last-reviewed: 2026-11-30
---

# Architecture — hierapolis

Links to [`charter.md`](charter.md) for stack versions, commands, budgets, and environments.

## System overview

Hierapolis Reborn is a client-side static Vite/React/Three.js SPA served by nginx on Dokploy (`https://ar.ferially.com`). It renders a real-terrain 3D archaeological reconstruction alongside 2D plan, narrated tour, walk-mode, Today 3D Tiles, AR, and printable publication views with zero backend runtime services.

## Application layers

- **State & routing (`src/store.ts`, `src/App.tsx`, `src/i18n.ts`):** Zustand store (`useApp`) manages `mode` (`intro | explore | plan | tour | walk | choose`), `era` (`ancient | today`), `year` (`-200..1400`), `hour` (solar time), `lang`, selection, tour state, and walk overlays. Hash routes serve `#/guide`, `#/wallmap`, `#/poster`, and `#/place/<id>` (expanding to `#/<city>/...` in `HIER-001`).
- **Content data (`src/content/*` → `src/cities/<id>/*` in `HIER-001`):** Typed TypeScript modules holding landmarks, eras/timeline, Hippodamian street grid, OSM ruins, tour stops, viewpoints, characters, barks, soundscapes, image credits, and audio manifests.
- **3D scene (`src/scene/*`):**
  - `terrainData.ts` + `Terrain.tsx`: loads `height.bin` + `meta.json` (SRTM ~13 m grid, metric local frame `+X` east, `-Z` north) and interpolates exact rendered triangles (`terrainCellHeight`).
  - `City.tsx` + `generators/*`: 12 procedural building generators merged by material (`ADR-0002`), patched once with world-space procedural masonry/roof-tile/weathering GLSL shaders.
  - `CityGrid.tsx` + `CityDetails.tsx`: Hippodamian insulae, peristyle houses, streets, stalls, fountains, statues, and vegetation.
  - `Water.tsx` + `water/pools.ts`: Sacred Pool, travertine rimstone terraces, and thermal steam.
  - `TodayTiles.tsx`: single-session `GoogleTilesRenderer` aligned via `GEOID_N` (`ADR-0003`).
  - `sky.ts`, `Effects.tsx`, `Torches.tsx`, `PostFX.tsx`: solar/lunar sky state, height fog, Ploutonion mist, instanced torch billboards, adaptive N8AO + SMAA post-processing.
- **Walk mode (`src/walk/*`):** Lazy-loaded rigged GLB citizens (`male.glb`, `female.glb`, `motions.glb`), near/far crowd LOD, foot IK, tunic cloth simulation, ray/capsule physics (`WorldProbe` with spatial filtering), courtyard escape solver (`escape.ts`), market sheep & draught carts, and mobile touch controls (`ADR-0004`).
- **Audio (`src/audio/*`):** Spatial ambient beds, time-of-day nature beds, ElevenLabs EN/TR narration, character reflections, and ancient-language barks (Greek/Koine/Latin/Byzantine Greek).
- **AR & Print (`src/ar/ARViewer.tsx`, `src/guide/*`):** Lazy-loaded `@google/model-viewer` (GLB/USDZ) and responsive print-to-PDF views (`PrintGuide`, `WallMap`, `WallMapBack`, `Posters`) sharing `PlanSVG` and `MapLayers`.
- **Offline data pipelines (`scripts/*`, `research/scripts/*`):** Python scripts for DEM/imagery baking (`bake_terrain.py`), OSM ruin extraction (`build_ruins.py`), and image manifests (`build_images.py`); TypeScript scripts for ElevenLabs audio and AR model export (`scripts/ar/`).
- **Caching & delivery (`vite.config.ts`, `public/sw.js`, `nginx.conf`, `Dockerfile`):** Build-time `mediaManifest()` injects SHA-1 hashes of `public/` media into `dist/sw.js`; nginx serves immutable `/assets/`, 7-day media cache, `no-cache` `sw.js`, and strict CSP.

## Architecture Decision Records

| ADR | Status | Decision |
| --- | --- | --- |
| [`ADR-0001`](adr/0001-city-pack-architecture.md) | Proposed (`HIER-001`) | Single deployment with lazy-loaded `CityPack` modules, shared vs. per-city asset split, declarative landmark flags, per-city L10n |
| [`ADR-0002`](adr/0002-procedural-monument-generators.md) | Accepted (retroactive) | Procedural TypeScript monument generators merged by material with world-space procedural shaders |
| [`ADR-0003`](adr/0003-google-3d-tiles-single-session-and-sw-boundary.md) | Accepted (retroactive) | Single `GoogleTilesRenderer` session per visit and same-origin-only Service Worker media cache |
| [`ADR-0004`](adr/0004-walk-mode-rigged-citizens-and-ray-physics.md) | Accepted (retroactive) | Lazy-loaded rigged GLB citizens with near/far LOD and ray/capsule terrain-triangle walk physics |
