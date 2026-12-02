import * as THREE from 'three'
import { Building, arch, column, combine, gable, sector, type Placement } from '../materials'
import { createFoliageMaterial } from './vegetation'

/** Extrude an outline drawn in the XY plane into a prism centred on Z. */
function prism(points: Array<[number, number]>, depth: number) {
  const s = new THREE.Shape()
  points.forEach(([x, y], i) => (i === 0 ? s.moveTo(x, y) : s.lineTo(x, y)))
  s.closePath()
  return combine([new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false }).translate(0, 0, -depth / 2)])
}
/** Half of a broken pediment: a raking cornice rising from the outer corner (x = 0) towards the centre (x = dir * w). */
function halfPediment(w: number, rise: number, depth: number, dir: 1 | -1) {
  return prism(dir === 1 ? [[0, 0], [w, 0], [w, rise]] : [[0, 0], [-w, rise], [-w, 0]], depth)
}
/** Curved (segmental) pediment: a circular segment of the given chord and rise. */
function segmentalPediment(w: number, rise: number, depth: number) {
  const r = (w * w / 4 + rise * rise) / (2 * rise), half = Math.asin(Math.min(1, w / 2 / r)), pts: Array<[number, number]> = []
  for (let i = 0; i <= 12; i++) { const a = -half + (2 * half * i) / 12; pts.push([r * Math.sin(a), r * Math.cos(a) - (r - rise)]) }
  return prism(pts.reverse(), depth)
}
/** Pediment whose entablature is carried up over the central bay as an arch (the "Syrian" arch): outline of a
 * triangular gable on a flat band, with a semicircular opening of radius `r` rising from the column tops. */
function arcuatedPediment(w: number, band: number, rise: number, r: number, depth: number) {
  const pts: Array<[number, number]> = [[-w / 2, 0], [-r, 0]]
  for (let i = 1; i < 12; i++) { const a = Math.PI - (Math.PI * i) / 12; pts.push([r * Math.cos(a), r * Math.sin(a)]) }
  pts.push([r, 0], [w / 2, 0], [w / 2, band], [0, band + rise], [-w / 2, band])
  return prism(pts.reverse(), depth)
}
/** Draped standing figure for a statue niche: tapered body, shoulders and head on a moulded base. */
function statue(b: Building, x: number, y: number, z: number, h = 2) {
  b.box('marble', 0.7, 0.3, 0.6, x, y + 0.15, z)
  b.add('marble', new THREE.CylinderGeometry(0.2, 0.3, h * 0.72, 8), { x, y: y + 0.3 + h * 0.36, z })
  b.box('marble', 0.62, h * 0.12, 0.3, x, y + 0.3 + h * 0.76, z)
  b.add('marble', new THREE.SphereGeometry(h * 0.085, 8, 6), { x, y: y + 0.3 + h * 0.9, z })
}

export interface TetrapylonOptions {
  /** Overall plan width of the square of sixteen columns. */
  span?: number
  columnHeight?: number
}

/**
 * Monumental sixteen-column gateway: four rows of four columns on pedestals forming two columnar screens, with a
 * wider central passage along Z. Each outer front carries a broken pediment; the inner rows carry the entablature
 * over the passage as an arch (lunette).
 */
export function createTetrapylon(opts: TetrapylonOptions = {}): THREE.Group {
  const span = Math.max(8, opts.span ?? 12.5)
  const colH = Math.max(3, opts.columnHeight ?? 7.4)
  const k = span / 12.5
  const b = new Building('Tetrapylon')

  const xs = [-5.0 * k, -1.9 * k, 1.9 * k, 5.0 * k]
  const zs = [-5.2 * k, -2.0 * k, 2.0 * k, 5.2 * k]
  const stepH = 0.3, pedH = 1.4, r = 0.42 * k
  const colBase = stepH + pedH, colTop = colBase + colH, entH = 1.1

  b.foundation(span + 2.4, span + 2.4)
  b.box('travertine', span + 2.4, stepH, span + 2.4, 0, stepH / 2, 0)
  const cols: Placement[] = []
  for (const x of xs) for (const z of zs) {
    b.box('marble', 1.25 * k, pedH, 1.25 * k, x, stepH + pedH / 2, z)
    b.box('marble', 1.45 * k, 0.16, 1.45 * k, x, stepH + pedH - 0.08, z)
    cols.push({ x, y: colBase, z })
  }
  b.repeated('marble', column(colH, r), cols)

  const bayW = xs[3] - xs[2], bayC = (xs[3] + xs[2]) / 2, passW = xs[2] - xs[1]
  for (const sz of [-1, 1] as const) {
    const zOut = sz * zs[3], zIn = sz * zs[2], zMid = (zOut + zIn) / 2, deep = zs[3] - zs[2]
    for (const sx of [-1, 1] as const) {
      // entablature block over each side bay, tying the outer and inner rows into one pylon
      b.box('marble', bayW + 1.3 * k, entH, deep + 1.3 * k, sx * bayC, colTop + entH / 2, zMid)
      b.box('marble', bayW + 1.7 * k, 0.28, deep + 1.7 * k, sx * bayC, colTop + entH + 0.14, zMid)
      // broken pediment: the two halves rise towards the open centre and stop short of it
      b.add('marble', halfPediment(bayW + 1.5 * k, 2.1 * k, 1.1 * k, sx === 1 ? -1 : 1),
        { x: sx * (xs[3] + 0.75 * k), y: colTop + entH + 0.28, z: zOut })
    }
    // arcuated lintel over the passage on the inner row
    b.add('marble', arch(passW - 1.0 * k, (passW - 1.0 * k) / 2, 1.0 * k, 0.5 * k), { x: 0, y: colTop, z: zIn })
  }
  return b.finish()
}

