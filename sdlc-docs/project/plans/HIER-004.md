---
status: draft
owner: product-manager
last-reviewed: 2026-11-30
---

# Plan — HIER-004 On-site geolocation mode ("you are here") and offline city cache button

**Tier:** 1 (raised from Tier 2: touches `nginx.conf` and `public/sw.js`) **Effort:** Normal **Depends on:** HIER-001 **Approved by:** `rezar-84` (2026-12-01)

## Problem

Visitors physically standing on-site at Hierapolis or Aphrodisias cannot see their live GPS position on the 3D scene / Archaeological Plan, nor can they proactively pre-cache a city's media assets before losing mobile signal on the plateau.

## Outcome

Visitors can toggle a "You are here" GPS marker in Explore and Archaeological Plan modes (with permission-denied and out-of-bounds handling, zero coordinates logged or sent to any server) and trigger a per-city "Save for offline" pre-cache of the active city's manifest entries via `public/sw.js`.

## Approach

- **Geolocation (`src/ui/GeoLocate.tsx` + `src/scene/UserPin.tsx`):**
  - Update `nginx.conf` `Permissions-Policy` from `geolocation=()` to `geolocation=(self)`.
  - Use `navigator.geolocation.watchPosition` only on explicit user click; check if `[lat, lon]` is inside `city.bbox` (if outside, display an informative "You are outside <city> — showing nearest site" toast and never place a broken pin off-terrain).
  - Render a pulsing local-frame marker in 3D (`UserPin.tsx`) and on the Archaeological Plan when inside `city.bbox`.
  - Privacy: coordinates stay strictly in ephemeral React state — never persisted to `localStorage`, never sent to Umami or any network endpoint.
- **Per-city offline pre-cache (`src/ui/OfflineCache.tsx` + `public/sw.js`):**
  - Add a `postMessage` handler in `public/sw.js` (`{ type: 'PRECACHE_CITY', cityId }`) that fetches and caches all same-origin manifest entries matching `/cities/${cityId}/` plus shared `/tex/` and reports progress back to the client.
  - Add a compact "Save offline" button in `TopBar.tsx` (desktop/mobile menu) showing progress and cached status.

## Spec changes

none — additive client-side UI capability.

## Files that change

- `nginx.conf`
- `public/sw.js`
- `src/ui/GeoLocate.tsx` (new)
- `src/scene/UserPin.tsx` (new)
- `src/scene/Experience.tsx`
- `src/ui/TopBar.tsx`
- `src/i18n.ts`
- `tests/city-pack.test.cjs`

## Order of work

1. Add pure bbox containment & distance helper (`isInsideBbox`, `distanceKm`) and unit test it in `tests/city-pack.test.cjs`.
2. Update `nginx.conf` `Permissions-Policy` to `geolocation=(self)` and add `PRECACHE_CITY` message handler in `public/sw.js`.
3. Build `src/ui/GeoLocate.tsx`, `src/scene/UserPin.tsx`, and wire into `Experience.tsx` and `TopBar.tsx`.

## Alternatives rejected

| Option | Why not |
| --- | --- |
| Auto-start geolocation on page load | Intrusive browser permission prompt and privacy anti-pattern; opt-in button only. |
| Pre-cache all cities on SW install | Downloads >100 MB across all cities on first visit; per-city on-demand precache respects mobile data. |

## Affected surfaces

- **Code:** `src/ui/GeoLocate.tsx`, `src/scene/UserPin.tsx`, `src/scene/Experience.tsx`, `src/ui/TopBar.tsx`, `src/i18n.ts`, `public/sw.js`
- **Data:** Browser Cache Storage only (same-origin city media)
- **Contracts:** `nginx.conf` `Permissions-Policy` header
- **Docs to update:** `sdlc-docs/project/charter.md` (note opt-in client-only geolocation), `sdlc-docs/project/backlog.md`, `sdlc-docs/project/worklog.md`

## Failure modes

- Browser lacks `navigator.geolocation` or user denies permission: button shows clear EN/TR message and stays inert.
- User is remote (outside `city.bbox`): shows distance to site without placing an off-terrain pin.
- Offline storage quota exceeded during precache: `public/sw.js` catches `QuotaExceededError` and reports partial/failed status cleanly.
- Cross-origin Google 3D Tiles: `PRECACHE_CITY` filters `MANIFEST` (same-origin only), never touching Google tiles.

## Test strategy

- **Unit:** `isInsideBbox` and `distanceKm` (inside, boundary, outside, invalid coords) in `tests/city-pack.test.cjs`.
- **Proof:** `python3 .ai-sdlc/bin/sdlc.py verify --item HIER-004`.

## Rollback

Single `git revert` restores `geolocation=()` in `nginx.conf` and removes UI controls.

## Out of scope

- Background GPS tracking, turn-by-turn routing, or server-side analytics of visitor coordinates.

## Assumptions

- Production HTTPS (`https://ar.ferially.com`) satisfies browser secure-context requirements for Geolocation API and Service Workers.

## Review

| Role | Verdict | Notes |
| --- | --- | --- |
| architect | Pass | Clean opt-in client-only geolocation + manifest-filtered precache |
| security | Pass | `geolocation=(self)`, zero persistence/transmission, same-origin-only SW cache |
| privacy-legal | Pass | Explicit user opt-in, ephemeral in-memory coordinates only |
