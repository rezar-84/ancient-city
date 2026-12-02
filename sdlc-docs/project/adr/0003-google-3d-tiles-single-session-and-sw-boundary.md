---
status: accepted
owner: security
last-reviewed: 2026-11-30
---

# ADR-0003 — Single Google 3D Tiles session and same-origin Service Worker media cache

**Work item:** pre-Nuhut baseline · **Date:** 2026-11-30 (retroactive record)

## Context

The app serves ~108 MB of static terrain, images, textures, models, and audio alongside Google Photorealistic 3D Tiles ("Today" view). Repeat visits should not re-download unchanged media, while Google Map Tiles API terms strictly forbid caching tile content outside the browser's normal HTTP cache and bill per root-tileset session.

## Decision

1. **Same-origin content-hashed SW cache:** `vite.config.ts` (`mediaManifest()`) writes a `{ "/path": sha1 }` manifest into `dist/sw.js`. `public/sw.js` serves matching same-origin GETs cache-first, purges changed/deleted keys on `activate`, and strictly ignores all cross-origin requests (`url.origin !== self.location.origin`).
2. **Single tiles renderer per city visit:** `src/scene/TodayTiles.tsx` keeps one `GoogleTilesRenderer` instance alive (hidden when in Ancient view) and disposes it only on `pagehide` or when the active `terrain` changes.

## Consequences

- **Positive:** Fast repeat visits without violating Google Map Tiles terms or triggering duplicate billable sessions when toggling Ancient/Today.
- **Negative / trade-offs:** Any new media root directory (e.g. `public/cities/` in `HIER-001`) must be added to both `vite.config.ts` `mediaManifest()` and `nginx.conf` media cache regex.
