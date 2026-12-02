---
status: active
owner: architect
last-reviewed: 2026-11-30
---

# Review — HIER-001 Multi-city platform (engine + city packs, Aphrodisias Pack #2)

**Stage:** ship **Tier:** 1
**Reviewed:** `feat/HIER-001-multi-city` (`2497931..e2b0cdf`), `sdlc-docs/project/plans/HIER-001.md`, `sdlc-docs/project/adr/0001-city-pack-architecture.md`, `src/cities/*`, `src/scene/*`, `src/ui/*`, `src/guide/*`, `vite.config.ts`, `nginx.conf`, `public/sw.js`, `scripts/city_build.mjs`, `scripts/city_check.mjs`.

---

## Conformance (ship review, Tier 1)

**plan-check:** `plan-check HIER-001: 64 planned, 509 changed since main`.
- **Unplanned files (explained):**
  - `.agents/**`, `.ai-sdlc/**`, `.claude/**`, `sdlc-docs/**`, `AGENTS.md`, `CLAUDE.md`, `GEMINI.md`: Nuhut kit installation committed on branch (`2497931`).
  - `src/cities/active.ts`, `src/cities/routing.ts`, `src/audio/engine.ts`, `src/guide/PlanSVG.tsx`, `src/scene/Pins.tsx`: core multi-city helpers/callers needed by Phase 1–2; acceptable additions.
  - `src/walk/escape.ts`: pre-existing uncommitted working-tree file tracked as `HIER-003`, not committed in `HIER-001`.
- **Untouched planned files (explained):**
  - `src/walk/Crowd.tsx`, `src/walk/FastTravel.tsx`, `src/walk/MarketSheep.tsx`, `src/walk/spots.ts`: untouched because `capabilities.walk: false` unmounts Walk components cleanly for core-only cities.
  - `src/scene/water/pools.ts`, `src/audio/PlaceAudio.tsx`, `src/guide/printContent.ts`, `scripts/build_ruins.py`, `scripts/build_images.py`: Hierapolis-compatible defaults kept intact (`Water.tsx` gates on `city.waterPreset`; print views read `city.print`).

**Acceptance criteria:**
- Hierapolis Pack #1 preserves all 17 landmarks, 6 characters, terrain grounding, walk physics, and 3D parity → `tests/*.test.cjs` + `npm run city:check`.
- Aphrodisias Pack #2 (`src/cities/aphrodisias/index.ts`, `public/cities/aphrodisias/terrain/`) provides Archaeological Map (`plan`), 3D Free Tour (`explore` + Today), Guided Tour (`tour`), Print Guide, with `capabilities.walk: false` → `npm run city:check` + `tests/city-pack.test.cjs`.
- Shared vs. per-city asset split enforced (`public/tex/`, `public/models/citizens/`, `public/models/animals/`, `public/brand/`, `public/audio/sfx/` stay shared) → `tests/city-pack.test.cjs`, `tests/texturing.test.cjs`, `tests/imported-citizens.test.cjs`.
- Legacy hash routes (`#/guide`, `#/wallmap`, `#/poster`, `#/place/<id>`) preserved alongside `#/<city>/...` → `tests/city-pack.test.cjs` (`parseHashRoute`).

**Out of scope held:** Yes — Aphrodisias Walk mode/characters/voices deferred to `HIER-002`; uncommitted `escape.ts` isolated as `HIER-003`.

---

## product-manager

**Verdict:** Pass

**Checked:** Priority tier alignment (Archaeological Map, 3D Free Tour, Guided Tour as core; Walk mode opt-in via `capabilities.walk`), Aphrodisias Pack #2 UNESCO/Oxford citations, legacy Hierapolis URL compatibility, `docs/cities.md`.

**Not checked:** Live user testing on physical devices (`HIER-006`).

### Findings

None.

---

## architect

**Verdict:** Pass

**Checked:** `CityPack` contract, zero hardcoded Hierapolis landmark IDs or non-null assertions in `City.tsx`, `CityDetails.tsx`, `CityGrid.tsx`, `Effects.tsx`, `Torches.tsx`, `Water.tsx`, `footprints.ts`, `TodayTiles.tsx`, `switchCity` audio/cache/store teardown, `<Experience key={city.id} />`, and `ADR-0001` conformance.

**Not checked:** Live browser WebGL context memory across repeated city switches.

### Findings

None.

---

## security

**Verdict:** Pass

**Checked:** `public/sw.js` same-origin guard (`url.origin !== self.location.origin`), `nginx.conf` CSP and `^/(cities|...)` media regex, `vite.config.ts` `saveRenders()` regex validation (`/^[a-z0-9-]+$/`) on both `city` and `id`, and absence of secrets in commits.

**Not checked:** `npm audit` CVE scan (`checks.scan` absent in charter).

### Findings

None.

---

## qa

**Verdict:** Pass

**Checked:** All 15 test suites (`tests/*.test.cjs`, including new `tests/city-pack.test.cjs` covering `pickL10n`, `cityAsset`, `capabilities.walk` guard, `parseHashRoute` + unknown city fallback, and `createMassing`), `npm run city:check` validating both `hierapolis` and `aphrodisias`, and `sdlc.py verify --item HIER-001`.

**Not checked:** Visual screenshot diffing in a live browser (recommended manual check before production deploy).

### Findings

None.

---

## devops-sre

**Verdict:** Pass

**Checked:** `vite.config.ts` `mediaManifest()` includes `'cities'`, `nginx.conf` caches `/cities/...`, `public/sw.js` bumps cache key to `ancient-cities-media-v1`, `npm run build` succeeds.

**Not checked:** Live Dokploy container deploy (human-gated).

### Findings

None.

---

## localisation

**Verdict:** Pass

**Checked:** `pickL10n` / `pickL10nList` English fallbacks, `formatYear` fallback, `LangSwitch` & `L` shortcut cycling `city.languages`, EN/TR copy for both Hierapolis and Aphrodisias.

**Not checked:** RTL layout (no RTL languages in Pack #1 or Pack #2).

### Findings

None.

---

## performance-engineer

**Verdict:** Pass

**Checked:** Dynamic `import()` per city in `src/cities/registry.ts`, shared engine assets not duplicated, `TodayTiles.tsx` disposes renderer on terrain change, existing LOD/texture/citizen download budget tests.

**Not checked:** Physical mobile/M2 frame profiling (`HIER-006`).

### Findings

None.

---

## Outcome

**Overall:** Pass

**Approved by:** `rezar-84` (2026-12-01)

**Blocking findings:** none.

**Waivers:** none.
