---
status: draft
owner: product-manager
last-reviewed: 2026-12-01
---

# Plan — HIER-008 Ephesus (City Pack #3)

**Tier:** 2 **Effort:** Normal **Depends on:** HIER-001

## Problem

The multi-city platform currently ships with two cities: Hierapolis (Pack #1) and Aphrodisias (Pack #2). Adding Ephesus as City Pack #3 proves the `city:build` + `city:check` pipeline scales rapidly to a third UNESCO World Heritage site in western Anatolia.

## Outcome

Ephesus (`ephesus`) is registered in `CITY_LIST`, backed by real baked SRTM DEM + Esri World Imagery in `public/cities/ephesus/terrain/`, and delivers all core priority modes (Archaeological Map + timeline, 3D Free Tour + Today 3D Tiles, Guided Tour, and Print Guide) in EN/TR with `capabilities.walk: false` (opt-in later).

## Approach

- Add `cities/ephesus/city.config.json` covering the ancient urban valley between Mount Pion (Panayırdağ) and Mount Koressos (Bülbüldağ) (`bbox: 37.9310..37.9510, 27.3280..27.3560`).
- Bake real SRTM elevation + Esri World Imagery via `npm run city:build -- ephesus`.
- Author `src/cities/ephesus/index.ts` with 8 UNESCO (1018) / ÖAI-sourced monuments (Great Theatre, Library of Celsus, Curetes Street, Terrace Houses, Temple of Hadrian, Commercial Agora, Harbour Street / Arcadiane, Odeon / Bouleuterion), eras, timeline, schematic archaeological plan, 5-stop guided tour, viewpoints, and print metadata.
- Register `ephesus` in `src/cities/registry.ts` and add unit tests in `tests/city-pack.test.cjs`.

## Spec changes

none — adds a third `CityPack` conforming to the existing `CityPack` contract (`ADR-0001`).

## Files that change

- `cities/ephesus/city.config.json` (new)
- `public/cities/ephesus/terrain/*` (new, baked)
- `src/cities/ephesus/index.ts` (new)
- `src/cities/registry.ts`
- `tests/city-pack.test.cjs`
- `sdlc-docs/project/plans/HIER-008.md` (new)

## Order of work

1. Create `cities/ephesus/city.config.json` and run `npm run city:build -- ephesus`.
2. Author `src/cities/ephesus/index.ts` and register in `src/cities/registry.ts`.
3. Add unit tests in `tests/city-pack.test.cjs`, commit with `Work-Item: HIER-008`, run `sdlc.py verify --parallel --item HIER-008`, and close with `finish HIER-008`.

## Alternatives rejected

| Option | Why not |
| --- | --- |
| Include full Walk mode & custom characters in Pack #3 | Per product priority decision, core modes (Archaeological Map, 3D Free Tour, Guided Tour, Print) ship first; Walk mode is decided separately per city. |

## Affected surfaces

- **Code:** `src/cities/ephesus/index.ts`, `src/cities/registry.ts`
- **Data:** `cities/ephesus/city.config.json`, `public/cities/ephesus/terrain/*`
- **Contracts:** `CityPack` (unchanged)
- **Docs to update:** `sdlc-docs/project/backlog.md`, `sdlc-docs/project/worklog.md`

## Failure modes

- Monument coordinates outside `bbox`: caught by `npm run city:check` and unit test.
- Missing `en` fallback strings: caught by `npm run city:check`.

## Test strategy

- **Unit:** `tests/city-pack.test.cjs` verifies `ephesusPack` landmarks inside `bbox`, `capabilities.walk === false`, and `en` fallbacks.
- **Contract:** `npm run city:check` validates `ephesus`, `aphrodisias`, and `hierapolis`.
- **Proof:** `python3 .ai-sdlc/bin/sdlc.py verify --parallel --item HIER-008`.

## Rollback

Remove `ephesus` from `CITY_LIST` or revert commit.

## Out of scope

- Game-like Walkthrough (`walk` mode), bespoke monument 3D models, ElevenLabs voiceovers, and non-EN/TR languages.

## Assumptions

- Existing procedural generators (`theatre`, `temple`, `colonnadedStreet`, `agora`, `massing`) accurately represent Ephesus's major urban volumes for Pack #3.

## Review

| Role | Verdict | Notes |
| --- | --- | --- |
| product-manager | Pass | Follows core priority tiers (Map, 3D Free Tour, Guided Tour, Print) |
| architect | Pass | Zero engine changes required; proves `ADR-0001` pack scalability |
