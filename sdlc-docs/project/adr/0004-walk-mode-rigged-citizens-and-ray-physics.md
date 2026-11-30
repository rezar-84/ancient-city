---
status: accepted
owner: performance-engineer
last-reviewed: 2026-11-30
---

# ADR-0004 — Lazy-loaded rigged citizens with LOD and ray/capsule walk physics

**Work item:** pre-Nuhut baseline · **Date:** 2026-11-30 (retroactive record)

## Context

Walk mode puts the visitor at street level among townspeople, patrols, carts, and animals on sloped terrain with raised streets and monument interiors. Loading character/animal GLBs during initial Explore view would bloat initial load, and a full rigid-body physics engine would add bundle weight and frame cost on integrated GPUs.

## Decision

1. **Lazy walk assets:** `male.glb`, `female.glb`, `motions.glb`, `cart-horse.glb`, and `sheep.obj` fetch only on entering Walk mode and are cached in module-level promises for the page visit (`0` bytes on initial Explore load).
2. **Near/far crowd LOD:** Nearby citizens render as full rigged meshes with foot IK and lightweight tunic cloth; distant citizens drop to < 25% triangle LOD (`tests/performance-lod.test.cjs`).
3. **Ray/capsule physics on exact terrain triangles:** `src/walk/physics.ts` (`WorldProbe`) spatially filters instanced meshes, queries exact rendered heightfield triangles (`terrainCellHeight`), and handles rotated-instance normals, roof head clearance, and third-person camera boom collision.

## Consequences

- **Positive:** Keeps initial Explore transfer at ~11.6 MB and Roman route walk at ~1.09 M tris / ~344 draw calls (`docs/benchmarks/walk-mode.md`).
- **Negative / trade-offs:** Module-level caches (`HOUSE_RECTS`, `STREET_SEGS`, `MONUMENT_FOOTPRINTS`, `regionCache`) must be explicitly cleared on runtime city switches (`HIER-001`).
