/** AR build of the Library of Celsus at Ephesus: nine-step stair and podium, two-storey aedicular marble facade
 * (four lower aediculae of paired columns framing statue niches between three doorways; three upper aediculae
 * bridging the doors with curved – triangular – curved pediments in front of three windows) and the reading
 * hall behind as plain massing. Stands on a paved display plinth.
 *
 * Plan and heights follow the live generator (createCelsusLibrary in src/scene/generators/monuments.ts, keep in
 * sync) at the pack's builderOpts (21 m wide, 16 m deep, 16.5 m high). This is an illustrative reconstruction:
 * capitals, the carved door frames and the four Virtue statues are reduced to simple forms, the hall has no
 * apse or interior fittings, and the facade's optical curvature is not modelled.
 * All coordinates are metres; the facade is built towards +Z and turned to face the viewer at the end. */
import { RECIPES, TILE, rowHeightsUniform } from './textures.ts'
import type { Recipe } from './textures.ts'
import { Kit } from './parts.ts'
import type { MatKey } from './soup.ts'

/** Stone slots for this model. The keys are the exporter's four material buckets, not the stone names:
 *  marble     — white marble with grey banding of Proconnesian type (facade wall, stair, entablatures, pediments)
 *  travertine — white marble with purple veining of Pavonazzetto type, cut as monolithic shafts (columns), after
 *               docs/research/multi-city-assets.md §1
 *  limestone  — plain ashlar for the reading-hall massing, podium and plinth sides
 *  paving     — marble street slabs (display plinth, hall roof) */
export const CELSUS_RECIPES: Record<MatKey, Recipe> = {
  ...RECIPES,
  marble: { ...RECIPES.marble, seed: 211, rows: rowHeightsUniform(0.5), color: [0.9, 0.9, 0.89], tint: 0.035, mottle: 0.07,
    veins: 0.9, veinColor: [0.55, 0.57, 0.62], streaks: 0.4, lichen: 0.3, rough: 0.58 },
  travertine: { ...RECIPES.marble, seed: 223, rows: rowHeightsUniform(TILE), bMin: 3.9, bMax: 4, joint: 0.001, bevel: 0.004, chip: 0, depth: 0.006,
    color: [0.91, 0.88, 0.87], tint: 0.02, mottle: 0.08, veins: 1.5, veinColor: [0.43, 0.29, 0.4], cracks: 0, streaks: 0.15, lichen: 0.12, rough: 0.42, roughVar: 0.08 },
  limestone: { ...RECIPES.limestone, seed: 227, color: [0.79, 0.75, 0.67] },
  paving: { ...RECIPES.paving, seed: 229, color: [0.81, 0.8, 0.77], mortar: [0.5, 0.48, 0.44], pores: 0.05, cracks: 0.45 },
}

const W = 21, D = 16, H = 16.5
const PODIUM_H = 2.4, LOWER_H = (H - PODIUM_H) * 0.52, UPPER_H = (H - PODIUM_H) * 0.48, FULL_H = LOWER_H + UPPER_H
const WALL_Z = D / 2 - 2.0, COL_Z = WALL_Z + 1.25, WALL_T = 1.0
const STEPS = 9, TREAD = 0.4
const DOOR_X = [-5.6, 0, 5.6], AED_X = [-8.4, -2.8, 2.8, 8.4]
const COL_X = AED_X.flatMap((x) => [x - 1.0, x + 1.0])
const PEDESTAL = 1.0, LOW_COL_H = LOWER_H - PEDESTAL - 0.9, UP_COL_H = UPPER_H - 2.6
const PLINTH_DEPTH = 1.0

