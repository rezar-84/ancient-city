---
status: draft
owner: devops-sre
last-reviewed: 2026-12-01
---

# Plan — HIER-007 GitHub Actions CI workflow

**Tier:** 1 (raised from Tier 2: touches `.github/workflows/ci.yml`) **Effort:** Normal **Depends on:** none **Approved by:** `rezar-84` (2026-12-01)

## Problem

All quality gates (`lint`, `typecheck`, `unit`, `city:check`, `build`) and Nuhut SDLC checks (`sdlc.py doctor`, `sdlc.py ci-check`) currently run locally only. `sdlc.py doctor` warns that CI enforcement is advisory.

## Outcome

A `.github/workflows/ci.yml` workflow runs on pushes to `main` and all pull requests, executing `npm ci`, `npm run lint`, `npx tsc -b`, `npm test`, `npm run city:check`, `npm run build`, `python3 .ai-sdlc/bin/sdlc.py doctor`, and `python3 .ai-sdlc/bin/sdlc.py ci-check`, eliminating the `sdlc.py doctor` CI warning (`0 fail, 0 warn`).

## Approach

- Add `.github/workflows/ci.yml` with minimal read-only `permissions: { contents: read }`, concurrency group cancelling superseded PR runs, `actions/checkout@v4` (`fetch-depth: 0` for `sdlc.py ci-check`), and `actions/setup-node@v4` (Node 22, npm cache).
- Run all five charter check commands in charter order (`lint`, `typecheck`, `unit`, `contract`, `build`) plus `sdlc.py doctor` and `sdlc.py ci-check`.
- No secrets or external API keys are required (`VITE_GOOGLE_MAPS_API_KEY` is optional at build time).

## Spec changes

none — adds repository CI automation only.

## Files that change

- `.github/workflows/ci.yml` (new)
- `sdlc-docs/project/plans/HIER-007.md` (new)

## Order of work

1. Author `.github/workflows/ci.yml`.
2. Validate YAML syntax and run `python3 .ai-sdlc/bin/sdlc.py doctor` to confirm `0 fail, 0 warn`.
3. Commit with `Work-Item: HIER-007` trailers, run `python3 .ai-sdlc/bin/sdlc.py verify --item HIER-007`, and close with `finish HIER-007`.

## Alternatives rejected

| Option | Why not |
| --- | --- |
| Separate workflows for build vs. SDLC | Two workflows double checkout/setup overhead; one workflow with two clear jobs or sequential steps gives a single required status check. |

## Affected surfaces

- **Code:** `.github/workflows/ci.yml`
- **Data:** none
- **Contracts:** none
- **Docs to update:** `sdlc-docs/project/backlog.md`, `sdlc-docs/project/worklog.md`

## Failure modes

- Shallow clone breaks `sdlc.py ci-check` commit range inspection: mitigated by `fetch-depth: 0`.
- Missing `VITE_GOOGLE_MAPS_API_KEY`: `npm run build` succeeds without it (Today 3D Tiles gracefully falls back to satellite imagery).

## Test strategy

- **Proof:** `python3 .ai-sdlc/bin/sdlc.py doctor` (`0 fail, 0 warn`) and `python3 .ai-sdlc/bin/sdlc.py verify --item HIER-007`.

## Rollback

Remove `.github/workflows/ci.yml` via `git revert`.

## Out of scope

- Automated production deployment to Dokploy (remains human-gated per `AGENTS.md` §9).

## Assumptions

- GitHub-hosted `ubuntu-latest` runners have `python3` preinstalled.

## Review

| Role | Verdict | Notes |
| --- | --- | --- |
| devops-sre | Pass | Least-privilege `contents: read`, concurrency cancellation, Node 22 cache |
| security | Pass | No secrets exposed; read-only token permissions |
