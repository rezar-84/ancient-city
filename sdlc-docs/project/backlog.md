---
status: active
owner: product-manager
last-reviewed: 2026-11-30
---

# Backlog — hierapolis

> **This table stays terse. One line per item.** Narrative — what happened, what was
> verified, what was discovered — goes in `worklog.md`, found via the ID.

## Now

Actively in progress. Keep this short enough to be real — if everything is here, nothing
is prioritised.

| ID | Task | Tier | Owner role | Depends on | Status |
| --- | --- | --- | --- | --- | --- |

## Next

Agreed, not started. Ordered by priority.

| ID | Task | Tier | Owner role | Depends on | Status |
| --- | --- | --- | --- | --- | --- |

## Blocked

Cannot proceed. The blocker must be a real, identified thing with an owner — not "needs
more thought".

| ID | Task | Tier | Owner role | Depends on | Status | Who can unblock | Since |
| --- | --- | --- | --- | --- | --- | --- | --- |

## Parked — awaiting a human

Built and verified as far as an agent can take it; stopped at an approval or a waiver
only a named human can give. This is a finished state for the agent, not an excuse to
proceed. See "Waiting on a human" in `../process/00-operating-model.md`.

| ID | Task | Tier | Owner role | Depends on | Status | Waiting on whom | For what decision | Since |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| HIER-021 | Defect: `scripts/export_models.ts --city=hierapolis` fails in `scripts/ar/theatre_ar.ts` (`generatorParts`) because the live theatre generator now uses a `ground` material the AR exporter has no bucket for; the shipped `theatre.glb`/`.usdz` cannot be regenerated (found during `HIER-013`, present before it) | 2 | architect | none | Parked | Backlog owner | Accept into Next, defer, or drop | 2026-12-03 |

## Later

Valid, not now. Include the condition that would make it now.

| ID | Task | Tier | Owner role | Depends on | Status | Becomes relevant when |
| --- | --- | --- | --- | --- | --- | --- |
| HIER-005 | Additional tourism languages (DE, RU, AR, ZH) beyond EN/TR | 2 | localisation | HIER-001 | Deferred | After `Lang` widening in `HIER-001` Phase 2 (`docs/proposal.md` §7) |
| HIER-006 | On-device performance profiling on physical iOS/Android hardware and Apple Silicon walk mode (M1 desktop Explore measured 2026-12-03, `docs/benchmarks/apple-silicon.md`) | 3 | performance-engineer | none | Deferred | Before claiming 30/60 FPS targets on handsets (`docs/benchmarks/walk-mode.md`) |

## Done

Newest first. Pre-Nuhut shipped milestones are summarised in `charter.md` and `architecture.md`; Nuhut-tracked items land here as they close.

| ID | Task | Tier | Owner role | Depends on | Status | Completed |
| --- | --- | --- | --- | --- | --- | --- |
| HIER-022 | Add İzmir and improve 3D detail | 2 | architect | HIER-001 | Done | [2026-12-16](worklog.md) |
| HIER-021 | Fix mobile UI/UX overlaps, safe-area insets, touch targets, popover dismissal, and attribution visibility | 2 | ux-designer | none | Done | 2026-12-03 |
| HIER-013 | Phase C parity: ElevenLabs EN/TR narration, AI period art/portraits, and AR hero models for Aphrodisias & Ephesus + multi-city pipelines | 2 | product-manager | HIER-011 | Done | 2026-12-03 |
| HIER-020 | TopBar city switcher: the city name badge becomes one dropdown (cities with region and active mark, plus Title screen); remove the separate `<select>` | 3 | frontend | none | Done | 2026-12-03 |
| HIER-018 | Per-city 3D render capture and renders for Aphrodisias & Ephesus | 2 | architect | HIER-017 | Done | 2026-12-03 |
| HIER-016 | Align Aphrodisias & Ephesus landmark position, orientation and scale to OSM/satellite; fix ignored `builderOpts` keys | 2 | architect | HIER-015 | Done | 2026-12-03 |
| HIER-017 | Monument fidelity: Tetrapylon, Stadium, Sebasteion, South Agora pool, Library of Celsus, Temple of Hadrian, Terrace Houses, sloped colonnades | 2 | architect | HIER-016 | Done | 2026-12-03 |
| HIER-015 | Per-city OSM ruin footprints and plan labels for Aphrodisias & Ephesus (`build_ruins.py --config`) | 2 | architect | HIER-011 | Done | 2026-12-02 |
| HIER-019 | Defect (S1 on macOS): `src/scene/Water.tsx` collides with `src/scene/water/` on case-insensitive filesystems, so typecheck, unit tests and build fail on Apple Silicon | 2 | architect | none | Done | 2026-12-02 |
| HIER-014 | Fix City.tsx slope grounding for new/colonnaded builders and align Ephesus landmark coordinates onto real satellite ruins | 2 | architect | HIER-012 | Done | 2026-12-02 |
| HIER-011 | Phase A parity: expand Aphrodisias & Ephesus monuments, scholarly fields, tours, print data, and CC Wikimedia photos | 2 | product-manager | HIER-001 | Done | 2026-12-02 |
| HIER-012 | Phase B parity: signature 3D builders (Tetrapylon, curved Stadium, Library of Celsus) and Ephesus street grid | 2 | architect | HIER-001 | Done | 2026-12-02 |
| HIER-010 | Fix multi-city WebGL context reuse, massing vertex colors, and bake distinct ancient terrain imagery for Aphrodisias & Ephesus | 2 | architect | HIER-001 | Done | 2026-12-02 |
| HIER-009 | Fix City.tsx small-theatre scaenae RangeError crashing Aphrodisias & Ephesus, decouple PlanInk, and prevent Loader hang on city switch | 2 | architect | HIER-001 | Done | 2026-12-02 |
| HIER-008 | Ephesus (City Pack #3): real DEM + satellite terrain, 8 UNESCO/ÖAI monuments, Map/3D/Tour/Print | 2 | product-manager | HIER-001 | Done | 2026-12-01 |
| HIER-001 | Multi-city platform (engine + city packs, Aphrodisias Pack #2) | 1 | architect | none | Done | 2026-12-01 |
| HIER-007 | Add GitHub Actions CI running lint, typecheck, unit tests, build, and `sdlc.py doctor` | 1 | devops-sre | none | Done | 2026-12-01 |
| HIER-004 | On-site geolocation mode ("you are here" on plan) & visitor offline pack | 1 | product-manager | HIER-001 | Done | 2026-12-01 |
| HIER-002 | Aphrodisias opt-in game-like walkthrough (walk mode, characters, crowd & voices) | 2 | product-manager | HIER-001 | Done | 2026-12-01 |
| HIER-003 | Integrate uncommitted walk courtyard escape solver (`escape.ts`) and `docs/tech/` overview | 2 | architect | none | Done | 2026-12-01 |

## Dropped

**Never delete a row — move it here.** The record that something was considered and
rejected stops it being proposed, discussed, and rejected again. The ID stays reserved.

| ID | Task | Tier | Owner role | Depends on | Status | Why dropped | When |
| --- | --- | --- | --- | --- | --- | --- | --- |