export interface StadiumOptions {
  length?: number
  width?: number
  /** Height of the top seating tier above the track. */
  height?: number
  tiers?: number
  /** Clear width of the running track between the seating banks. */
  trackWidth?: number
}

/**
 * Stadium closed at both ends (double sphendone): straight seating banks along X joined by semicircular ends
 * around a sand track, a low podium wall, and a vaulted entrance tunnel with an arched portal on the axis of each end.
 */
export function createStadium(opts: StadiumOptions = {}): THREE.Group {
  const totalLen = Math.max(120, opts.length ?? 260)
  const totalW = Math.max(36, opts.width ?? 58)
  const wallH = Math.max(4, opts.height ?? 9)
  const tiers = Math.max(5, Math.min(30, Math.round(opts.tiers ?? 22)))

  const b = new Building('Stadium')
  const outerR = totalW / 2
  const innerR = Math.min(outerR - 6, Math.max(8, (opts.trackWidth ?? totalW * 0.5) / 2))
  const straightLen = Math.max(40, totalLen - 2 * outerR)
  const halfStraight = straightLen / 2
  const gate = 2.4 // half-width of the axial entrance tunnels
  const vault = Math.min(4.4, wallH * 0.55) // soffit height of the tunnel vault

  // earth-backed substructure and the sand track (straight run plus the two rounded ends)
  b.box('limestone', straightLen, 3.0, totalW + 2, 0, -1.5, 0)
  for (const [start, x] of [[0, halfStraight], [Math.PI, -halfStraight]] as const) {
    b.add('limestone', sector(0, outerR + 1, 3.0, start, Math.PI, 24), { x, y: -3, z: 0 })
    b.add('ground', sector(0, innerR, 0.3, start, Math.PI, 20), { x, y: 0, z: 0 })
  }
  b.box('ground', straightLen, 0.3, innerR * 2, 0, 0.15, 0)

  const stepR = (outerR - innerR) / tiers
  const stepH = (wallH - 1.2) / tiers
  for (let i = 0; i < tiers; i++) {
    const r0 = innerR + i * stepR, r1 = r0 + stepR + 0.05
    const h = 1.2 + (i + 1) * stepH // the first tier sits on a 1.2 m podium wall above the track
    for (const s of [-1, 1]) b.box('marble', straightLen, h, stepR + 0.05, 0, h / 2, s * (r0 + stepR / 2))
    // the ends are split either side of the entrance tunnel
    const gap = Math.asin(Math.min(0.9, gate / r0))
    for (const [mid, x] of [[Math.PI / 2, halfStraight], [Math.PI * 1.5, -halfStraight]] as const) {
      b.add('marble', sector(r0, r1, h, mid - Math.PI / 2, Math.PI / 2 - gap, 10), { x, y: 0, z: 0 })
      b.add('marble', sector(r0, r1, h, mid + gap, Math.PI / 2 - gap, 10), { x, y: 0, z: 0 })
      // above head height the seats run on over the tunnel vault
      if (h > vault + 0.3) b.box('marble', stepR + 0.05, h - vault, gate * 2 + 0.2, x + Math.sign(x) * (r0 + stepR / 2), (h + vault) / 2, 0)
    }
  }

  // outer retaining wall
  const rimH = wallH + 1.2
  for (const s of [-1, 1]) b.box('travertine', straightLen, rimH, 1.2, 0, rimH / 2, s * (outerR + 0.6))
  const rimGap = Math.asin(gate / outerR)
  for (const [mid, x] of [[Math.PI / 2, halfStraight], [Math.PI * 1.5, -halfStraight]] as const) {
    b.add('travertine', sector(outerR, outerR + 1.2, rimH, mid - Math.PI / 2, Math.PI / 2 - rimGap, 12), { x, y: 0, z: 0 })
    b.add('travertine', sector(outerR, outerR + 1.2, rimH, mid + rimGap, Math.PI / 2 - rimGap, 12), { x, y: 0, z: 0 })
  }
  // entrance tunnels: flanking walls through the bank, a vault slab carrying the upper seats, and arched portals
  const bank = outerR - innerR
  for (const s of [-1, 1]) {
    for (let q = 0; q < 4; q++) {
      // flank walls step up with the seating so they never stand proud of the lower tiers
      const wh = 1.2 + ((q + 1) / 4) * (wallH - 1.2) + 0.5, wx = s * (halfStraight + innerR + (q + 0.5) * bank / 4)
      for (const side of [-1, 1]) b.box('travertine', bank / 4 + 0.05, wh, 0.7, wx, wh / 2, side * (gate + 0.35))
    }
    b.add('travertine', arch(gate * 2 - 0.6, vault - 0.2, 1.6, 0.9), { x: s * (halfStraight + outerR + 0.6), y: 0, z: 0, ry: Math.PI / 2 })
    b.add('marble', arch(gate * 2 - 0.6, Math.min(2.6, vault - 0.4), 0.8, 0.5), { x: s * (halfStraight + innerR - 0.2), y: 0, z: 0, ry: Math.PI / 2 })
  }
  return b.finish()
}

