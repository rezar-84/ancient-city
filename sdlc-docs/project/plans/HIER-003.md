---
status: active
owner: architect
last-reviewed: 2026-11-30
---

# Plan — HIER-003 Integrate walk courtyard escape solver and tech overview docs

**Tier:** 2 **Effort:** Lean **Depends on:** none

## Problem

In walk mode, spawning or fast-travelling into a free spot inside a walled peristyle courtyard with no doorway can trap the walker inside an enclosed pocket. Separately, the rendered technical overview (`docs/tech/`) is uncommitted in the working tree.

## Outcome

Walk-mode spawn and teleport use flood-fill escape detection (`openStart` / `escapes` in `src/walk/escape.ts`) to relocate enclosed walkers to the nearest unenclosed open ground, covered by `tests/walk-escape.test.cjs`, and `docs/tech/` is committed cleanly.

## Approach

- Keep `src/walk/escape.ts` (`escapes`, `openStart`) as a pure, import-free BFS helper on a 1.25 m grid.
- Wire `openStart` into `src/walk/WalkControls.tsx` (`settle` on spawn + `pendingTeleport`).
- Keep unit tests in `tests/walk-escape.test.cjs` covering sealed courtyards, open streets, doorway exits, and `openStart` relocation.
- Include `docs/tech/tech-overview.html` and `docs/tech/tech-overview.pdf`.

## Spec changes

none — internal walk-mode spawn-safety improvement and project documentation.

## Files that change

- `src/walk/escape.ts` (new)
- `src/walk/WalkControls.tsx`
- `tests/walk-escape.test.cjs` (new)
- `docs/tech/tech-overview.html` (new)
- `docs/tech/tech-overview.pdf` (new)

## Order of work

1. Commit `src/walk/escape.ts`, `src/walk/WalkControls.tsx`, `tests/walk-escape.test.cjs`, and `docs/tech/*` on `feat/HIER-003-walk-escape` (or after `HIER-001` closes).
2. Run `sdlc.py verify --item HIER-003` and `sdlc.py finish HIER-003`.

## Alternatives rejected

| Option | Why not |
| --- | --- |
| Spiral search checking only `!blockedAt` | Already existed and failed on hollow courtyards whose centre is unblocked but surrounded by four walls. |

## Affected surfaces

- **Code:** `src/walk/escape.ts`, `src/walk/WalkControls.tsx`
- **Data:** none
- **Contracts:** none
- **Docs to update:** `sdlc-docs/project/backlog.md`, `sdlc-docs/project/worklog.md`

## Failure modes

- Every spot within `maxR = 80 m` is blocked: `openStart` returns `null` and caller falls back to original `[x, z]` without throwing.

## Test strategy

- **Unit:** `tests/walk-escape.test.cjs` (5 tests: sealed courtyard, open street, doorway escape, `openStart` relocation, already-open preservation).
- **Proof:** `python3 .ai-sdlc/bin/sdlc.py verify --item HIER-003`.

## Rollback

Single `git revert` of the `HIER-003` commit restores the prior spiral search in `WalkControls.tsx`.

## Out of scope

- Multi-floor interior navigation or dynamic door opening.

## Assumptions

- None beyond existing `WalkControls` `blockedAt` accuracy.

## Review

| Role | Verdict | Notes |
| --- | --- | --- |
| architect | Pass | Pure BFS helper, bounded search radius, null fallback |
| qa | Pass | 5 unit tests in `tests/walk-escape.test.cjs` |
