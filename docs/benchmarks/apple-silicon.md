# Apple Silicon desktop profiling (HIER-006)

Measured on 2026-12-03 with `window.__benchmark()` (20 s of `requestAnimationFrame` intervals per run, first partial frame discarded) against the Vite dev server, on the working tree that became the `HIER-016`/`HIER-017` commits on `feat/HIER-001-multi-city-release`.

## Environment

- Apple M1, 16 GB, macOS 26.6.2, mains power.
- Chrome 158, `ANGLE (Apple, ANGLE Metal Renderer: Apple M1)`.
- Canvas 1440 × 757 device pixels (960 × 505 CSS px at `devicePixelRatio` 1.5).
- Quality pinned with `?fx=1&dpr=1.5`, so post-processing stayed on and the adaptive resolution could not drop. `qualityChanged` was `false` in every run.
- Mode: Explore, ancient era, AD 200, default overview camera with auto-rotate, house grid on. Six seconds of settling after entering Explore before the first run.

## Results

Three consecutive 20 s runs per city (N = 3).

| City | Median frame | p95 frame (runs 1 / 2 / 3) | Frames per run | Draw calls | Triangles |
| --- | --- | --- | --- | --- | --- |
| Hierapolis | 16.7 ms | 16.8 / 16.8 / 16.7 ms | 1199 / 1200 / 1200 | 398 | 1,619,364 |
| Aphrodisias | 16.7 ms | 33.4 / 16.7 / 16.7 ms | 1000 / 1201 / 1201 | 118 | 458,364 |
| Ephesus | 16.7 ms | 16.8 / 16.7 / 16.8 ms | 1200 / 1200 / 1200 | 227 | 581,789 |

Draw calls and triangles are one `gl.info.render` reading of the scene pass, taken on a separate load with `?fx=0&dpr=1.5` (with effects on, the counters describe only the final full-screen pass).

## Reading

- All three cities hold the display's 60 Hz refresh in Explore at full quality on an M1. The frame time is capped by vsync, so these numbers show the scene fits the 16.7 ms budget. They do not show how much headroom is left.
- The first Aphrodisias run averaged 50 fps with a 33.4 ms p95. The two runs after it were steady at 60 fps, so the dip is start-up work still in flight six seconds after entering Explore, and the settle time before a run should be longer than that.

## Limits of this measurement

- The Mac's screen was locked during the runs, with the display kept awake by `caffeinate`. Chrome kept producing frames at 60 Hz, but nobody watched the output, so this is a frame-timing result only.
- Dev server build (unminified, React dev mode), one machine, one camera path.
- Walk mode was not profiled here. It is enabled only for Hierapolis and its earlier figures are in `walk-mode.md`.
- No iOS or Android handset was measured. That part of `HIER-006` is still open.
