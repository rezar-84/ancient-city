---
status: accepted
owner: architect
last-reviewed: 2026-11-30
---

# ADR-0001 — Engine + CityPack architecture for multi-city platform

**Work item:** `HIER-001` · **Date:** 2026-11-30

## Context

Hierapolis Reborn is a single-city static Vite/React/Three.js application (~13k LOC) with city data hardcoded in `src/content/*`, assets at root `public/*`, and Hierapolis landmark IDs and coordinates embedded across scene, walk, and print modules. We want to support multiple ancient cities (starting with Hierapolis as Pack #1 and Aphrodisias as Pack #2) without forking the engine or duplicating shared 3D assets.

## Decision

1. **Single deployment with lazy-loaded `CityPack` modules:** One Vite SPA deployed on Dokploy serves all cities via hash routing (`#/<city>/...`) and a runtime city picker. Each city lives in `src/cities/<id>/` and is loaded via dynamic `import()` from a lightweight `src/cities/registry.ts`. Legacy Hierapolis routes (`#/guide`, `#/wallmap`, `#/poster`, `#/place/<id>`) remain aliases to `hierapolis`.
2. **Explicit shared vs. per-city asset split:** Engine-shared assets (`public/tex/`, `public/models/citizens/`, `public/models/animals/`, `public/brand/`, generic `public/audio/sfx/`) remain at root `public/`. City-specific assets (`terrain`, `img`, `renders`, `art`, `characters`, city `models`, narrated/voice/bark `audio`) live under `public/cities/<id>/` and are resolved via `pack.assetBase`.
3. **Core modes vs. opt-in capabilities + declarative landmark flags:** Every city pack prioritises three core modes — **Archaeological Map (`plan`)**, **3D Free Tour (`explore` + Today)**, and **Guided Tour (`tour`)**. **Game-like Walkthrough (`walk` mode, characters, crowd, barks, walk physics)** is an opt-in capability (`pack.capabilities.walk`) decided separately per city (enabled for Hierapolis Pack #1, disabled for Aphrodisias Pack #2). Hardcoded landmark ID checks in core scene/walk modules are replaced by declarative fields on `Landmark` (`passable`, `interiorGlow`, `groundOffset`, `eraPhases`) and optional pack hooks (`pack.builders`, `pack.water`, `pack.effects`, `pack.grid`, `pack.characters`, `pack.print`).
4. **Per-city language list with English fallback:** `Lang` widens from `'en' | 'tr'` to `string` with `pack.languages` and `'en'` fallback via `pickL10n()`.

## Consequences

- **Positive:** Adding a new city requires only a data pack + `npm run city:build -- <id>`; initial JS bundle stays flat as cities are added; shared 3D rigs/textures (~20+ MB) are never duplicated; Google 3D Tiles vertical alignment (`geoidOffsetM`) and camera framing adapt per site.
- **Negative / trade-offs:** Requires disciplined runtime teardown (`switchCity` resetting store state, module caches, and `<Experience key={cityId} />`); `vite.config.ts`, `nginx.conf`, and `public/sw.js` must stay aligned with `public/cities/<id>/`.
- **Reversibility:** Hard to reverse once multiple city packs and public URLs depend on `CityPack` and `public/cities/<id>/` — hence Tier 1 with human approval required before build.
