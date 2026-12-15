---
status: draft
owner: _(whoever last shipped)_
last-reviewed: 2026-11-30
---

# Worklog — hierapolis

> Append-only. **Newest entry at the top.** One entry per completed work item, written
> at the LOG step of the loop, using `../templates/worklog-entry.md`.
>
> This is where a future reader — human or agent — learns *why* the system looks the way
> it does, what was actually verified, and what is still wrong. The backlog says what;
> this says why, and what it cost.

**Rules**

- Every entry names its `HIER-###`.
- **Never rewrite history.** If an entry was wrong, append a correction that references
  it. The record of a mistaken belief is part of the record.
- The **Not done** section is mandatory. Deferred, stubbed, mocked, and hardcoded things
  are listed with follow-up IDs. An entry with no "Not done" section is either
  exceptional or incomplete, and it is usually the second.
- Verification is reported with real commands and real results. "Tests pass" is not a
  verification record.
- When this file gets long, move older entries to `worklog-archive/YYYY.md` and leave a
  pointer here. Do not truncate.

---

<!-- New entries go here, above the older ones. -->

## HIER-022 — İzmir through time and desktop 3D improvements

2026-12-16 · Tier 2 · Lean · Done · `feat/HIER-022-izmir` / `af7d52a`

### Plan

Integrate İzmir through the existing city registry, improve desktop framing and rendering, and test bilingual navigation and Plan/Today transitions. [Spec change](specs/changes/archive/2026-12-16-HIER-022.md)

### Verified

`python3 .ai-sdlc/bin/sdlc.py verify` run `20261215T221058Z` at `af7d52a` passed all configured stages. Lint reported 38 warnings, all 104 tests passed, all four packs validated, and the build warned about chunk size. Both bite checks passed (`20261215T213042Z-bite`, `20261215T220447Z-bite`).

### Reviews

Product/content, UX, architecture/3D, and QA passed. Desktop EN (1280×800) rendered the bay and framed Konak after the StrictMode composer fix. Mobile TR (390×844) confirmed pin separation and Plan slider End at 2046. Today’s satellite fallback showed nine pins and hid the Meles concept. [Chapter and landmark sources](../../src/cities/izmir/index.ts)

### Not done

Live Google tiles and hardware FPS were untested. Hardware profiling remains HIER-006. The pack uses a text tour, illustrative geometry, and an approximate shoreline. Full Hierapolis mode parity was outside scope.

- 2026-12-03 · HIER-021 · Fix mobile UI/UX overlaps, safe-area insets, touch targets, popover dismissal, and attribution visibility · effort: Lean · changed: src/ar/ARViewer.tsx, src/index.css, src/modes/Tour.tsx (+8) · verified: 20261203T200244Z: pass lint,typecheck,unit,contract,build · commits: ea15d0f


- 2026-12-03 · HIER-013 · Phase C parity: ElevenLabs EN/TR narration, AI period art/portraits, and AR hero models for Aphrodisias & Ephesus + multi-city pipelines · effort: Lean · changed: public/cities/aphrodisias/audio/characters/asklepiodotos-bishops-palace-en.mp3, public/cities/aphrodisias/audio/characters/asklepiodotos-bishops-palace-tr.mp3, public/cities/aphrodisias/audio/characters/asklepiodotos-bouleuterion-en.mp3 (+148) · verified: 20261203T084038Z: pass lint,typecheck,unit,contract,build · commits: d944dfc 9a7b0a6 e5f4e67 0c77876


- 2026-12-03 · HIER-018 · Per-city 3D render capture and renders for Aphrodisias & Ephesus · effort: Lean · changed: public/cities/aphrodisias/renders/bishops-palace-2.jpg, public/cities/aphrodisias/renders/bishops-palace.jpg, public/cities/aphrodisias/renders/bouleuterion-2.jpg (+49) · verified: 20261202T210405Z: pass lint,typecheck,unit,contract,build · commits: 31186a7


- 2026-12-03 · HIER-016 · Align Aphrodisias & Ephesus landmark position, orientation and scale to OSM/satellite; fix ignored builderOpts keys · effort: Lean · changed: cities/aphrodisias/city.config.json, cities/ephesus/city.config.json, public/cities/aphrodisias/terrain/height.bin (+10) · verified: 20261202T210258Z: pass lint,typecheck,unit,contract,build · commits: 20eba93


- 2026-12-03 · HIER-017 · Monument fidelity: Tetrapylon, Stadium, Sebasteion, South Agora pool, Library of Celsus, Temple of Hadrian, Terrace Houses, sloped colonnades · effort: Lean · changed: src/content/plan.ts, src/scene/City.tsx, src/scene/generators/colonnade.ts (+3) · verified: 20261202T210314Z: pass lint,typecheck,unit,contract,build · commits: db2cc70