export interface SebasteionOptions {
  /** Length of the processional way between the propylon and the temple steps. */
  length?: number
  /** Clear width of the paved way between the two porticoes. */
  wayWidth?: number
  storeyHeight?: number
  /** Depth of each portico building behind its columnar facade. */
  porticoDepth?: number
}

/**
 * Imperial-cult complex: a narrow paved way along Z between two facing three-storey porticoes (superposed
 * orders with relief panels between the columns of the upper storeys), entered through a two-storey columnar
 * propylon at -Z and closed by a prostyle temple on a high podium at +Z.
 */
export function createSebasteion(opts: SebasteionOptions = {}): THREE.Group {
  const len = Math.max(30, opts.length ?? 90)
  const way = Math.max(8, opts.wayWidth ?? 14)
  const sh = Math.max(3, opts.storeyHeight ?? 4)
  const pd = Math.max(3, opts.porticoDepth ?? 5)
  const b = new Building('Sebasteion')
  const totalW = way + 2 * pd, templeD = 14, propD = 4
  const z0 = -len / 2, z1 = len / 2 // ends of the way

  b.box('limestone', totalW + 2, 3.15, len + templeD + propD + 2, 0, -1.425, (templeD - propD) / 2)
  b.box('marble', way, 0.16, len, 0, 0.08, 0)

  // the two portico buildings
  const bays = Math.max(4, Math.round(len / 3)), pitch = len / bays
  const cols: Placement[][] = [[], [], []]
  for (const sx of [-1, 1]) {
    const faceX = sx * (way / 2), backX = sx * (way / 2 + pd / 2 + 0.5)
    b.box('marble', pd - 1, sh * 3 + 0.4, len, backX, (sh * 3 + 0.4) / 2, 0)
    b.box('roofTile', pd + 0.6, 0.35, len + 0.6, sx * (way / 2 + pd / 2), sh * 3 + 0.58, 0)
    for (let s = 0; s < 3; s++) {
      const y = s * sh
      // stylobate ledge and entablature of each storey
      b.box('marble', 1.3, 0.3, len, faceX + sx * 0.55, y + 0.15, 0)
      b.box('marble', 1.5, 0.5, len, faceX + sx * 0.6, y + sh - 0.25, 0)
      for (let i = 0; i <= bays; i++) cols[s].push({ x: faceX + sx * 0.5, y: y + 0.3, z: z0 + i * pitch })
      if (s === 0) continue
      // relief panels fill the intercolumniations of the two upper storeys
      for (let i = 0; i < bays; i++)
        b.box('marble', 0.16, sh - 1.5, pitch - 0.9, faceX + sx * 0.95, y + 0.3 + (sh - 0.8) / 2, z0 + (i + 0.5) * pitch)
    }
  }
  // superposed orders: stouter below, slimmer above
  cols.forEach((c, s) => b.repeated('marble', column(sh - 0.8, 0.3 - s * 0.03), c))

  // two-storey propylon across the entrance: paired columns in aediculae, the central passage left open
  const pz = z0 - propD / 2, pxs = [-way / 2 + 0.6, -way / 4 - 0.4, -way / 4 + 1.0, way / 4 - 1.0, way / 4 + 0.4, way / 2 - 0.6]
  const pcols: Placement[] = []
  for (let s = 0; s < 2; s++) {
    const y = 0.4 + s * (sh + 0.9)
    for (const x of pxs) for (const dz of [-1.2, 1.2]) pcols.push({ x, y, z: pz + dz })
    for (const [xa, xb] of [[pxs[1], pxs[2]], [pxs[3], pxs[4]]])
      b.box('marble', xb - xa + 1.1, 0.9, propD, (xa + xb) / 2, y + sh + 0.45, pz)
    b.box('marble', 1.1, 0.9, propD, pxs[0], y + sh + 0.45, pz)
    b.box('marble', 1.1, 0.9, propD, pxs[5], y + sh + 0.45, pz)
  }
  b.box('marble', way + 0.6, 0.4, propD + 0.6, 0, 0.2, pz)
  b.repeated('marble', column(sh, 0.3), pcols)
  const propTop = 0.4 + 2 * (sh + 0.9)
  for (const sx of [-1, 1] as const)
    b.add('marble', halfPediment(way / 4 + 1.4, 1.6, propD - 0.6, sx === 1 ? -1 : 1), { x: sx * (way / 2 + 0.2), y: propTop, z: pz })

  // temple at the far end: high podium, axial stair, six-column prostyle porch, cella and tiled gable roof
  const tw = way - 2, podium = 3.2, tz = z1 + templeD / 2, tColH = 7.5
  b.box('marble', tw, podium, templeD, 0, podium / 2, tz)
  const steps = 14
  for (let i = 0; i < steps; i++) {
    const h = (podium * (steps - i)) / steps
    b.box('marble', tw - 2.4, h, 0.36, 0, h / 2, z1 - 0.18 - i * 0.36)
  }
  const tcols: Placement[] = []
  for (let i = 0; i < 6; i++) tcols.push({ x: -tw / 2 + 0.7 + (i * (tw - 1.4)) / 5, y: podium, z: z1 + 0.9 })
  b.repeated('marble', column(tColH, 0.42), tcols)
  b.box('marble', tw - 1.2, tColH, templeD - 5, 0, podium + tColH / 2, tz + 2.2)
  b.box('dark', 2.2, 4.6, 0.2, 0, podium + 2.3, tz + 2.2 - (templeD - 5) / 2 - 0.06)
  b.box('marble', tw, 1.0, templeD - 0.4, 0, podium + tColH + 0.5, tz)
  b.add('marble', gable(tw, 2.2, 0.6), { x: 0, y: podium + tColH + 1.0, z: z1 + 0.5 })
  b.add('roofTile', gable(tw + 0.3, 2.25, templeD - 1.2), { x: 0, y: podium + tColH + 1.0, z: tz + 0.5 })
  return b.finish()
}

