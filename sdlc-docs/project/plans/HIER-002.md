---
status: draft
owner: product-manager
last-reviewed: 2026-11-30
---

# Plan — HIER-002 Aphrodisias opt-in game-like walkthrough

**Tier:** 2 **Effort:** Normal **Depends on:** HIER-001

## Problem

Aphrodisias (Pack #2) ships with `capabilities.walk: false` (core modes only: Archaeological Map, 3D Free Tour, Guided Tour, Print Guide). Visitors cannot yet walk the marble avenues of Aphrodisias in first/third person.

## Outcome

Aphrodisias enables `capabilities.walk: true` with playable characters, crowd spawning along Aphrodisias's north–south avenue, passable Tetrapylon/Sebasteion approaches, and `npm run city:check` + walk physics tests passing without leaking Hierapolis assets or IDs.

## Approach

- Add a schematic Aphrodisias street axis `grid` (north–south avenue through Tetrapylon and Sebasteion) to `src/cities/aphrodisias/index.ts`.
- Add 2–3 historically grounded Aphrodisias characters (e.g. a Roman-era marble sculptor and a civic magistrate) with EN/TR bios, greetings, spawn coordinates, and landmark reflections (using Web Speech fallback when ElevenLabs MP3s are absent).
- Mark `tetrapylon` and `sebasteion` `passable: true` and update `WalkControls.tsx`, `Crowd.tsx`, `CharacterSelect.tsx`, `WalkHUD.tsx`, `FastTravel.tsx`, and `spots.ts` to read `useCity().characters`, `useCity().grid`, `useCity().landmarks`, and `useCity().planView` instead of Hierapolis `src/content/*` imports.
- Set `capabilities.walk: true` on `aphrodisiasPack` and `CITY_LIST` entry.

## Spec changes

none — enables an existing opt-in `CityPack` capability (`capabilities.walk`).

## Files that change

- `src/cities/aphrodisias/index.ts`
- `src/cities/registry.ts`
- `src/walk/CharacterSelect.tsx`
- `src/walk/Crowd.tsx`
- `src/walk/FastTravel.tsx`
- `src/walk/MarketSheep.tsx`
- `src/walk/WalkBarks.tsx`
- `src/walk/WalkControls.tsx`
- `src/walk/WalkHUD.tsx`
- `src/walk/spots.ts`
- `tests/city-pack.test.cjs`

## Order of work

1. Decouple `src/walk/*` modules from static `src/content/{characters,grid,landmarks,plan,barks}` imports to read from `getCity()` / `useCity()`.
2. Add `grid`, `characters`, and `passable` flags to `src/cities/aphrodisias/index.ts`, set `capabilities.walk: true`.
3. Add unit tests verifying Aphrodisias walk characters, spawn points inside bbox, and `city:check` pass.

## Alternatives rejected

| Option | Why not |
| --- | --- |
| Generate bespoke ElevenLabs audio & AI portraits before enabling Walk | High authoring cost; Web Speech TTS fallback + shared rigged citizen avatars let Walk mode ship cleanly first. |

## Affected surfaces

- **Code:** `src/walk/*`, `src/cities/aphrodisias/index.ts`, `src/cities/registry.ts`
- **Data:** `aphrodisiasPack` (`grid`, `characters`, `capabilities.walk`)
- **Contracts:** `CityPack` (unchanged)
- **Docs to update:** `sdlc-docs/project/backlog.md`, `sdlc-docs/project/worklog.md`

## Failure modes

- Missing character audio MP3s: `characterVoice.ts` already falls back to Web Speech API without throwing.
- Missing `barks` on a city pack: `WalkBarks.tsx` no-ops cleanly when `city.barks` is empty.
- Missing `grid` on a walk-enabled city: `Crowd.tsx` and `MarketSheep.tsx` guard `!city.grid` and return `null`.

## Test strategy

- **Unit:** `tests/city-pack.test.cjs` verifies `aphrodisiasPack.capabilities.walk === true`, character spawns inside `bbox`, and `npm run city:check` passes.
- **Proof:** `python3 .ai-sdlc/bin/sdlc.py verify --item HIER-002`.

## Rollback

Revert commit or flip `capabilities.walk` back to `false` in `src/cities/aphrodisias/index.ts` and `src/cities/registry.ts`.

## Out of scope

- ElevenLabs voiceover recording and custom character portrait artwork for Aphrodisias.

## Assumptions

- Shared rigged citizen GLBs (`public/models/citizens/*`) are reused for Aphrodisias crowd and player avatar.

## Review

| Role | Verdict | Notes |
| --- | --- | --- |
| architect | Pass | Removes remaining static `src/content/*` imports from `src/walk/*` |
| qa | Pass | Covered by `city:check` and existing walk physics/session suites |
