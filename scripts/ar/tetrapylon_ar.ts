/** AR build of the Aphrodisias Tetrapylon: sixteen fluted columns on pedestals in four rows of four, two
 * columnar screens tied by entablature blocks with a dentilled cornice, a broken pediment on each front and
 * the arched ("Syrian") pediment set back on the inner rows, with the lunette closed on the temple (west) side.
 * Stands on a paved display plinth.
 *
 * Plan and heights follow the live generator (createTetrapylon in src/scene/generators/monuments.ts, keep in
 * sync) at the pack's builderOpts (span 12.5 m, column height 7.4 m). This is an illustrative reconstruction:
 * the relief carving of the pediments and capitals is not modelled. The street-front (east) row is given
 * spiral fluting, as the monument is described; the other rows are straight-fluted.
 * All coordinates are metres; the west front is built towards +Z and turned to face the viewer at the end. */
import { RECIPES, rowHeightsUniform } from './textures.ts'
import type { Recipe } from './textures.ts'
import { Kit } from './parts.ts'
import type { MatKey } from './soup.ts'

/** Stone slots for this model. The keys are the exporter's four material buckets, not the stone names:
 *  marble    — fine-grained, near-pure white marble of Göktepe type (shafts, capitals, pediments)
 *  limestone — medium-to-coarse white marble with blue-grey banding, the local Babadağ quarries (pedestals,
 *              entablature, stylobate, plinth sides)
 *  paving    — worn marble flagstones (display plinth) */
export const TETRAPYLON_RECIPES: Record<MatKey, Recipe> = {
  ...RECIPES,
  marble: { ...RECIPES.marble, seed: 137, color: [0.94, 0.93, 0.9], tint: 0.02, mottle: 0.035, veins: 0.18, cracks: 0.06, streaks: 0.25, lichen: 0.22, rough: 0.52 },
  limestone: { ...RECIPES.marble, seed: 149, rows: rowHeightsUniform(0.5), bMin: 0.9, bMax: 1.8, color: [0.87, 0.87, 0.86], tint: 0.05, mottle: 0.1,
    veins: 0.85, veinColor: [0.5, 0.55, 0.62], cracks: 0.14, streaks: 0.4, lichen: 0.34, rough: 0.68, roughVar: 0.12 },
  paving: { ...RECIPES.paving, seed: 163, color: [0.83, 0.81, 0.77], mortar: [0.5, 0.47, 0.42], pores: 0.05, cracks: 0.4 },
}

const SPAN = 12.5, COL_H = 7.4
const XS = [-5.0, -1.9, 1.9, 5.0], ZS = [-5.2, -2.0, 2.0, 5.2]
const STEP_H = 0.3, PED_H = 1.4, R = 0.42, ENT_H = 1.1, CORNICE_H = 0.28
const PLINTH_DEPTH = 0.9, MARGIN = 4.2

/** right-triangle half of a broken pediment, rising from the outer corner (x = 0) towards the centre (x = dir * w) */
const half = (w: number, rise: number, dir: 1 | -1): Array<[number, number]> => dir === 1 ? [[0, 0], [w, 0], [w, rise]] : [[0, 0], [-w, rise], [-w, 0]]
/** gable on a flat band with a semicircular opening of radius r rising from the column tops */
function arcuated(w: number, band: number, rise: number, r: number): Array<[number, number]> {
  const pts: Array<[number, number]> = [[-w / 2, 0], [-r, 0]]
  for (let i = 1; i < 14; i++) { const a = Math.PI - (Math.PI * i) / 14; pts.push([r * Math.cos(a), r * Math.sin(a)]) }
  pts.push([r, 0], [w / 2, 0], [w / 2, band], [0, band + rise], [-w / 2, band])
  return pts.reverse()
}