export interface PoolAgoraOptions {
  length?: number
  width?: number
  poolLength?: number
  poolWidth?: number
  columnHeight?: number
  porticoDepth?: number
  /** Trees planted in a row down each side of the pool; 0 leaves the square unplanted. */
  trees?: number
  /** Close the +X end with a two-storey columnar gate facade. */
  gate?: boolean
}

let palmFoliage: THREE.MeshStandardMaterial | undefined
let palmBark: THREE.MeshStandardMaterial | undefined
/** One palm: ringed trunk plus a crown of drooping frond cards. */
function palmParts(h: number) {
  const trunk = new THREE.CylinderGeometry(0.16, 0.26, h, 7).translate(0, h / 2, 0)
  const fronds: THREE.BufferGeometry[] = []
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2, droop = i % 2 ? 0.35 : -0.45
    fronds.push(new THREE.PlaneGeometry(0.9, 3.4).translate(0, 1.7, 0).rotateX(Math.PI / 2 + droop).rotateY(a).translate(0, h, 0))
  }
  return { trunk, fronds }
}

/**
 * Colonnaded public square (long axis X) laid out as an urban park: Ionic porticoes down both long sides and across
 * the -X end, a long ornamental pool with rounded ends in the middle, and a row of palms on either side of the water.
 */