const rect = (x0: number, y0: number, x1: number, y1: number): Array<[number, number]> => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]
/** round-headed niche outline: w wide, straight sides up to y1, then a semicircle */
function niche(cx: number, y0: number, w: number, y1: number): Array<[number, number]> {
  const pts: Array<[number, number]> = [[cx - w / 2, y0], [cx + w / 2, y0]]
  for (let i = 0; i <= 8; i++) { const a = (Math.PI * i) / 8; pts.push([cx + (w / 2) * Math.cos(a), y1 + (w / 2) * Math.sin(a)]) }
  return pts
}
function segmental(w: number, rise: number): Array<[number, number]> {
  const r = (w * w / 4 + rise * rise) / (2 * rise), half = Math.asin(Math.min(1, w / 2 / r)), pts: Array<[number, number]> = []
  for (let i = 0; i <= 12; i++) { const a = -half + (2 * half * i) / 12; pts.push([r * Math.sin(a), r * Math.cos(a) - (r - rise)]) }
  return pts.reverse()
}

export function buildCelsusAR() {
  const kit = new Kit(0.72)
  const frontZ = D / 2 + STEPS * TREAD
  kit.plinth(-W / 2 - 4.5, W / 2 + 4.5, -D / 2 - 3.5, frontZ + 4.5, PLINTH_DEPTH)

  // podium, and the stair as one profile run across the whole front (nine risers)
  kit.box('limestone', W + 1.0, PODIUM_H, D, 0, PODIUM_H / 2, 0, 1.2)
  const stair: Array<[number, number]> = [[0, 0], [STEPS * TREAD, 0]]
  for (let i = STEPS - 1; i >= 0; i--) { const h = (PODIUM_H * (STEPS - i)) / STEPS; stair.push([(i + 1) * TREAD, h], [i * TREAD, h]) }
  kit.prism('marble', stair, W + 1.0, 0, 0, D / 2, { rotY: -Math.PI / 2, L: 0.9 })

  // reading hall: three walls and a flat roof behind the facade wall (open inside, so the doors read as openings)
  const hallW = W - 1.2, hallH = FULL_H - 0.6, zBack = -(D / 2) + 0.1, zFront = WALL_Z - WALL_T, t = 0.9
  for (const s of [-1, 1]) kit.box('limestone', t, hallH, zFront - zBack, s * (hallW / 2 - t / 2), PODIUM_H + hallH / 2, (zFront + zBack) / 2, 1.3)
  kit.box('limestone', hallW - 2 * t, hallH, t, 0, PODIUM_H + hallH / 2, zBack + t / 2, 1.3)
  kit.box('paving', hallW + 0.6, 0.45, zFront - zBack + 0.5, 0, PODIUM_H + hallH + 0.22, (zFront + zBack) / 2, 1.3)

  // facade wall with three doors, three windows above them and four statue niches cut through it
  const holes: Array<Array<[number, number]>> = []
  const winY = PODIUM_H + LOWER_H + 1.7, winH = UPPER_H * 0.42, nicheY = PODIUM_H + PEDESTAL + 0.2
  DOOR_X.forEach((x, i) => {
    const dw = i === 1 ? 2.6 : 2.0, dh = i === 1 ? LOWER_H * 0.72 : LOWER_H * 0.6
    holes.push(rect(x - dw / 2, PODIUM_H, x + dw / 2, PODIUM_H + dh))
    holes.push(rect(x - dw * 0.4, winY, x + dw * 0.4, winY + winH))
    // door frame: jambs and a projecting lintel; window lintel
    for (const s of [-1, 1]) kit.box('marble', 0.3, dh, 0.3, x + s * (dw / 2 + 0.15), PODIUM_H + dh / 2, WALL_Z + 0.1)
    kit.box('marble', dw + 0.9, 0.4, 0.4, x, PODIUM_H + dh + 0.2, WALL_Z + 0.14)
    kit.box('marble', dw * 0.8 + 0.5, 0.3, 0.3, x, winY + winH + 0.15, WALL_Z + 0.1)
    kit.box('marble', dw * 0.8 + 0.5, 0.2, 0.3, x, winY - 0.1, WALL_Z + 0.1)
  })
  for (const x of AED_X) {
    holes.push(niche(x, nicheY, 1.3, nicheY + 2.0))
    // niche back and a simple draped figure on a base (Sophia, Arete, Ennoia, Episteme stood here; not portraits)
    kit.box('marble', 1.6, 3.1, 0.2, x, nicheY + 1.45, WALL_Z - 0.6)
    kit.box('marble', 0.7, 0.3, 0.5, x, nicheY + 0.15, WALL_Z - 0.2, 1e9)
    kit.lathe('marble', [[0.3, 0.3], [0.24, 0.9], [0.27, 1.45], [0.3, 1.62], [0.12, 1.72], [0.16, 1.8], [0.17, 1.92], [0.1, 2.02], [0.01, 2.05]], 10, [x, nicheY, WALL_Z - 0.2])
  }
  kit.prism('marble', rect(-W / 2, PODIUM_H, W / 2, PODIUM_H + FULL_H), WALL_T, 0, 0, WALL_Z - WALL_T / 2, { holes, L: 0.85 })

  // lower order: eight columns on pedestals in four projecting pairs, each pair under its own entablature block
  for (const x of COL_X) {
    kit.box('marble', 1.0, PEDESTAL, 1.0, x, PODIUM_H + PEDESTAL / 2, COL_Z)
    kit.box('marble', 1.14, 0.14, 1.14, x, PODIUM_H + PEDESTAL - 0.07, COL_Z, 1e9)
    kit.column('travertine', 'marble', x, PODIUM_H + PEDESTAL, COL_Z, LOW_COL_H, 0.36, { flutes: 0, segments: 5 })
  }
  const entY = PODIUM_H + PEDESTAL + LOW_COL_H
  for (const x of AED_X) {
    kit.box('marble', 3.3, 0.66, 2.3, x, entY + 0.33, COL_Z - 0.5)
    kit.box('marble', 3.6, 0.24, 2.6, x, entY + 0.78, COL_Z - 0.5)
  }
  kit.box('marble', W + 0.4, 0.66, 0.5, 0, entY + 0.33, WALL_Z + 0.25)
  kit.box('marble', W + 0.6, 0.24, 0.7, 0, entY + 0.78, WALL_Z + 0.35)

  // upper order: the same eight axes, regrouped so each aedicula spans a doorway
  const upBase = entY + 0.9, upZ = COL_Z - 0.1, upEnt = upBase + UP_COL_H
  for (const x of COL_X) kit.column('travertine', 'marble', x, upBase, upZ, UP_COL_H, 0.3, { flutes: 0, segments: 4 })
  const bridge = (xa: number, xb: number, kind: 'tri' | 'curved' | 'none') => {
    const cx = (xa + xb) / 2, span = xb - xa + 1.2, z = COL_Z - 0.55
    kit.box('marble', span, 0.55, 2.1, cx, upEnt + 0.275, z)
    kit.box('marble', span + 0.3, 0.2, 2.4, cx, upEnt + 0.65, z)
    if (kind === 'tri') kit.prism('marble', [[-(span + 0.3) / 2, 0], [(span + 0.3) / 2, 0], [0, 1.5]], 2.2, cx, upEnt + 0.75, z)
    if (kind === 'curved') kit.prism('marble', segmental(span + 0.3, 1.2), 2.2, cx, upEnt + 0.75, z)
  }
  bridge(COL_X[1], COL_X[2], 'curved')
  bridge(COL_X[3], COL_X[4], 'tri')
  bridge(COL_X[5], COL_X[6], 'curved')
  bridge(COL_X[0], COL_X[0], 'none')
  bridge(COL_X[7], COL_X[7], 'none')
  kit.box('marble', W + 0.4, 0.6, 0.6, 0, upEnt + 0.3, WALL_Z + 0.3)

  kit.faceViewer()
  return { soups: kit.soups, plinthDepth: PLINTH_DEPTH }
}
