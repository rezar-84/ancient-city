/** Building blocks shared by the AR hero builders (tetrapylon_ar.ts, celsus_ar.ts): boxes, extruded outlines,
 * lathed mouldings and fluted shafts, all written into per-material triangle soups with world-space UVs and
 * subdivided so the per-vertex AO bake (bake.ts) has vertices to work with. All coordinates are metres. */
import * as THREE from 'three'
import { TILE } from './textures.ts'
import { Soup, MAT_KEYS, addGeometry, norm } from './soup.ts'
import type { MatKey, V2, V3 } from './soup.ts'

export const emptySoups = () => Object.fromEntries(MAT_KEYS.map((k) => [k, new Soup()])) as Record<MatKey, Soup>

type Vert = { p: V3; n: V3; uv: V2 }
const mid = (a: Vert, b: Vert): Vert => ({
  p: [(a.p[0] + b.p[0]) / 2, (a.p[1] + b.p[1]) / 2, (a.p[2] + b.p[2]) / 2],
  n: norm([a.n[0] + b.n[0], a.n[1] + b.n[1], a.n[2] + b.n[2]]),
  uv: [(a.uv[0] + b.uv[0]) / 2, (a.uv[1] + b.uv[1]) / 2],
})
/** split a triangle at the midpoint of its longest edge until no edge is longer than L */
function bisect(t: Vert[], L: number, out: Vert[][]) {
  const e = [0, 1, 2].map((i) => { const a = t[i].p, b = t[(i + 1) % 3].p; return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) })
  const m = e.indexOf(Math.max(...e))
  if (e[m] <= L) { out.push(t); return }
  const a = t[m], b = t[(m + 1) % 3], c = t[(m + 2) % 3], h = mid(a, b)
  bisect([a, h, c], L, out); bisect([h, b, c], L, out)
}
export function appendSubdivided(dst: Soup, src: Soup, L: number) {
  for (let i = 0; i < src.pos.length; i += 9) {
    const t: Vert[] = [0, 1, 2].map((k) => ({
      p: src.pos.slice(i + k * 3, i + k * 3 + 3) as V3, n: src.nrm.slice(i + k * 3, i + k * 3 + 3) as V3,
      uv: src.uv.slice((i / 3 + k) * 2, (i / 3 + k) * 2 + 2) as V2,
    }))
    const out: Vert[][] = []
    bisect(t, L, out)
    for (const q of out) dst.tri(q[0].p, q[1].p, q[2].p, q[0].n, q[1].n, q[2].n, q[0].uv, q[1].uv, q[2].uv)
  }
}

export interface FluteOpts { flutes?: number; segments?: number; /** total twist over the shaft, radians (spiral fluting) */ twist?: number }

/** Writes parts into material soups. `L` is the default longest triangle edge after subdivision. */
export class Kit {
  soups: Record<MatKey, Soup>
  L: number
  constructor(L = 0.6, soups = emptySoups()) { this.L = L; this.soups = soups }