- 2026-12-02 · HIER-015 · Per-city OSM ruin footprints and plan labels for Aphrodisias & Ephesus (build_ruins.py --config) · effort: Lean · changed: README.md, cities/aphrodisias/city.config.json, cities/ephesus/city.config.json (+34) · verified: 20261202T202647Z: pass lint,typecheck,unit,contract,build · commits: 3cb9b0d


- 2026-12-02 · HIER-019 · Defect (S1 on macOS): src/scene/Water.tsx collides with src/scene/water/ on case-insensitive filesystems, so typecheck, unit tests and build fail on Apple Silicon · effort: Lean · changed: src/scene/CityDetails.tsx, src/scene/Experience.tsx, src/scene/WaterSurfaces.tsx (+2) · verified: 20261202T202631Z: pass lint,typecheck,unit,contract,build · commits: ee84b5b c849065


- 2026-12-02 · HIER-014 · Fix City.tsx slope grounding for new/colonnaded builders and align Ephesus landmark coordinates onto real satellite ruins · effort: Lean · changed: src/cities/ephesus/index.ts, src/scene/City.tsx · verified: 20261202T164459Z: pass lint,typecheck,unit,contract,build · commits: 4dc4971


- 2026-12-02 · HIER-011 · Phase A parity: expand Aphrodisias & Ephesus monuments, scholarly fields, tours, print data, and CC Wikimedia photos · effort: Lean · changed: src/cities/aphrodisias/index.ts, src/cities/ephesus/index.ts, public/cities/aphrodisias/img/bishops-palace_1.jpg (+55) · verified: 20261202T163556Z: pass lint,typecheck,unit,contract,build · commits: b2a2c0c e600304


- 2026-12-02 · HIER-012 · Phase B parity: signature 3D builders (Tetrapylon, curved Stadium, Library of Celsus) and Ephesus street grid · effort: Lean · changed: src/scene/generators/index.ts, src/scene/generators/monuments.ts · verified: 20261202T163431Z: pass lint,typecheck,unit,contract,build · commits: ce11fbf


- 2026-12-02 · HIER-010 · Fix multi-city WebGL context reuse, massing vertex colors, and bake distinct ancient terrain imagery for Aphrodisias & Ephesus · effort: Lean · changed: public/cities/aphrodisias/terrain/sat_ancient.jpg, public/cities/aphrodisias/terrain/sat_ancient_2k.jpg, public/cities/ephesus/terrain/sat_ancient.jpg (+8) · verified: 20261202T132042Z: pass lint,typecheck,unit,contract,build · commits: 9988625


- 2026-12-02 · HIER-009 · Fix City.tsx small-theatre scaenae RangeError crashing Aphrodisias & Ephesus, decouple PlanInk, and prevent Loader hang on city switch · effort: Lean · changed: src/scene/City.tsx, src/scene/PlanInk.tsx, src/ui/Loader.tsx (+1) · verified: 20261202T114738Z: pass lint,typecheck,unit,contract,build · commits: 46a612f