export function createPoolAgora(opts: PoolAgoraOptions = {}): THREE.Group {
  const len = Math.max(60, opts.length ?? 215)
  const wid = Math.max(30, opts.width ?? 69)
  const pw = Math.min(wid - 24, Math.max(6, opts.poolWidth ?? 30))
  const pl = Math.min(len - 20, Math.max(pw + 4, opts.poolLength ?? 170))
  const ch = Math.max(3, opts.columnHeight ?? 6)
  const pd = Math.max(3, opts.porticoDepth ?? 7)
  const trees = Math.max(0, Math.round(opts.trees ?? 14))
  const b = new Building('Pool agora')

  b.box('limestone', len, 6.0, wid, 0, -3.0, 0)
  b.box('ground', len, 0.12, wid, 0, 0.06, 0)

  // porticoes: back wall, stylobate, colonnade, architrave and a lean-to tiled roof
  const cols: Placement[] = []
  const portico = (cx: number, cz: number, run: number, alongX: boolean, inward: 1 | -1) => {
    const off = (d: number): [number, number] => (alongX ? [cx, cz + inward * d] : [cx + inward * d, cz])
    const dim = (l: number, t: number): [number, number] => (alongX ? [l, t] : [t, l])
    const wall = off(-pd / 2 + 0.4), front = off(pd / 2 - 0.5), mid = off(0)
    b.box('marble', dim(run, 0.8)[0], ch + 1.6, dim(run, 0.8)[1], wall[0], (ch + 1.6) / 2, wall[1])
    b.box('marble', dim(run, pd)[0], 0.3, dim(run, pd)[1], mid[0], 0.15, mid[1])
    b.box('marble', dim(run, 1.0)[0], 0.8, dim(run, 1.0)[1], front[0], 0.3 + ch + 0.4, front[1])
    b.box('roofTile', dim(run, pd + 0.6)[0], 0.3, dim(run, pd + 0.6)[1], mid[0], ch + 1.45, mid[1])
    const n = Math.max(2, Math.round(run / 3.2))
    for (let i = 0; i <= n; i++) {
      const t = -run / 2 + 0.6 + (i * (run - 1.2)) / n
      cols.push(alongX ? { x: cx + t, y: 0.3, z: front[1] } : { x: front[0], y: 0.3, z: cz + t })
    }
  }
  portico(0, -wid / 2 + pd / 2, len, true, 1)
  portico(0, wid / 2 - pd / 2, len, true, -1)
  portico(-len / 2 + pd / 2, 0, wid - 2 * pd, false, 1)
  b.repeated('marble', column(ch, 0.36), cols)

  if (opts.gate !== false) {
    // +X end: two-storey gate facade of paired columns on a tall base, with three passages
    const gx = len / 2 - 1.6, gh = ch + 1
    b.box('marble', 1.6, gh * 2 + 2.4, wid - 2 * pd, gx + 1.0, (gh * 2 + 2.4) / 2, 0)
    for (const dz of [-wid * 0.18, 0, wid * 0.18]) b.box('dark', 0.3, 5.2, 3.4, gx + 0.2, 2.6, dz)
    const gcols: Placement[] = []
    const n = 8
    for (let s = 0; s < 2; s++) {
      const y = 1.2 + s * (gh + 1.1)
      b.box('marble', 2.2, 1.0, wid - 2 * pd, gx - 0.3, y + gh + 0.5, 0)
      for (let i = 0; i < n; i++) {
        const z = -(wid - 2 * pd) / 2 + 2.2 + (i * (wid - 2 * pd - 4.4)) / (n - 1)
        gcols.push({ x: gx - 0.8, y, z })
      }
    }
    b.box('marble', 3.0, 1.2, wid - 2 * pd, gx - 0.3, 0.6, 0)
    b.repeated('marble', column(gh, 0.36), gcols)
  }

  // ornamental pool: straight run with semicircular ends, raised marble kerb, water just below the rim
  const pr = pw / 2, straight = pl - pw
  b.box('marble', straight, 0.55, 0.9, 0, 0.275, pr + 0.45)
  b.box('marble', straight, 0.55, 0.9, 0, 0.275, -pr - 0.45)
  b.box('water', straight, 0.34, pw, 0, 0.21, 0)
  for (const [start, x] of [[0, straight / 2], [Math.PI, -straight / 2]] as const) {
    b.add('marble', sector(pr, pr + 0.9, 0.55, start, Math.PI, 24), { x, y: 0, z: 0 })
    b.add('water', sector(0, pr, 0.34, start, Math.PI, 24), { x, y: 0.04, z: 0 })
  }
  const group = b.finish()

  if (trees > 0) {
    const trunks: THREE.BufferGeometry[] = [], fronds: THREE.BufferGeometry[] = []
    const rowZ = pr + (wid / 2 - pd - pr) / 2
    for (const sz of [-1, 1]) for (let i = 0; i < trees; i++) {
      const x = -pl / 2 + (pl * (i + 0.5)) / trees, h = 7 + ((i * 7 + (sz > 0 ? 3 : 0)) % 5) * 0.5
      const p = palmParts(h)
      trunks.push(p.trunk.translate(x, 0.1, sz * rowZ))
      for (const f of p.fronds) fronds.push(f.translate(x, 0.1, sz * rowZ))
    }
    const tint = (g: THREE.BufferGeometry, v: number) => {
      g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(g.getAttribute('position').count * 3).fill(v), 3))
      return g
    }
    const trunkMesh = new THREE.Mesh(tint(combine(trunks), 1), (palmBark ??= new THREE.MeshStandardMaterial({ color: '#6f5a43', roughness: 0.95, vertexColors: true })))
    trunkMesh.name = 'palm-trunks'
    const frondMesh = new THREE.Mesh(tint(combine(fronds), 1), (palmFoliage ??= createFoliageMaterial('#5f7d3a')))
    frondMesh.name = 'palm-fronds'
    group.add(trunkMesh, frondMesh)
  }
  return group
}

