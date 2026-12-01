---
status: active
owner: architect
last-reviewed: 2026-12-01
---

# Review — HIER-004 On-site geolocation mode & per-city offline cache

**Stage:** ship **Tier:** 1 (touches `nginx.conf` and `public/sw.js`)
**Reviewed:** `nginx.conf`, `public/sw.js`, `src/ui/GeoLocate.tsx`, `src/scene/UserPin.tsx`, `src/scene/Experience.tsx`, `src/ui/TopBar.tsx`, `src/i18n.ts`, `tests/city-pack.test.cjs`.

## product-manager
**Verdict:** Pass — Opt-in "You are here" marker in Explore/Plan modes + per-city "Save offline" button with EN/TR copy and out-of-bounds distance feedback.

## architect
**Verdict:** Pass — Pure `isInsideBbox` / `distanceKm` helpers, zero hardcoded city IDs, clean `UserPin` integration.

## security
**Verdict:** Pass — `Permissions-Policy` scoped to `geolocation=(self)`; `PRECACHE_CITY` validates `cityId` (`/^[a-z0-9-]+$/`), filters same-origin `MANIFEST` only (never caches cross-origin Google 3D Tiles), and handles `QuotaExceededError`.

## privacy-legal
**Verdict:** Pass — Explicit user click opt-in only; GPS coordinates stay strictly in ephemeral React memory and are never persisted or transmitted.

## qa
**Verdict:** Pass — Unit tests cover inside, boundary, outside, and NaN/non-finite coordinates; all 5 charter verify stages pass.

## Outcome
**Overall:** Pass
**Approved by:** `rezar-84` (2026-12-01)
**Blocking findings:** none.
