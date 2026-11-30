---
status: active
owner: architect
last-reviewed: 2026-11-30
---

# Review — HIER-001 Multi-city platform (engine + city packs, Aphrodisias Pack #2)

**Stage:** design **Tier:** 1
**Reviewed:** `sdlc-docs/project/plans/HIER-001.md`, `sdlc-docs/project/adr/0001-city-pack-architecture.md`, `sdlc-docs/project/charter.md`, `sdlc-docs/project/assumptions-and-risks.md`, `src/ar/ARViewer.tsx`, `src/scene/TodayTiles.tsx`, `src/scene/City.tsx`, `src/scene/CityDetails.tsx`, `src/scene/Effects.tsx`, `src/walk/Crowd.tsx`, `src/i18n.ts`, `vite.config.ts`, `nginx.conf`, `public/sw.js`.

**plan-check (`--pre`):** `plan-check HIER-001 --pre: 62 planned, 12 marked new, in sdlc-docs/project/plans/HIER-001.md. Every planned path exists or is marked (new).`

---

## Paraphrase (design review)

The plan refactors the single-city Hierapolis 3D web app into an engine + lazy-loaded `CityPack` platform served from one Dokploy deployment with hash routing (`#/<city>/...`) and legacy Hierapolis aliases. Engine-shared assets (`tex/`, `models/citizens/`, `models/animals/`, `brand/`, generic `audio/sfx/`) stay at root `public/`, while city-specific media moves under `public/cities/<id>/` with matching updates to `vite.config.ts`, `nginx.conf`, `public/sw.js`, and `tests/`. Every city pack prioritises the three core modes — Archaeological Map (`plan`), 3D Free Tour (`explore` + Today), and Guided Tour (`tour`) — while Game-like Walkthrough (`walk`) is an opt-in capability (`pack.capabilities.walk`) decided separately per city. Hardcoded Hierapolis landmark IDs, coordinates, and geoid offsets are replaced by declarative `Landmark` flags and optional pack sections (`grid?`, `characters?`, `water?`, `effects?`, `builders?`, `print?`), proven by shipping Aphrodisias as a core-tier Pack #2 (`walk: false`).

---

## product-manager

**Verdict:** Pass with conditions