export interface CelsusLibraryOptions {
  width?: number
  depth?: number
  height?: number
}

/**
 * Library with a two-storey aedicular marble facade facing +Z: nine-step stair across the full front, four lower
 * aediculae of paired columns framing statue niches between three doorways, and an upper storey whose three
 * aediculae bridge the doors below (curved – triangular – curved pediments) in front of three windows; reading
 * hall behind.
 */
export function createCelsusLibrary(opts: CelsusLibraryOptions = {}): THREE.Group {
  const w = Math.max(12, opts.width ?? 21)
  const d = Math.max(8, opts.depth ?? 16)
  const h = Math.max(10, opts.height ?? 16.5)
  const b = new Building('Library of Celsus')
  const k = w / 21

  const podiumH = 2.4
  const lowerH = (h - podiumH) * 0.52, upperH = (h - podiumH) * 0.48
  const wallZ = d / 2 - 2.0 // front face of the facade wall
  const colZ = wallZ + 1.25

  b.foundation(w + 4, d + 7.2)
  b.box('travertine', w + 1.0, podiumH, d, 0, podiumH / 2, 0)
  // nine steps across the whole facade
  const steps = 9, tread = 0.4
  for (let i = 0; i < steps; i++) {
    const sh = (podiumH * (steps - i)) / steps
    b.box('marble', w + 1.0, sh, tread, 0, sh / 2, d / 2 + tread / 2 + i * tread)
  }

  // reading hall
  const hallD = d - 2.6, hallH = lowerH + upperH - 0.6, hallZ = wallZ - 0.5 - hallD / 2
  b.box('limestone', w - 1.2, hallH, hallD, 0, podiumH + hallH / 2, hallZ)
  b.box('roofTile', w - 0.6, 0.45, hallD + 0.5, 0, podiumH + hallH + 0.22, hallZ)

  // facade wall, with doors, niches and windows set into it
  const fullH = lowerH + upperH
  b.box('marble', w, fullH, 1.0, 0, podiumH + fullH / 2, wallZ - 0.5)
  const doorX = [-5.6 * k, 0, 5.6 * k], aedX = [-8.4 * k, -2.8 * k, 2.8 * k, 8.4 * k]
  doorX.forEach((x, i) => {
    const dw = (i === 1 ? 2.6 : 2.0) * k, dh = i === 1 ? lowerH * 0.72 : lowerH * 0.6
    b.box('dark', dw, dh, 0.16, x, podiumH + dh / 2, wallZ + 0.04)
    b.box('marble', dw + 0.7, 0.4, 0.36, x, podiumH + dh + 0.2, wallZ + 0.12)
    for (const s of [-1, 1]) b.box('marble', 0.3, dh, 0.3, x + s * (dw / 2 + 0.15), podiumH + dh / 2, wallZ + 0.1)
    // window above each door
    const wy = podiumH + lowerH + 1.7
    b.box('dark', dw * 0.8, upperH * 0.42, 0.16, x, wy + upperH * 0.21, wallZ + 0.04)
    b.box('marble', dw * 0.8 + 0.5, 0.3, 0.3, x, wy + upperH * 0.42 + 0.15, wallZ + 0.1)
  })
  const pedestal = 1.0, lowColH = lowerH - pedestal - 0.9
  for (const x of aedX) {
    b.add('marble', arch(1.3 * k, 2.9, 0.4, 0.28), { x, y: podiumH + pedestal + 0.2, z: wallZ + 0.15 })
    b.box('dark', 1.3 * k, 2.6, 0.1, x, podiumH + pedestal + 1.5, wallZ + 0.02)
    statue(b, x, podiumH + pedestal + 0.2, wallZ + 0.35, 2.0)
  }

  // lower order: eight columns on pedestals in four projecting pairs
  const half = 1.0 * k
  const colX = aedX.flatMap((x) => [x - half, x + half])
  const lower: Placement[] = []
  for (const x of colX) {
    b.box('marble', 1.0, pedestal, 1.0, x, podiumH + pedestal / 2, colZ)
    lower.push({ x, y: podiumH + pedestal, z: colZ })
  }
  b.repeated('marble', column(lowColH, 0.36), lower)
  const entY = podiumH + pedestal + lowColH
  for (const x of aedX) b.box('marble', half * 2 + 1.3, 0.9, 2.3, x, entY + 0.45, colZ - 0.5)
  b.box('marble', w + 0.4, 0.9, 0.5, 0, entY + 0.45, wallZ + 0.25)

  // upper order: the same eight axes, regrouped so each aedicula spans a doorway
  const upBase = entY + 0.9, upColH = upperH - 2.6
  const upper: Placement[] = colX.map((x) => ({ x, y: upBase, z: colZ - 0.1 }))
  b.repeated('marble', column(upColH, 0.3), upper)
  const upEnt = upBase + upColH
  const bridge = (xa: number, xb: number, kind: 'tri' | 'curved' | 'none') => {
    const cx = (xa + xb) / 2, span = xb - xa + 1.2
    b.box('marble', span, 0.75, 2.1, cx, upEnt + 0.375, colZ - 0.55)
    if (kind === 'tri') b.add('marble', gable(span + 0.3, 1.5, 2.0), { x: cx, y: upEnt + 0.75, z: colZ - 0.55 })
    if (kind === 'curved') b.add('marble', segmentalPediment(span + 0.3, 1.2, 2.0), { x: cx, y: upEnt + 0.75, z: colZ - 0.55 })
  }
  bridge(colX[1], colX[2], 'curved')
  bridge(colX[3], colX[4], 'tri')
  bridge(colX[5], colX[6], 'curved')
  bridge(colX[0], colX[0], 'none')
  bridge(colX[7], colX[7], 'none')
  b.box('marble', w + 0.4, 0.6, 0.6, 0, upEnt + 0.3, wallZ + 0.3)
  return b.finish()
}