  /** any positioned three.js geometry, flat-projected UVs, subdivided */
  add(key: MatKey, g: THREE.BufferGeometry, L = this.L, keepUV = false) {
    const tmp = new Soup()
    addGeometry(tmp, g, keepUV)
    appendSubdivided(this.soups[key], tmp, L)
  }
  /** box centred at (x, y, z) */
  box(key: MatKey, w: number, h: number, d: number, x: number, y: number, z: number, L = this.L) {
    this.add(key, new THREE.BoxGeometry(w, h, d).translate(x, y, z), L)
  }
  /** outline drawn in the XY plane (optionally with holes), extruded `depth` along Z and centred on it, then
   * turned by rotY about the vertical axis and moved to (x, y, z) */
  prism(key: MatKey, pts: Array<[number, number]>, depth: number, x: number, y: number, z: number, opts: { rotY?: number; holes?: Array<Array<[number, number]>>; L?: number } = {}) {
    const shape = new THREE.Shape(pts.map(([px, py]) => new THREE.Vector2(px, py)))
    for (const h of opts.holes ?? []) shape.holes.push(new THREE.Path(h.map(([px, py]) => new THREE.Vector2(px, py))))
    const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: 1 }).translate(0, 0, -depth / 2)
    if (opts.rotY) g.rotateY(opts.rotY)
    g.translate(x, y, z)
    g.deleteAttribute('uv')
    this.add(key, g, opts.L ?? this.L)
  }
  /** surface of revolution about the vertical axis through `at`; profile is [radius, height] pairs, bottom to top */
  lathe(key: MatKey, profile: Array<[number, number]>, seg: number, at: V3) {
    const g = new THREE.LatheGeometry(profile.map(([r, y]) => new THREE.Vector2(r, y)), seg)
    g.translate(at[0], at[1], at[2])
    const p = g.getAttribute('position'), uv = g.getAttribute('uv'), rows = profile.length
    // u from the segment index (no atan2 wrap at the seam), v from height
    const rMax = Math.max(...profile.map(([r]) => r))
    for (let j = 0; j <= seg; j++) for (let k = 0; k < rows; k++) uv.setXY(j * rows + k, (j / seg) * 2 * Math.PI * rMax / TILE, -p.getY(j * rows + k) / TILE)
    const tmp = new Soup()
    addGeometry(tmp, g, true)
    appendSubdivided(this.soups[key], tmp, 1e9)
  }
  /** column shaft with concave flutes, tapering from r0 (at y0) to r1 (at y1); `twist` winds the flutes into a spiral */
  shaft(key: MatKey, at: V3, y0: number, y1: number, r0: number, r1: number, opts: FluteOpts = {}) {
    const F = opts.flutes ?? 20, S = opts.segments ?? 4, twist = opts.twist ?? 0
    const s = this.soups[key]
    const perF = F > 0 ? [0, 0.25, 0.5, 0.75] : [0], depth = F > 0 ? [0, 0.7, 1, 0.7] : [0], N = F > 0 ? F : 24
    const M = N * perF.length
    const ring = (rad: number, phase: number) => {
      const pts: Array<[number, number]> = []
      for (let f = 0; f < N; f++) perF.forEach((q, i) => {
        const a = (f + q) / N * Math.PI * 2 + phase, rr = rad - depth[i] * rad * 0.06
        pts.push([rr * Math.sin(a), rr * Math.cos(a)])
      })
      return pts
    }
    const nAt = (pts: Array<[number, number]>, i: number): V3 => {
      const p = pts[(i - 1 + M) % M], q = pts[(i + 1) % M], c = pts[i]
      const n = norm([q[1] - p[1], 0, -(q[0] - p[0])])
      return n[0] * c[0] + n[2] * c[1] < 0 ? [-n[0], 0, -n[2]] : n
    }
    for (let k = 0; k < S; k++) {
      const t0 = k / S, t1 = (k + 1) / S
      const ya = y0 + (y1 - y0) * t0, yb = y0 + (y1 - y0) * t1
      const A = ring(r0 + (r1 - r0) * t0, twist * t0), B = ring(r0 + (r1 - r0) * t1, twist * t1)
      for (let i = 0; i < M; i++) {
        const j = (i + 1) % M
        const a0: V3 = [at[0] + A[i][0], at[1] + ya, at[2] + A[i][1]], a1: V3 = [at[0] + A[j][0], at[1] + ya, at[2] + A[j][1]]
        const b0: V3 = [at[0] + B[i][0], at[1] + yb, at[2] + B[i][1]], b1: V3 = [at[0] + B[j][0], at[1] + yb, at[2] + B[j][1]]
        const u0 = (i / M) * 2 * Math.PI * r0 / TILE, u1 = ((i + 1) / M) * 2 * Math.PI * r0 / TILE
        s.quad(a0, a1, b1, b0, nAt(A, i), nAt(A, j), nAt(B, j), nAt(B, i),
          [u0, -(at[1] + ya) / TILE], [u1, -(at[1] + ya) / TILE], [u1, -(at[1] + yb) / TILE], [u0, -(at[1] + yb) / TILE])
      }
    }
  }
  /** Attic base, shaft and a bell capital with abacus, standing on (x, y, z); returns nothing, height is `h` overall */
  column(shaftKey: MatKey, trimKey: MatKey, x: number, y: number, z: number, h: number, r: number, opts: FluteOpts = {}) {
    const at: V3 = [x, y, z], baseH = r * 0.75, capH = r * 2.3
    this.box(trimKey, r * 2.9, r * 0.28, r * 2.9, x, y + r * 0.14, z, 1e9)
    this.lathe(trimKey, [[r * 1.38, r * 0.28], [r * 1.45, r * 0.4], [r * 1.38, r * 0.52], [r * 1.18, r * 0.58], [r * 1.22, r * 0.66], [r * 1.02, baseH]], 16, at)
    this.shaft(shaftKey, at, baseH, h - capH, r, r * 0.86, opts)
    // bell of the capital: two swelling leaf zones under a flaring lip, then the abacus
    const c0 = h - capH
    this.lathe(trimKey, [[r * 0.9, c0], [r * 1.02, c0 + capH * 0.06], [r * 1.12, c0 + capH * 0.3], [r * 0.98, c0 + capH * 0.36],
      [r * 1.2, c0 + capH * 0.62], [r * 1.05, c0 + capH * 0.68], [r * 1.5, c0 + capH * 0.88]], 16, at)
    this.box(trimKey, r * 3.1, capH * 0.12, r * 3.1, x, h - capH * 0.06 + y, z, 1e9)
  }
  /** rectangular display plinth: paved top at y = 0 over x0..x1, z0..z1, chamfered limestone sides down to -depth */
  plinth(x0: number, x1: number, z0: number, z1: number, depth: number, L = 1.0) {
    const w = x1 - x0, d = z1 - z0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, ch = Math.min(0.3, depth / 3)
    const top = new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2).translate(cx, 0, cz)
    top.deleteAttribute('uv')
    this.add('paving', top, L)
    // sides as one extruded ring profile per edge would need mitres; a chamfered frustum plus a vertical band is enough
    const ring = (y: number, o: number): V3[] => [[x0 - o, y, z0 - o], [x1 + o, y, z0 - o], [x1 + o, y, z1 + o], [x0 - o, y, z1 + o]]
    const bands: Array<[V3[], V3[]]> = [[ring(0, 0), ring(-ch, ch)], [ring(-ch, ch), ring(-depth, ch)]]
    const tmp = new Soup()
    for (const [a, b] of bands) for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4
      const e1 = [a[j][0] - a[i][0], 0, a[j][2] - a[i][2]], e2 = [b[i][0] - a[i][0], b[i][1] - a[i][1], b[i][2] - a[i][2]]
      let n = norm([e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]])
      // outward = away from the plinth centre
      if (n[0] * ((a[i][0] + a[j][0]) / 2 - cx) + n[2] * ((a[i][2] + a[j][2]) / 2 - cz) < 0) n = [-n[0], -n[1], -n[2]]
      const tl = Math.hypot(n[0], n[2]) || 1, tx = -n[2] / tl, tz = n[0] / tl
      const uv = (p: V3): V2 => [(p[0] * tx + p[2] * tz) / TILE, -p[1] / TILE]
      tmp.quad(a[i], a[j], b[j], b[i], n, n, n, n, uv(a[i]), uv(a[j]), uv(b[j]), uv(b[i]))
    }
    appendSubdivided(this.soups.limestone, tmp, L)
  }
  /** turn the whole model half a turn about the vertical axis (the AR viewer opens looking at -Z) */
  faceViewer() {
    for (const k of MAT_KEYS) {
      const s = this.soups[k]
      for (let i = 0; i < s.pos.length; i += 3) { s.pos[i] = -s.pos[i]; s.pos[i + 2] = -s.pos[i + 2]; s.nrm[i] = -s.nrm[i]; s.nrm[i + 2] = -s.nrm[i + 2] }
    }
  }
}