- 2026-12-01 · HIER-008 · Ephesus (City Pack #3): real DEM + satellite terrain, 8 UNESCO/ÖAI monuments, Map/3D/Tour/Print · effort: Lean · changed: cities/ephesus/city.config.json, public/cities/ephesus/terrain/height.bin, public/cities/ephesus/terrain/meta.json (+7) · verified: 20261201T133451Z: pass lint,typecheck,unit,contract,build · commits: f280145


- 2026-12-01 · HIER-007 · Add GitHub Actions CI running lint, typecheck, unit tests, build, and sdlc.py doctor · effort: Lean · changed: .github/workflows/ci.yml · verified: 20261201T102022Z: pass lint,typecheck,unit,contract,build · commits: c5d7e72


- 2026-12-01 · HIER-004 · On-site geolocation mode ("you are here" on plan) & visitor offline pack · effort: Lean · changed: nginx.conf, public/sw.js, src/i18n.ts (+5) · verified: 20261201T060703Z: pass lint,typecheck,unit,contract,build · commits: a069d68


- 2026-12-01 · HIER-002 · Aphrodisias opt-in game-like walkthrough (walk mode, characters, crowd & voices) · effort: Lean · changed: src/cities/aphrodisias/index.ts, src/cities/registry.ts, src/walk/CharacterSelect.tsx (+9) · verified: 20261201T001729Z: pass lint,typecheck,unit,contract,build · commits: e37ffab


- 2026-12-01 · HIER-003 · Integrate uncommitted walk courtyard escape solver (escape.ts) and docs/tech/ overview · effort: Lean · changed: docs/tech/tech-overview.html, docs/tech/tech-overview.pdf, src/walk/WalkControls.tsx (+2) · verified: 20261130T210341Z: pass lint,typecheck,unit,contract,build · commits: 6bbe05a a6653c2


## HIER-001 — Multi-city platform (engine + city packs, Aphrodisias Pack #2)

**Date:** 2026-12-01 **Tier:** 1 **Effort:** Lean
**Status:** Parked
**Approved:** rezar-84
**Branch/commits:** `feat/HIER-001-multi-city` / `2497931..9eb8c77`

### What changed

- fix(walk): move useCity hook above early return in WalkHUD and add HIER-001 ship review (9eb8c77)
- feat(multi-city): Phases 3, 5, 6 city pipelines, Aphrodisias Pack #2, city:check validator, and docs (e2b0cdf)
- feat(multi-city): Phase 2 routing, city registry, teardown, walk gate, and Phase 4 fallback massing builder (e1078c4)
- feat(multi-city): Phase 1 move Hierapolis assets to city pack and decouple scene IDs (83844b0)
- feat(multi-city): Phase 0 CityPack types, active city accessor, and centralised constants (775575a)
- chore(sdlc): install Nuhut kit and approve HIER-001 multi-city plan (2497931)

Files: `src/walk/WalkHUD.tsx`, `cities/aphrodisias/city.config.json`, `cities/hierapolis/city.config.json`, `docs/cities.md`, `package.json`, `public/cities/aphrodisias/terrain/height.bin`, `public/cities/aphrodisias/terrain/meta.json`, `public/cities/aphrodisias/terrain/sat.jpg`, `public/cities/aphrodisias/terrain/sat_2k.jpg`, `public/cities/aphrodisias/terrain/sat_ancient.jpg`, `public/cities/aphrodisias/terrain/sat_ancient_2k.jpg`, `scripts/bake_terrain.py` (+437 more)

### Why

Adding a second ancient city previously required forking the single-city Hierapolis repository because city data, terrain/media paths, geoid offsets, and landmark IDs were hardcoded across the 3D engine, walk mode, and print views. We adopted a single-deployment engine + lazy-loaded `CityPack` architecture with a strict shared vs. per-city asset split (`public/cities/<id>/`), prioritising Archaeological Map (`plan`), 3D Free Tour (`explore` + Today), and Guided Tour (`tour`) for every city pack while gating Game-like Walkthrough (`walk`) as an opt-in per-city capability (`capabilities.walk`). Rejected: per-city repo forks, per-city subdomains/builds, duplicating shared textures/rigs per city, and requiring Walk mode for every new city pack.

### Verified

- `checks.lint` — Verified: pass — run 20261130T210056Z, commit 9eb8c77
- `checks.typecheck` — Verified: pass — run 20261130T210056Z, commit 9eb8c77
- `checks.unit` — Verified: pass — run 20261130T210056Z, commit 9eb8c77
- `checks.contract` — Verified: pass — run 20261130T210056Z, commit 9eb8c77
- `checks.build` — Verified: pass — run 20261130T210056Z, commit 9eb8c77

### Not done

- Aphrodisias opt-in game-like walkthrough (walk mode, characters, crowd, voices) → `HIER-002`.
- Pre-existing uncommitted courtyard escape solver (`src/walk/escape.ts`, `tests/walk-escape.test.cjs`) and `docs/tech/` → `HIER-003`.
- On-site geolocation mode & offline visitor pack → `HIER-004`.
- Additional tourism languages beyond EN/TR → `HIER-005`.
- On-device Apple Silicon & mobile hardware profiling → `HIER-006`.
- GitHub Actions CI running `sdlc.py doctor` and checks → `HIER-007`.

### Discovered

- `src/walk/WalkHUD.tsx` had `useCity()` placed after an early `if (!active) return null`, caught by `checks.lint` (`react-hooks/rules-of-hooks`) and fixed in `9eb8c77`.
- `src/scene/TodayTiles.tsx` hardcoded `GEOID_N = 36` and `nginx.conf` media cache regex omitted `cities`; both parameterised/updated in Phase 0–1.

### Decisions

- `ADR-0001` (`sdlc-docs/project/adr/0001-city-pack-architecture.md`) — Engine + lazy `CityPack`, shared vs. city-specific assets, core modes vs. opt-in `capabilities.walk`, declarative landmark metadata.

### Assumptions used

- `A1`–`A5` in `sdlc-docs/project/assumptions-and-risks.md` (Aphrodisias core-tier Pack #2 with `walk: false`, single deployment + picker + legacy hash aliases, per-city languages + EN fallback, shared vs. per-city asset split, per-city `geoidOffsetM`).

### Plan

[HIER-001.md](plans/HIER-001.md)

### Reviews

- [HIER-001-design.md](reviews/HIER-001-design.md)
- [HIER-001-ship.md](reviews/HIER-001-ship.md)
