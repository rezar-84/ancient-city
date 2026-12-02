# Adding a City Pack

This platform separates the 3D/map/tour engine (`src/scene/`, `src/ui/`, `src/modes/`, `src/guide/`) from per-city data packs (`src/cities/<id>/` + `public/cities/<id>/`).

## Priority tiers for every city pack

1. **Core priority (required for every city pack):**
   - **Archaeological Map (`plan`):** timeline slider, zones, walls, streets, and printable plan.
   - **3D Free Tour (`explore` + Today):** real SRTM terrain, procedural monuments, viewpoints, landmark cards, and Google Photorealistic 3D Tiles aligned via `geoidOffsetM`.
   - **Guided Tour (`tour`):** scripted camera stops with localised captions (audio optional).
2. **Opt-in additional (decided separately per city):**
   - **Game-like Walkthrough (`walk`):** set `capabilities.walk = true` only when characters, walkable interiors, crowd routes, and walk QA are ready. When `false`, Walk UI and Crowd components stay unmounted cleanly.

## Asset layout (shared vs. per-city)

- **Shared engine assets (stay at root `public/`):** `public/tex/`, `public/models/citizens/`, `public/models/animals/`, `public/models/env-hierapolis.hdr`, `public/brand/`, `public/audio/sfx/`.
- **City-specific assets (live under `public/cities/<id>/`):** `terrain/`, `img/`, `renders/`, `art/`, `characters/`, `audio/`, city-specific `models/`.

## Step-by-step

1. Create `cities/<id>/city.config.json` with `id`, `center`, `bbox`, `geoidOffsetM`, and `terrain` zoom/output settings.
2. Bake terrain & satellite textures:
   ```bash
   npm run city:build -- <id>
   ```
   To draw mapped ruins in Archaeological Plan mode, fetch the site's OpenStreetMap archaeology (Overpass `out body; >; out skel`),
   convert it with `python3 -I research/scripts/osm_to_geojson.py <in.json> research/geo/<id> <s,w,n,e>`, and add `geoDir` and a
   `ruins` block (`out`, `skip`, `labels`, `open`) to the config; `city:build` then writes `src/cities/<id>/ruins.ts`
   (or run `python3 -I scripts/build_ruins.py --config cities/<id>/city.config.json` alone).
3. Author `src/cities/<id>/index.ts` exporting a default `CityPack` (see `src/cities/aphrodisias/index.ts` for a minimal core-tier example, or `src/cities/hierapolis/index.ts` for a full pack with Walk mode and custom `pack.builders`).
4. Register a lazy entry in `src/cities/registry.ts` using dynamic `import('./<id>')` so Vite splits each city into its own chunk.
5. Validate and build:
   ```bash
   npm run city:check
   npx tsc -b && npm test && npm run build
   ```