**Checked:** Problem statement, Outcome, Out of scope (`HIER-002` logged for Aphrodisias bespoke characters/audio), alignment with confirmed user decisions (Aphrodisias Pack #2, single deployment + picker, generic walker, per-city L10n + EN fallback), and `sdlc-docs/project/charter.md` identity/approver fields.

**Not checked:** External academic/publication schedule (marked Unknown `U2` in `assumptions-and-risks.md`).

### Findings

| # | Sev | Location | Finding | Consequence | Fix |
| --- | --- | --- | --- | --- | --- |
| 1 | S3 | `sdlc-docs/project/charter.md:26` | `Accountable human` and `Approvers` are unverified, and `sdlc-docs/project/people.json` has `people: []`. | Tier 1 build/merge sign-off cannot be recorded against a named human until populated. | Human fills `people.json` and `charter.md` Approvers when approving `HIER-001` before Phase 0 build begins. |

### Conditions

- [ ] Named human recorded in `sdlc-docs/project/people.json` and approves `HIER-001` before Phase 0 implementation starts → `HIER-001` (parked gate)

---

## architect

**Verdict:** Pass

**Checked:** `CityPack` boundary, optional sections (`grid?`, `characters?`, `water?`, `effects?`, `print?`), runtime city-switch teardown (`switchCity`, module caches, `<Experience key={cityId} />`), `TodayTiles.tsx` `GEOID_N` parameterisation, `ADR-0001`, and `Files that change` against actual callers.

**Not checked:** Aphrodisias OSM/DEM data quality (not yet fetched; verified in Phase 5).

### Findings

| # | Sev | Location | Finding | Consequence | Fix |
| --- | --- | --- | --- | --- | --- |
| 2 | S3 | `src/ar/ARViewer.tsx:10` | `ARViewer.tsx` hardcodes `ENV_HDR = '/models/env-hierapolis.hdr'` and was omitted from `Files that change`. | Moving city models or opening AR in Pack #2 would reference a Hierapolis-only path. | Add `src/ar/ARViewer.tsx` to `Files that change` and keep `env-hierapolis.hdr` shared (or resolved via pack with shared fallback). |
| 3 | S3 | `sdlc-docs/project/plans/HIER-001.md` | `Failure modes` specifies error UI in `src/ui/Loader.tsx`, but `src/ui/Loader.tsx` was omitted from `Files that change`. | `sdlc.py plan-check` would flag an unplanned file edit at ship review. | Add `src/ui/Loader.tsx` to `Files that change`. |

---

## security

**Verdict:** Pass

**Checked:** `nginx.conf` CSP and headers, `public/sw.js` cross-origin boundary (Google 3D Tiles never cached), `vite.config.ts` `saveRenders()` dev middleware, and hash-route input handling.

**Not checked:** Third-party dependency CVEs (`npm audit` not run during design review).

### Findings

| # | Sev | Location | Finding | Consequence | Fix |
| --- | --- | --- | --- | --- | --- |
| 4 | S3 | `vite.config.ts:40-41` | Extending dev-only `saveRenders()` to accept a `city` query param without regex validation would allow path traversal in local dev. | Malicious local request could write outside `public/cities/<id>/renders/`. | Enforce `/^[a-z0-9-]+$/` on both `city` and `id` in `saveRenders()` during Phase 1. |

---

## qa

**Verdict:** Pass

**Checked:** Test strategy, Tier 1 negative cases, baseline test suite (`node --test tests/*.test.cjs`: Verified 65/65 passing on 2026-11-30), and dirty working tree risk (`R6`).

**Not checked:** Runtime visual diffing (deferred to Phase 1 and Phase 5 gates).

### Findings

None.

---

## devops-sre

**Verdict:** Pass

**Checked:** `Dockerfile`, `nginx.conf` media cache regex (`line 35`), `vite.config.ts` `mediaManifest()`, `public/sw.js`, and Dokploy rollback strategy.

**Not checked:** Live Dokploy environment configuration (read-only/human-managed).

### Findings

| # | Sev | Location | Finding | Consequence | Fix |
| --- | --- | --- | --- | --- | --- |
| 5 | S4 | `Dockerfile:14` | Baking all city media into one static nginx image is fine for 2 cities (~120–140 MB), but will grow linearly if scaled to 10+ cities. | Larger Docker image pulls/deploys on Dokploy over time. | Acceptable for `HIER-001`; revisit external object storage/CDN if total `public/cities/` exceeds ~500 MB. |

---

## localisation

**Verdict:** Pass

**Checked:** `src/i18n.ts` (`STRINGS`, `formatYear`), `Lang` widening plan, `pickL10n` `'en'` fallback, and `L` key cycling.

**Not checked:** Future RTL layout support (no RTL languages in Pack #1 or Pack #2).

### Findings

| # | Sev | Location | Finding | Consequence | Fix |
| --- | --- | --- | --- | --- | --- |
| 6 | S3 | `src/i18n.ts:71-74` | `formatYear(y, lang)` branches only on `lang === 'tr'` vs English `BC`/`AD`. | Fine as an English fallback, but should be explicitly documented/tested when `Lang` widens to `string`. | Keep English `BC`/`AD` as default fallback in `formatYear` and add unit test in Phase 2. |

---

## performance-engineer

**Verdict:** Pass

**Checked:** Dynamic `import()` per city pack, shared vs. per-city asset split (avoids duplicating ~20+ MB of textures/rigs/SFX), `TodayTiles.tsx:24` renderer disposal on `terrain` change, and existing performance test budgets (`imported-citizens`, `texturing`, `performance-lod`).

**Not checked:** Runtime GPU memory profile across repeated city switches (to be verified manually in Phase 2).

### Findings

None.

---

## Outcome

**Overall:** Pass with conditions

**Blocking findings:** none (all findings are S3/S4; Tier 1 human plan approval + `people.json` entry required before build starts).

**Waivers:** none.

---

## Responses

| # | Response | Evidence or decision | Decided by |
| --- | --- | --- | --- |
| 1 | Escalate | Approved by `rezar-84` via `/sdlc-build hier-001`; `rezar-84` added to `people.json` & `charter.md` | rezar-84 |
| 2 | Fix | Added `src/ar/ARViewer.tsx` to `HIER-001.md` `Files that change` | architect |
| 3 | Fix | Added `src/ui/Loader.tsx` to `HIER-001.md` `Files that change` | architect |
| 4 | Fix | Noted `/^[a-z0-9-]+$/` validation requirement for `city` param in `HIER-001.md` Phase 1 | architect |
| 5 | Fix | Logged as future scaling note (acceptable for 2 cities) | architect |
| 6 | Fix | Noted `formatYear` English fallback unit test in Phase 2 | architect |