export interface ArcuatedTempleOptions {
  width?: number
  depth?: number
  columnHeight?: number
}

/**
 * Small street-side temple facing +Z: a four-support porch (corner piers, two columns between) whose entablature
 * rises over the central bay as a Syrian arch inside the pediment, and a single cella entered by a door under a
 * semicircular relief lunette.
 */
export function createArcuatedTemple(opts: ArcuatedTempleOptions = {}): THREE.Group {
  const w = Math.max(5, opts.width ?? 10)
  const d = Math.max(5, opts.depth ?? 10)
  const colH = Math.max(3, opts.columnHeight ?? 5.2)
  const b = new Building('Arcuated temple')
  const base = 0.9, porchZ = d / 2 - 0.8, cellaD = d * 0.55, cellaZ = -d / 2 + cellaD / 2

  b.foundation(w + 2, d + 3)
  for (let i = 0; i < 4; i++) {
    const sh = (base * (4 - i)) / 4
    b.box('marble', w + 0.6, sh, 0.34, 0, sh / 2, d / 2 + 0.17 + i * 0.34)
  }
  b.box('marble', w + 0.6, base, d, 0, base / 2, 0)

  const span = w * 0.32, pierX = w / 2 - 0.55
  b.repeated('marble', column(colH, 0.34), [-span / 2, span / 2].map((x) => ({ x, y: base, z: porchZ })))
  for (const s of [-1, 1]) b.box('marble', 0.8, colH, 0.8, s * pierX, base + colH / 2, porchZ)
  const top = base + colH
  b.add('marble', arcuatedPediment(w + 0.4, 0.8, w * 0.2, span / 2 - 0.1, 0.9), { x: 0, y: top, z: porchZ })
  // side architraves from the porch back to the cella
  for (const s of [-1, 1]) b.box('marble', 0.8, 0.8, porchZ - (cellaZ + cellaD / 2), s * pierX, top + 0.4, (porchZ + cellaZ + cellaD / 2) / 2)

  b.box('marble', w - 0.4, colH + 0.8, cellaD, 0, base + (colH + 0.8) / 2, cellaZ)
  const doorH = colH * 0.62, fz = cellaZ + cellaD / 2
  b.box('dark', 1.9, doorH, 0.14, 0, base + doorH / 2, fz + 0.03)
  b.box('marble', 2.9, 0.35, 0.3, 0, base + doorH + 0.18, fz + 0.1)
  b.add('marble', arch(2.0, 1.0, 0.3, 0.3), { x: 0, y: base + doorH + 0.35, z: fz + 0.1 })
  b.box('marble', 2.0, 1.0, 0.12, 0, base + doorH + 0.85, fz + 0.02)
  b.add('roofTile', gable(w + 0.2, w * 0.2, porchZ - cellaZ + cellaD / 2 - 0.5), { x: 0, y: top + 0.8, z: (porchZ - 0.5 + cellaZ - cellaD / 2) / 2 })
  return b.finish()
}

