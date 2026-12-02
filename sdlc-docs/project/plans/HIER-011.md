---
status: draft
owner: product-manager
last-reviewed: 2026-12-02
---

# Plan — HIER-011 Phase A parity: expanded monuments, scholarly detail, and Wikimedia photos for Aphrodisias & Ephesus

**Tier:** 2 **Effort:** Normal **Depends on:** HIER-001

## Problem

Aphrodisias (7 landmarks, 0 photos, 5 tour stops) and Ephesus (8 landmarks, 0 photos, 5 tour stops) have far less scholarly information, imagery, and tour depth than Hierapolis (17 landmarks, 102 photos, 12 tour stops).

## Outcome

Aphrodisias expands to 12 historically grounded UNESCO/NYU-Oxford monuments (with `didYouKnow`, `disputed`, `nameToday`, 9 tour stops, richer print glossary/stats) and Ephesus expands to 14 UNESCO/ÖAI monuments (with `didYouKnow`, `disputed`, `nameToday`, 10 tour stops, richer print glossary/stats), backed by real CC-licensed Wikimedia Commons photos with full attribution downloaded by `scripts/fetch_city_photos.py` into `public/cities/{aphrodisias,ephesus}/img/`.

## Files that change

- `scripts/fetch_city_photos.py` (new)
- `public/cities/aphrodisias/img/*` (new)
- `public/cities/ephesus/img/*` (new)
- `src/cities/aphrodisias/index.ts`
- `src/cities/ephesus/index.ts`
- `tests/city-pack.test.cjs`

## Test strategy

- Unit tests in `tests/city-pack.test.cjs` verify monument counts, `didYouKnow`/`sources` coverage, in-bounds coordinates, and image file existence on disk.
- `python3 .ai-sdlc/bin/sdlc.py verify --parallel --item HIER-011`.

## Review

| Role | Verdict | Notes |
| --- | --- | --- |
| product-manager | Pass | Brings Aphrodisias & Ephesus info, tour, and photo depth toward Hierapolis parity |
| privacy-legal | Pass | Only CC/PD Wikimedia Commons imagery with explicit author & license credits |
