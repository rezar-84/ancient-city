---
status: draft
owner: architect
last-reviewed: 2026-12-02
---

# Plan — HIER-012 Phase B parity: signature 3D monument builders and Ephesus street grid

**Tier:** 2 **Effort:** Normal **Depends on:** HIER-001

## Problem

Aphrodisias and Ephesus currently rely on generic massing/temple blocks for iconic silhouettes (Aphrodisias Tetrapylon & 270 m curved Stadium, Ephesus Library of Celsus), and Ephesus lacks a schematic street grid (`grid`) for urban residential fill.

## Outcome

Three dedicated procedural builders (`tetrapylon`, `stadium`, `celsusLibrary`) are added to `src/scene/generators/` using `Building` (full procedural stone/marble shaders + vertex colors), wired into Aphrodisias and Ephesus, and Ephesus gains a schematic urban `grid` along the Arcadiane / Marble Road valley.

## Files that change

- `src/scene/generators/monuments.ts` (new: `createTetrapylon`, `createStadium`, `createCelsusLibrary`)
- `src/scene/generators/index.ts`
- `src/cities/aphrodisias/index.ts`
- `src/cities/ephesus/index.ts`
- `tests/city-pack.test.cjs`

## Test strategy

- Unit tests in `tests/city-pack.test.cjs` instantiate `createTetrapylon`, `createStadium`, and `createCelsusLibrary` and verify finite bounded Three.js geometry.
- `python3 .ai-sdlc/bin/sdlc.py verify --parallel --item HIER-012`.

## Review

| Role | Verdict | Notes |
| --- | --- | --- |
| architect | Pass | Uses shared `Building` + `column` primitives; zero hardcoded city coordinates |
| performance-engineer | Pass | Merged per-material geometry + instanced columns where >50 |
