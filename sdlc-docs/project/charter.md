---
status: active
owner: rezar-84
last-reviewed: 2026-11-30
---

# Project charter — hierapolis

> **Authoritative project record.** Every agent reads this before acting. Links to
> `architecture.md`, `adr/`, `backlog.md`, `assumptions-and-risks.md`, and `docs/proposal.md`.

## Identity

| | |
| --- | --- |
| **Project** | Hierapolis Reborn (`hierapolis` → multi-city ancient heritage platform) |
| **What it is** | Free, browser-based interactive 3D reconstruction of ancient Hierapolis above Pamukkale (17 monuments, 6 playable characters, 9-stop narrated tour, Explore/Plan/Walk/Today/AR/Print modes) evolving via `HIER-001` into a multi-city ancient-site platform (Hierapolis Pack #1, Aphrodisias Pack #2). |
| **Work item prefix** | `HIER` |
| **Repository** | `https://github.com/rezar-84/ancient-city` (local workspace `/home/rubuntu/Projects/ferial/hierapolis`) |
| **Accountable human** | `rezar-84` (project author: Ferial Ara, Master's programme, Yaşar University, İzmir · Fall 2026 per `docs/proposal.md`) |

## Project progress baseline (pre-Nuhut, through 2026-11-30)

Shipped and live on `main` (`46394d6`) at `https://ar.ferially.com` before Nuhut adoption:
- **Core 3D & terrain:** 3.3 × 3.3 km SRTM DEM + Esri satellite/ancient-grade textures, 17 procedural monuments (`src/scene/generators/`), Hippodamian street grid (`CityGrid.tsx`), Sacred Pool & travertine terraces (`src/scene/water/`), Ploutonion mist, dynamic time-of-day sky & torches.
- **Modes:** Explore, 9-stop bilingual Guided Tour (52 ElevenLabs EN/TR clips), Archaeological Plan (200 BC–AD 1400 timeline + 5 m contours + Laborde 1838 & Humann 1887 historic maps), Today view (Google Photorealistic 3D Tiles), WebXR/Quick Look AR (`theatre.glb`/`.usdz`), and Print suite (`#/guide` A4 booklet, `#/poster` A3/A2, `#/wallmap` layered 2-sheet A2).
- **Walk mode & characters:** 6 playable characters across Hellenistic/Roman/Byzantine eras, 62 ElevenLabs EN/TR character voiceovers, rigged GLB citizens with near/far LOD, foot IK, lightweight tunic cloth, ray/capsule physics, long jump/roll/wave/patrols, market sheep & draught carts, and mobile touch HUD.
- **Caching & analytics:** Production content-hashed Service Worker (`public/sw.js` + Vite `mediaManifest`), nginx security headers/CSP (`nginx.conf`), Umami analytics (`stats.ferially.com`).
- **Automated tests:** 14 test files in `tests/*.test.cjs` — **Verified** `65/65` passing on `2026-11-30`.
- **In-flight on `plan/multi-city`:** Uncommitted courtyard escape solver (`src/walk/escape.ts`, `tests/walk-escape.test.cjs`, `src/walk/WalkControls.tsx`) and `docs/tech/` overview (`HIER-003`); Tier 1 multi-city platform plan (`HIER-001`, Parked for human approval).

## Stack

**Authoritative.** `architecture.md` links here rather than restating versions.

| Concern | This project uses |
| --- | --- |
| Language / runtime | TypeScript ~5.8.3 (ES modules), Node.js 22 (build/tests), Python 3 (`scripts/` DEM/OSM/image pipelines) |
| Package manager | npm (`package-lock.json`) |
| Framework(s) | React 19.1, Vite 6.3.5, Tailwind CSS 3.4, Zustand 5.0, Three.js 0.169, React Three Fiber 9.1, drei 10.0, postprocessing 6.37 + n8ao 1.10, 3d-tiles-renderer 0.3.41, GSAP 3.12, `@google/model-viewer` 4.0, `qrcode.react` 4.2 |
| Data store(s) | Static typed TS content modules (`src/content/` → `src/cities/<id>/`), static media/terrain (`public/`), browser Cache Storage (`public/sw.js`), `localStorage` (`lang`) |
| Auth & Identity | None (public read-only static web application) |
| Hosting & Cloud provider | Dokploy (Docker multi-stage `node:22.22.1-alpine` → `nginx:1.27.3-alpine`, live at `https://ar.ferially.com`) |
| CDN / Edge / WAF | _(unverified — needs confirmation: reverse proxy/TLS layer in front of Dokploy)_ |
| TLS certificates | _(unverified — needs confirmation: managed by Dokploy / Traefik)_ |
| CI | Absent — tracked in `HIER-007` |
| Test tooling | Node built-in test runner (`node --test tests/*.test.cjs`), ESLint 9, TypeScript (`tsc -b`) |

## Constraints

| | |
| --- | --- |
| **Team / who maintains this** | Solo / small academic & engineering team (`preset: solo`), no 24/7 on-call |
| **Operational capacity** | Static nginx container on Dokploy (`docker-compose.dokploy.yml`); zero backend DB/services |
| **Budget ceiling** | _(unverified — needs confirmation: Google Map Tiles API + ElevenLabs + hosting budget)_ |
| **Latency / throughput** | Client-side 3D WebGL target: MacBook Air M2 (≥ 50 fps) and mid-range phones (≥ 30 fps); DPR capped at 1.75 with adaptive `PerformanceMonitor` (`docs/proposal.md` §4, `docs/benchmarks/`) |
| **Existing platform commitments** | Static Vite SPA on Dokploy; Google Map Tiles API terms forbid persisting tiles outside browser HTTP cache (`ADR-0003`); historical accuracy & source citation policy (`docs/proposal.md` §3) |
| **Timeline** | Academic presentation: Fall 2026 (`docs/proposal.md`); multi-city platform milestones _(unverified — needs confirmation)_ |

## Commands

**Authoritative.** Exact commands, runnable from the repository root.

| Stage | Command |
| --- | --- |
| Install | `npm ci` |
| Run locally | `npm run dev` |
| `checks.format` | absent — no formatter script configured in `package.json` |
| `checks.lint` | `npm run lint` |
| `checks.typecheck` | `npx tsc -b` |
| `checks.unit` | `npm test` |
| `checks.integration` | absent — scene, terrain, walk-physics, water, and landmark audits run inside `tests/*.test.cjs` |
| `checks.contract` | `npm run city:check` |
| `checks.build` | `npm run build` |
| `checks.scan` | absent — no automated dependency/secret scanner wired yet |
| `checks.a11y` | absent — no automated accessibility runner configured yet |
| `checks.e2e` | absent — manual browser verification + `window.__benchmark()` (`docs/benchmarks/walk-mode.md`) |
| `checks.complexity` | absent — not configured |
| `checks.mutation` | absent — not configured |
| `checks.infra` | absent — static `Dockerfile` + `docker-compose.dokploy.yml` + `nginx.conf` |
| `checks.data` | absent — offline Python/TS bake scripts (`scripts/`), to be validated by `city:check` (`HIER-001`) |
| `checks.eval` | absent — no runtime LLM/ML inference on product path |
| `checks.perf` | absent — manual via `window.__benchmark()` (20 s fixed-quality route sample, `docs/benchmarks/assets.md`) |

## Environments

| Environment | Purpose | Deployed from | Who may deploy | What an agent may do there |
| --- | --- | --- | --- | --- |
| Local dev | Development & testing (`http://localhost:5173`) | Working tree | Any developer / agent | Run `npm run dev`, `npm run preview`, tests |
| Production (`https://ar.ferially.com`) | Public site | `main` via Dokploy | Named human only | Prepare only (build/config PRs); never deploy |

| | |
| --- | --- |
| **Default branch** | `main` |
| **Direct commits to it** | not allowed (feature/topic branches off `main`, PRs, Conventional Commits) |
| **Updating a branch** | `merge` |
| **Deployment platforms** | Dokploy (`../platforms/dokploy.md`) |
| **Versioning** | `none` (deploys identified by git commit) |
| **Changelog** | `none` |
| **Who bumps and tags** | n/a |

### Managed platform

| | |
| --- | --- |
| **Platform** | none (plain git repository deployed via Dokploy) |
| **Sync model** | git only |
| **Platform-owned files** | none |
| **Platform instruction file** | none |
| **Deploys** | Dokploy builds `Dockerfile` from git (`docker-compose.dokploy.yml`); human triggers/approves production deploys |

## Agent environment

| | |
| --- | --- |
| **Documentation profile** | `full` |
| **Minimum context window** | 128k tokens (frontier models via Antigravity / Claude Code / Gemini CLI / Codex) |
| **Agent tools in use** | `AGENTS.md` (direct: Antigravity, Codex), `CLAUDE.md` (Claude Code), `GEMINI.md` (Gemini CLI) |

## Concurrency

| | |
| --- | --- |
| **Agents working here** | one at a time |
| **Claiming a work item** | set Owner and status `In progress` via `sdlc.py claim <ID>` or backlog update |
| **Single-writer files** | `sdlc-docs/project/charter.md`, `package-lock.json`, `nginx.conf`, `vite.config.ts`, `public/sw.js` |
| **May merge to the default branch** | no — pull requests only |
| **Worktree scripts** | none |

## Budgets

| What | Budget | Measured how, and where | Current baseline |
| --- | --- | --- | --- |
| Initial Explore load transfer | ≤ 12 MB (lazy-gate walk models: 0 citizen/animal fetches on Explore) | Headless Chrome DevTools network transfer (`docs/benchmarks/walk-mode.md`) | Reported: `11.57 MB` (dev, 2026-11-19) |
| Citizen GLB package | Within `tests/imported-citizens.test.cjs` download budget | `node --test tests/imported-citizens.test.cjs` | Verified passing (2026-11-30) |
| Runtime textures (`public/tex/`) | 16 JPEGs at 512×512, < 2.5 MB total | `node --test tests/texturing.test.cjs` | Verified passing (2026-11-30) |
| Crowd far LOD triangles | < 25% of near triangles | `node --test tests/performance-lod.test.cjs` | Verified passing (2026-11-30) |
| Roman route geometry & frame time | Target ≥ 50 fps M2 / ≥ 30 fps mid-range phone (`HIER-006` on-device) | `window.__benchmark()` 20 s sample at `1280×800`, `DPR=1`, `fx=0/1` (`docs/benchmarks/walk-mode.md`) | Reported on headless Intel HD 620: `1,090,978` tris, `344` draw calls, `medianMs=66.7 ms`, `p95Ms=116.7 ms` |

## Model & data

None on the runtime product path. Offline content-generation scripts (`scripts/*_elevenlabs.ts`) call ElevenLabs TTS/SFX APIs during authoring only; no user data is sent to any model.

| | |
| --- | --- |
| **Providers and pinned versions** | Offline authoring only: ElevenLabs API (`scripts/*_elevenlabs.ts`); runtime: none |
| **What may be sent** | Authored historical narration/bark scripts only (no user data) |
| **What may never be sent** | Secrets, `.env.local` contents, personal data |
| **Retention** | None at runtime; generated `.mp3` files committed under `public/audio/` |
| **May be trained or tuned on** | none |
| **Golden set** | none (no runtime probabilistic output) |
| **Human in the loop** | Author reviews generated narration/art before committing to `public/` |

## Data ownership

| Dataset / stream | Owner | Consumers | Contract | Acquired from |
| --- | --- | --- | --- | --- |
| Terrain DEM & satellite imagery (`public/terrain/`, moving to `public/cities/<id>/terrain/`) | Project | 3D scene (`terrainData.ts`), 2D maps (`mapData.ts`, `MapLayers.tsx`) | `TerrainMeta` interface | AWS Terrarium DEM (SRTM ~13 m) + Esri World Imagery via `scripts/bake_terrain.py` |
| Archaeological ruins & OSM footprints (`src/content/ruins.ts`) | Project | 3D scene (`CityGrid.tsx`), print/wall maps | `Ruins` TS types | OpenStreetMap (ODbL) via Overpass + `scripts/build_ruins.py` |
| Landmark, archive & tour content (`src/content/`, moving to `src/cities/<id>/`) | Project | Web app, AR viewer, Print guide, Wall map, Posters | `CityPack` contract (`HIER-001`, `ADR-0001`) | Produced here from UNESCO WHC 485, MAIER, D'Andria (2013–17), Laborde (1838), Humann (1887), Wikimedia Commons (`research/manifest.csv`) |
| Google Photorealistic 3D Tiles ("Today" view) | Google | `src/scene/TodayTiles.tsx` | Google Map Tiles API terms (`ADR-0003`: no local caching outside browser HTTP cache) | Google Map Tiles API (`VITE_GOOGLE_MAPS_KEY`) |

## Active roles

| Role | Active | Active if | Reason if inactive |
| --- | --- | --- | --- |
| product-manager | ☑ | always | |
| architect | ☑ | always | |
| security | ☑ | always | |
| qa | ☑ | always | |
| ux-designer | ☑ | there is any interface, including a CLI | |
| brand-designer | ☑ | there is a visual interface | |
| copywriter | ☑ | there is any user-visible text | |
| accessibility | ☑ | there is any interface | |
| seo | ☑ | content is publicly discoverable | |
| cro-analyst | ☐ | there is a conversion or activation goal | Educational/cultural showcase with no conversion funnel or checkout |
| devops-sre | ☑ | it deploys or runs somewhere | |
| privacy-legal | ☑ | personal data, tracking, or public claims exist | Umami analytics (`stats.ferially.com`), Google 3D Tiles attribution/terms, CC/Wikimedia image credits, opt-in client-only geolocation (ephemeral in-memory only, never persisted or transmitted; `HIER-004`) |
| localisation | ☑ | it ships in more than one language | Ships in `en`, `tr`, expanding in `HIER-001` to per-city languages + `en` fallback |
| data-engineer | ☑ | this project owns a dataset, a pipeline, or acquires third-party data | DEM/imagery/OSM pipelines in `scripts/` and `research/scripts/` |
| ml-engineer | ☐ | a model, prompt, or retrieval step is on the product path | No runtime ML/LLM inference on product path |
| performance-engineer | ☑ | there is a backend, data, or model workload carrying a latency, throughput, or cost budget | WebGL 3D scene & asset bundle budgets (`docs/benchmarks/`) |

**Project-specific role checks**

| Role | Additional check |
| --- | --- |
| architect | Verify no hardcoded city coordinates, geoid offsets, or Hierapolis landmark IDs leak into shared engine modules (`ADR-0001`) |
| security | Verify `nginx.conf` CSP and `public/sw.js` never cache cross-origin Google 3D Tiles (`ADR-0003`) |
| qa | Verify Hierapolis visual/functional parity across Explore, Plan, Tour, Walk, AR, and Print modes |

## Risk defaults

| | |
| --- | --- |
| **Default effort mode** | Lean |
| **Development method** | Item |
| **Specs** | `on` |
| **Slop filter** | `off` |
| **Decision style** | Guide |
| **Tier rules** | Standard |
| **Acquisition profile** | `Standard` |
| **Always Tier 1 here** | `CityPack` contract changes, asset-path migrations affecting `public/sw.js` or `nginx.conf`, deployment/container config (`Dockerfile`, `nginx.conf`, `docker-compose.dokploy.yml`) |
| **Never Tier 1 here** | No auth/PII/payments exist in this public read-only static app |
| **Human approval required for** | Tier 1 plan approval before build, production deploy on Dokploy, third-party API key / billing changes |
| **Independent review required for** | `none` |
| **Discovered defects** | `Parked` |
| **Retroactive review within** | 2 days |
| **Finish guard** | `on` |
| **Agent budget per tier** | Tier 3: 100k tokens; Tier 2: 500k tokens; Tier 1: per-phase budget (see `HIER-001` plan) |
| **Approvers** | `rezar-84` |
| **Tier 1 approvals** | `1` _(solo project)_ |
| **Local approvals** | `on` |
| **Verify at finish** | `full` |
| **Extensions allowed** | none |
| **Staleness threshold** | 90 days |

## Standards & targets

| | |
| --- | --- |
| **Access level model** | `None (Public)` |
| **MFA / OTP policy** | `Not required` |
| **Session & Token policy** | none (stateless static app; `localStorage` stores UI language preference only) |
| **Accessibility target** | WCAG 2.2 AA for UI chrome, controls, and print views _(unverified — needs confirmation)_ |
| **Assistive technologies supported** | none tested (known gap) |
| **Supported platforms / browsers / sizes** | Modern evergreen desktop & mobile browsers with WebGL 2 (Chrome, Safari, Firefox, Edge); print A4/A3/A2 via browser print |
| **Performance budgets** | See Budgets table above (`docs/benchmarks/`) |
| **Primary outcome** | Visitors successfully explore ancient cities in 3D, Walk, Tour, Plan, AR, and Print modes |
| **Jurisdictions / regimes** | _(unverified — needs confirmation: Turkey / EU academic public web site)_ |
| **Allowed in records** | `ar.ferially.com`, `stats.ferially.com` |
| **Data categories held** | None stored by the app (cookie-less Umami analytics script in `index.html`; `localStorage` language code only) |

### Languages & localisation

| | |
| --- | --- |
| **Ships in** | `en, tr` today; expanding in `HIER-001` to per-city local language(s) + `en` fallback |
| **Source language** | `en` |
| **Writing directions** | left-to-right (currently; re-evaluate if RTL languages such as `ar` are added in `HIER-005`) |
| **Message catalogue** | `src/i18n.ts` (UI chrome) + `src/content/*` (city data, moving to `src/cities/<id>/`) |
| **Translation workflow** | Author-written & reviewed EN/TR _(unverified — needs confirmation for future languages)_ |
| **Terminology / glossary** | `src/guide/printContent.ts` (moving to per-city pack glossary in `HIER-001`) |

## Sources of truth

| Thing | Where |
| --- | --- |
| Project proposal & accuracy policy | `docs/proposal.md` |
| System architecture | `sdlc-docs/project/architecture.md` |
| Architecture decisions (ADRs) | `sdlc-docs/project/adr/` (`ADR-0001` through `ADR-0004`) |
| Multi-city roadmap & draft | `docs/plans/multi-city-platform.md` + `sdlc-docs/project/plans/HIER-001.md` |
| Performance benchmarks | `docs/benchmarks/walk-mode.md`, `docs/benchmarks/assets.md` |
| Brand guidelines & design tokens | `tailwind.config.js`, `src/index.css`, `public/brand/yasar-university.svg` |
| Analytics / tag manager | Umami (`https://stats.ferially.com/script.js`, configured in `index.html`) |
| Search engine webmaster tools | none |
| Content & research provenance | `src/content/` (moving to `src/cities/<id>/`), `research/SUMMARY.md`, `research/manifest.csv` |
| Secrets | `.env.local` (git-ignored) + Dokploy build args (`VITE_GOOGLE_MAPS_KEY`, `ELEVENLABS_API_KEY`, `ELEVENLABS_VOICE_ID`) |
| Issue tracker | `sdlc-docs/project/backlog.md` (`HIER-001`–`HIER-007`) |
| System of record | This repository (`sdlc-docs/project/`) |
| Repository license | _(unverified — needs confirmation: no `LICENSE` file at repo root; third-party asset licences in `public/models/*/LICENSE*.txt` and `research/manifest.csv`)_ |

## Artifacts in use

☐ product-brief ☐ discovery-audit ☐ user-stories ☑ architecture ☐ data-model-api
☐ design-system ☐ content-seo-plan ☐ measurement-plan ☐ security-privacy
☐ threat-model ☐ test-plan ☐ release-runbook ☐ service-catalog
☐ data-contract ☐ pipeline-runbook ☐ eval-plan ☐ model-and-dataset-card
☐ performance-budget

Active project records: `architecture.md`, `adr/0001`–`0004`, `plans/HIER-001.md`, `reviews/HIER-001-design.md`, `backlog.md`, `assumptions-and-risks.md`, `worklog.md`. Upstream pre-Nuhut docs: `docs/proposal.md`, `docs/benchmarks/`, `docs/plans/multi-city-platform.md`, `research/SUMMARY.md`.