export function buildTetrapylonAR() {
  const kit = new Kit(0.72)
  const half0 = SPAN / 2 + 1.2 + MARGIN
  kit.plinth(-half0, half0, -half0, half0, PLINTH_DEPTH)
  // stylobate
  kit.box('limestone', SPAN + 2.4, STEP_H, SPAN + 2.4, 0, STEP_H / 2, 0)

  const colBase = STEP_H + PED_H, colTop = colBase + COL_H
  for (const x of XS) for (const z of ZS) {
    kit.box('limestone', 1.25, PED_H, 1.25, x, STEP_H + PED_H / 2, z)
    kit.box('limestone', 1.45, 0.16, 1.45, x, STEP_H + 0.08, z, 1e9)
    kit.box('limestone', 1.45, 0.16, 1.45, x, STEP_H + PED_H - 0.08, z, 1e9)
    // z = -5.2 is the east (street) front before the model is turned
    kit.column('marble', 'marble', x, colBase, z, COL_H, R, z === ZS[0] ? { flutes: 20, segments: 14, twist: Math.PI * 1.6 } : { flutes: 20, segments: 5 })
  }

  const bayW = XS[3] - XS[2], bayC = (XS[3] + XS[2]) / 2, passW = XS[2] - XS[1]
  for (const sz of [-1, 1] as const) {
    const zOut = sz * ZS[3], zIn = sz * ZS[2], zMid = (zOut + zIn) / 2, deep = ZS[3] - ZS[2]
    for (const sx of [-1, 1] as const) {
      // entablature over each side bay ties the outer and inner rows into one pylon: architrave, frieze, dentils, cornice
      const w = bayW + 1.3, d = deep + 1.3, cx = sx * bayC
      kit.box('limestone', w, ENT_H * 0.45, d, cx, colTop + ENT_H * 0.225, zMid)
      kit.box('limestone', w - 0.12, ENT_H * 0.4, d - 0.12, cx, colTop + ENT_H * 0.65, zMid)
      const dy = colTop + ENT_H * 0.925, dn = 0.2, dg = 0.36
      for (let x = -w / 2 + dn / 2; x <= w / 2 - dn / 2 + 1e-6; x += dg) for (const s of [-1, 1]) kit.box('marble', dn, ENT_H * 0.15, 0.14, cx + x, dy, zMid + s * (d / 2 + 0.01), 1e9)
      for (let z = -d / 2 + dn / 2 + dg; z <= d / 2 - dn / 2 - dg + 1e-6; z += dg) for (const s of [-1, 1]) kit.box('marble', 0.14, ENT_H * 0.15, dn, cx + s * (w / 2 + 0.01), dy, zMid + z, 1e9)
      kit.box('limestone', w - 0.04, ENT_H * 0.15, d - 0.04, cx, dy, zMid, 1e9)
      kit.box('marble', bayW + 1.7, CORNICE_H * 0.5, deep + 1.7, cx, colTop + ENT_H + CORNICE_H * 0.25, zMid)
      kit.box('marble', bayW + 1.9, CORNICE_H * 0.5, deep + 1.9, cx, colTop + ENT_H + CORNICE_H * 0.75, zMid)
      // broken pediment on the outer row: the two halves rise towards the open centre and stop short of it;
      // a recessed tympanum inside a projecting raking cornice
      const pw = bayW + 1.5, rise = 2.1, dir = sx === 1 ? -1 : 1, px = sx * (XS[3] + 0.75), py = colTop + ENT_H + CORNICE_H
      kit.prism('marble', half(pw, rise, dir), 0.8, px, py, zOut)
      const t = 0.26, len = Math.hypot(pw, rise), ux = (dir * pw) / len, uy = rise / len
      kit.prism('marble', [[0, 0], [dir * pw, rise], [dir * pw - uy * t * dir, rise + ux * t * dir], [-uy * t * dir, ux * t * dir]], 1.15, px, py, zOut)
    }
    // arched pediment over the passage, set back on the inner row
    const r = (passW - 1.0) / 2
    kit.prism('marble', arcuated(passW + 1.3, ENT_H, 2.1, r), 1.0, 0, colTop, zIn)
    if (sz === 1) {
      // lunette closed on the temple side (the relief it carries is not modelled)
      const lun: Array<[number, number]> = []
      for (let i = 0; i <= 14; i++) { const a = Math.PI - (Math.PI * i) / 14; lun.push([r * Math.cos(a), r * Math.sin(a)]) }
      kit.prism('marble', lun.reverse(), 0.3, 0, colTop, zIn - 0.2)
    }
  }
  kit.faceViewer()
  return { soups: kit.soups, plinthDepth: PLINTH_DEPTH }
}