export interface TerraceHousesOptions {
  /** Extent across the slope (X). */
  width?: number
  /** Extent up the slope (Z); the lowest terrace is at +Z. */
  depth?: number
  /** Total height gained from the front (+Z) edge to the back (-Z) edge. */
  rise?: number
  terraces?: number
}

/**
 * Hillside insula of peristyle houses on stepped terraces: the block climbs from the street front (+Z) towards -Z,
 * each terrace on its own retaining wall and carrying two courtyard houses; stepped alleys flank the block.
 * The local origin is the ground at the centre of the block, so terraces run from -rise/2 to +rise/2.
 */
export function createTerraceHouses(opts: TerraceHousesOptions = {}): THREE.Group {
  const w = Math.max(20, opts.width ?? 50)
  const d = Math.max(20, opts.depth ?? 90)
  const rise = Math.max(0, opts.rise ?? 20)
  const n = Math.max(2, Math.min(6, Math.round(opts.terraces ?? 3)))
  const b = new Building('Terrace houses')
  const alley = 3, td = d / n, hw = (w - 2 * alley) / 2
  const cols: Placement[] = []

  for (let t = 0; t < n; t++) {
    const zc = d / 2 - (t + 0.5) * td
    const floor = rise * ((t + 0.5) / n - 0.5)
    // retaining wall and terrace fill, carried well below the slope
    const depthBelow = rise / n + 4
    b.box('limestone', w - 2 * alley, depthBelow, td, 0, floor - depthBelow / 2, zc)
    for (const sx of [-1, 1]) {
      const cx = sx * hw / 2
      const lw = hw - 0.8, ld = td - 0.8, wing = Math.min(5.5, lw * 0.28)
      const courtW = lw - 2 * wing, courtD = ld - 2 * wing
      b.box('travertine', courtW, 0.12, courtD, cx, floor + 0.06, zc)
      // uphill range is two storeys, the others one
      const ranges: Array<[number, number, number, number, number]> = [
        [cx, zc - ld / 2 + wing / 2, lw, wing, 7.2],
        [cx, zc + ld / 2 - wing / 2, lw, wing, 3.8],
        [cx - lw / 2 + wing / 2, zc, wing, courtD, 3.8],
        [cx + lw / 2 - wing / 2, zc, wing, courtD, 3.8],
      ]
      for (const [x, z, bw, bd, bh] of ranges) {
        b.box('plaster', bw, bh, bd, x, floor + bh / 2, z)
        b.box('roofTile', bw + 0.5, 0.3, bd + 0.5, x, floor + bh + 0.15, z)
      }
      // peristyle: columns round the court
      const nx = Math.max(2, Math.round(courtW / 2.6)), nz = Math.max(2, Math.round(courtD / 2.6))
      for (let i = 0; i <= nx; i++) for (const s of [-1, 1])
        cols.push({ x: cx - courtW / 2 + 0.5 + (i * (courtW - 1)) / nx, y: floor + 0.12, z: zc + s * (courtD / 2 - 0.5) })
      for (let j = 1; j < nz; j++) for (const s of [-1, 1])
        cols.push({ x: cx + s * (courtW / 2 - 0.5), y: floor + 0.12, z: zc - courtD / 2 + 0.5 + (j * (courtD - 1)) / nz })
    }
  }
  b.repeated('marble', column(3.3, 0.2), cols)

  // stepped alleys either side, following the slope
  const stepN = Math.max(8, Math.round(d / 1.6))
  for (let i = 0; i < stepN; i++) {
    const z = d / 2 - ((i + 0.5) * d) / stepN
    const y = rise * ((i + 0.5) / stepN - 0.5)
    for (const sx of [-1, 1]) b.box('travertine', alley, 3.2, d / stepN + 0.05, sx * (w / 2 - alley / 2), y - 1.6, z)
  }
  return b.finish()
}
