---
status: accepted
owner: architect
last-reviewed: 2026-11-30
---

# ADR-0002 — Procedural TypeScript monument generators with shared world-space shaders

**Work item:** pre-Nuhut baseline · **Date:** 2026-11-30 (retroactive record)

## Context

Reconstructing 17+ ancient monuments at real-world scale in a browser targeting MacBook Air M2 and mid-range phones requires low initial download size (≤ 12 MB), bounded draw calls, and accurate historical dimensions across multiple eras (200 BC–AD 1400). Heavy photogrammetry or bespoke textured meshes per building would exceed mobile memory and download budgets and make multi-city reuse impractical.

## Decision

Build monuments via parametric TypeScript generators (`src/scene/generators/`: `theatre`, `temple`, `baths`, `agora`, `church`, `colonnade`, `gate`, `latrine`, `martyrium`, `necropolis`, `nymphaeum`, `walls`, `house`) merged per shared PBR material (`src/scene/materials.ts`) and patched once in `src/scene/City.tsx` with world-space procedural GLSL masonry, roof-tile, weathering, and plan-mode ink shaders.

## Consequences

- **Positive:** Tiny JS footprint, one draw call per material per monument, exact real-world dimensions driven by `builderOpts`, and reusable across future cities (`HIER-001`).
- **Negative / trade-offs:** Architectural silhouettes are interpretive reconstructions (disclosed in UI and `docs/proposal.md` §3); unique monuments require custom pack-registered builders (`ADR-0001`).
