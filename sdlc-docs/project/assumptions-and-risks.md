---
status: draft
owner: product-manager
last-reviewed: 2026-11-30
---

# Assumptions, unknowns & risks — hierapolis

> The pressure valve that makes the no-fabrication rule workable
> (`../process/06-evidence-and-claims.md`). When a fact is needed and not available, the
> answer is a row here — never an invented value.
>
> Read at the start of every session, and reconciled at CLOSE for every work item.

## Open assumptions

| # | Assumption | Why needed | What breaks if wrong | Who can confirm | Asked? | Since |
| --- | --- | --- | --- | --- | --- | --- |
| A1 | Every city pack prioritises **Archaeological Map (`plan`)**, **3D Free Tour (`explore` + Today)**, and **Guided Tour (`tour`)**; **Game-like Walkthrough (`walk`)** is opt-in per city (`capabilities.walk`) and decided separately. Aphrodisias (`aphrodisias`) ships Pack #2 with core modes + Print Guide and `walk: false`. | Locks Phase 5 scope and `CityPack` capability gating. | Would require walkable interior audits, crowd routing, and character setup for Pack #2. | `rezar-84` | Yes (confirmed 2026-11-30) | 2026-11-30 |
| A2 | Single deployment with runtime city picker + lazy-loaded packs; legacy hash URLs (`#/guide`, `#/wallmap`, `#/poster`, `#/place/<id>`) remain Hierapolis aliases. | Locks routing, Vite code-splitting, SW caching, and `nginx.conf`. | Subdomain routing or per-city builds would require separate Docker/nginx architecture. | Accountable human | Yes (confirmed 2026-11-30) | 2026-11-30 |
| A3 | Per-city local language(s) + English (`en`) fallback; UI chrome stays EN/TR until new UI translations are authored. | Locks `Lang` widening and `pickL10n` fallback semantics. | Missing UI chrome translations for non-EN/TR languages if expected immediately. | Accountable human | Yes (confirmed 2026-11-30) | 2026-11-30 |
| A4 | Engine-shared assets (`public/tex/`, `public/models/citizens/`, `public/models/animals/`, `public/brand/`, generic `public/audio/sfx/`) stay at root `public/`; only city-specific assets move under `public/cities/<id>/`. | Avoids duplicating ~20+ MB of shared textures/rigs/SFX per city. | Asset bloat and broken shared-asset tests (`imported-citizens.test.cjs`, `texturing.test.cjs`). | Architect / Accountable human | No | 2026-11-30 |
| A5 | EGM96 geoid offset (`geoidOffsetM`) is stored per city in `CityPack` / `terrain/meta.json` (Hierapolis = `36` m; Aphrodisias ≈ `35.5` m, to be verified during Phase 5 DEM bake). | Keeps Google Photorealistic 3D Tiles aligned vertically in "Today" view. | Today 3D Tiles float or sink below terrain in Pack #2. | Data engineer / bake script | No | 2026-11-30 |

## Unknowns

| # | Question | Blocks | How we would find out | Owner |
| --- | --- | --- | --- | --- |
| U2 | What are the hosting/API budget ceilings (Google Map Tiles API, ElevenLabs) and target release dates? | Charter completeness for cost/schedule constraints | Confirm with `rezar-84` | product-manager |
| U3 | What repository license applies (no root `LICENSE` file)? | Public distribution / attribution clarity | Confirm with `rezar-84` | privacy-legal |

## Unverified claims

| # | Claim | Where it appears | Evidence needed | From whom | Status |
| --- | --- | --- | --- | --- | --- |
| C1 | Aphrodisias EGM96 geoid undulation value (~35.5 m) | `HIER-001` Phase 5 | Compute from WGS84/EGM96 model at Aphrodisias centre (`37.709° N, 28.724° E`) during Phase 5 terrain bake | data-engineer | Open |

## Risks

| # | Risk | Impact | Likelihood | Mitigation / early warning | Owner |
| --- | --- | --- | --- | --- | --- |
| R1 | Hardcoded Hierapolis landmark IDs (`apollo`, `ploutonion`, `antique-pool`, `frontinus-gate`) or non-null assertions crash Pack #2 at runtime | High (runtime crash on city load) | High (already found in 7 files) | Eliminate all hardcoded IDs in Phase 1 via declarative `Landmark` flags and optional `pack.effects` / `pack.water`; verify with `HIER-001` negative tests | architect |
| R2 | Stale module-level caches (`HOUSE_RECTS`, `STREET_SEGS`, `MONUMENT_FOOTPRINTS`, `TORCH_SPOTS`, `regionCache`, `PlaceAudio` refs) corrupt state on runtime city switch | High (broken collisions/audio after switching cities) | High | Implement `switchCity(id)` store reset + `<Experience key={cityId} />` remount + clear/key all module caches in Phase 2; add city-switch test | architect |
| R3 | Moving assets under `public/cities/<id>/` breaks `vite.config.ts` `mediaManifest()`, `nginx.conf` cache regex, `public/sw.js`, or `tests/*.test.cjs` | High (broken offline cache, 404s, or failing tests) | Medium | Update `vite.config.ts`, `nginx.conf`, `sw.js`, and test paths atomically in Phase 1; verify with `npm run build` + `node --test tests/*.test.cjs` | devops-sre |
| R4 | `npm run build` bundle size grows if all city packs are statically imported | Medium (slower initial load) | Medium | Dynamic `import()` per city pack in Phase 2; verify separate Vite chunks in `dist/assets/` | performance-engineer |
| R5 | Walk mode components crash or leak when a city pack sets `capabilities.walk: false` (`CHARACTERS[2]` fallback in 5 files) | High (runtime error in Pack #2) | High (already found in 5 files) | Gate Walk entry UI, scene mounts (`Crowd`, `MarketSheep`, `WalkControls`, `WalkHUD`, `WalkBarks`), and `setMode('walk' | 'choose')` on `pack.capabilities.walk`; unit test disabled-walk path | qa |
| R6 | Existing dirty working tree on `plan/multi-city` (`WalkControls.tsx`, `escape.ts`, `walk-escape.test.cjs`, `docs/tech/`) conflicts with `HIER-001` commits | Low–Medium (mixed diff) | Medium | Commit or stash unrelated working-tree changes before starting `HIER-001` build branch | architect |

## Accepted risks

| # | Risk | Why accepted | Accepted by | Review on |
| --- | --- | --- | --- | --- |

## Resolved

| # | Was | Resolution | Date | What changed as a result |
| --- | --- | --- | --- | --- |
| U1 | Accountable human and GitHub handle for `people.json` / `charter.md` Approvers | Confirmed `rezar-84` (`git user.name`: `Rezar86`) | 2026-11-30 | Added `rezar-84` to `people.json`, `charter.md`, and `backlog.md` |
