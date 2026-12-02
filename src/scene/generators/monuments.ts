import * as THREE from 'three'
import { Building, arch, column, gable, sector } from '../materials'

export interface TetrapylonOptions {
  span?: number
  columnHeight?: number
}

/**
 * Ceremonial 16-column gateway (four clusters of four Corinthian columns) with a central
 * arched Syrian pediment and open passable processional avenue (e.g. Aphrodisias Tetrapylon).
 */
export function createTetrapylon(opts: TetrapylonOptions = {}): THREE.Group {
  const span = opts.span ?? 14
  const colH = opts.columnHeight ?? 7.4
  const b = new Building('Tetrapylon')

  const half = span / 2
  const clusterOffset = half - 2.2
  const innerStep = 1.15
  const plinthH = 1.05

  // Stepped marble plinths beneath the four 4-column clusters (central avenue stays open & passable)
  const colPlacements: Array<{ x: number; y: number; z: number }> = []
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const cx = sx * clusterOffset
      const cz = sz * clusterOffset
      b.box('travertine', 4.4, 2.2, 4.4, cx, -0.9, cz)
      b.box('marble', 3.8, plinthH, 3.8, cx, plinthH / 2, cz)
      for (const dx of [-innerStep, innerStep]) {
        for (const dz of [-innerStep, innerStep]) {
          colPlacements.push({ x: cx + dx, y: plinthH, z: cz + dz })
        }
      }
      // Architrave + frieze block capping each 4-column cluster
      b.box('marble', 3.9, 0.95, 3.9, cx, plinthH + colH + 0.475, cz)
      b.box('marble', 4.3, 0.35, 4.3, cx, plinthH + colH + 1.125, cz)
    }
  }

  b.repeated('marble', column(colH, 0.38), colPlacements)

  // East & west transverse entablatures + central broken/arched Syrian pediment over the carriageway
  const entY = plinthH + colH
  for (const sz of [-1, 1]) {
    const cz = sz * clusterOffset
    b.add('marble', arch(span - 8.6, 2.5, 1.4, 0.7), { x: 0, y: entY - 0.1, z: cz })
    b.add('marble', gable(span - 2.4, 2.2, 1.5), { x: 0, y: entY + 1.35, z: cz })
  }
  // North & south side lintels linking the front and rear clusters
  for (const sx of [-1, 1]) {
    b.box('marble', 3.4, 0.9, span - 4.0, sx * clusterOffset, entY + 0.45, 0)
  }

  return b.finish()
}

export interface StadiumOptions {
  length?: number
  width?: number
  height?: number
  tiers?: number
}

/**
 * Ancient double-sphendone curved marble stadium (e.g. Aphrodisias 270 m Stadium, Ephesus Stadium).
 * Built with straight lateral seating banks and semicircular curved sphendone ends around a track floor.
 */
export function createStadium(opts: StadiumOptions = {}): THREE.Group {
  const totalLen = Math.max(120, opts.length ?? 260)
  const totalW = Math.max(36, opts.width ?? 58)
  const wallH = Math.max(6, opts.height ?? 10.5)
  const tiers = Math.max(5, Math.min(12, opts.tiers ?? 9))

  const b = new Building('Stadium')
  const outerR = totalW / 2
  const innerR = outerR * 0.46
  const straightLen = Math.max(40, totalLen - 2 * outerR)
  const halfStraight = straightLen / 2

  // Deep foundation apron for sloped terrain + sandy arena track floor
  b.box('limestone', straightLen + outerR * 1.4, 3.0, totalW + 2, 0, -1.5, 0)
  b.box('ground', straightLen + innerR * 1.6, 0.35, innerR * 2, 0, 0.175, 0)

  // Stepped marble seating tiers along north/south straights and east/west curved sphendone ends
  const stepR = (outerR - innerR) / tiers
  const stepH = wallH / tiers
  for (let i = 0; i < tiers; i++) {
    const r0 = innerR + i * stepR
    const r1 = r0 + stepR + 0.15
    const h = (i + 1) * stepH
    // Straight seating banks (along X axis)
    b.box('marble', straightLen, h, stepR + 0.15, 0, h / 2, r0 + stepR / 2)
    b.box('marble', straightLen, h, stepR + 0.15, 0, h / 2, -(r0 + stepR / 2))
    // East (+X) and West (-X) semicircular sphendone ends
    b.add('marble', sector(r0, r1, h, 0, Math.PI, 20), { x: halfStraight, y: 0, z: 0 })
    b.add('marble', sector(r0, r1, h, Math.PI, Math.PI, 20), { x: -halfStraight, y: 0, z: 0 })
  }

  // Outer perimeter travertine parapet wall + entrance portals at the midpoints
  const rimH = wallH + 1.4
  b.box('travertine', straightLen, rimH, 1.2, 0, rimH / 2, outerR + 0.4)
  b.box('travertine', straightLen, rimH, 1.2, 0, rimH / 2, -(outerR + 0.4))
  b.add('travertine', sector(outerR, outerR + 1.2, rimH, 0, Math.PI, 22), { x: halfStraight, y: 0, z: 0 })
  b.add('travertine', sector(outerR, outerR + 1.2, rimH, Math.PI, Math.PI, 22), { x: -halfStraight, y: 0, z: 0 })

  return b.finish()
}

export interface CelsusLibraryOptions {
  width?: number
  depth?: number
  height?: number
}

/**
 * Two-storey aedicular marble facade with grand 9-step podium, paired Corinthian columns,
 * alternating triangular/curved upper pediments, and double-walled reading hall (Library of Celsus).
 */
export function createCelsusLibrary(opts: CelsusLibraryOptions = {}): THREE.Group {
  const w = opts.width ?? 21
  const d = opts.depth ?? 16
  const h = opts.height ?? 16.5
  const b = new Building('Library of Celsus')

  const podiumH = 2.4
  const lowerH = (h - podiumH) * 0.52
  const upperH = (h - podiumH) * 0.48
  const frontZ = d / 2

  // Foundation + elevated marble podium
  b.foundation(w + 4, d + 6)
  b.box('travertine', w + 1.4, podiumH, d + 1.2, 0, podiumH / 2, 0)

  // Grand 9-step marble approach stair across the full facade (+Z front)
  const steps = 9
  for (let i = 0; i < steps; i++) {
    const sh = (podiumH * (steps - i)) / steps
    b.box('marble', w - 0.6, sh, 0.42, 0, sh / 2, frontZ + 0.6 + i * 0.38)
  }

  // Double-walled reading hall behind the marble facade
  const hallD = d - 2.6
  const hallH = lowerH + upperH - 1.2
  b.box('limestone', w - 1.4, hallH, hallD, 0, podiumH + hallH / 2, -1.2)
  b.box('roofTile', w - 1.0, 0.5, hallD + 0.4, 0, podiumH + hallH + 0.25, -1.2)

  // Marble facade backdrop wall with three monumental doorways
  b.box('marble', w, lowerH + upperH, 1.1, 0, podiumH + (lowerH + upperH) / 2, frontZ - 1.6)

  // Lower order: 4 paired projecting column bays (8 columns) carrying projecting entablature blocks
  const lowerCols: Array<{ x: number; y: number; z: number }> = []
  const bayXs = [-w * 0.41, -w * 0.14, w * 0.14, w * 0.41]
  for (const bx of bayXs) {
    b.box('marble', 3.4, 0.7, 2.2, bx, podiumH + 0.35, frontZ - 0.3)
    lowerCols.push({ x: bx - 1.05, y: podiumH + 0.7, z: frontZ + 0.25 })
    lowerCols.push({ x: bx + 1.05, y: podiumH + 0.7, z: frontZ + 0.25 })
    // Projecting entablature block
    b.box('marble', 3.5, 0.9, 2.1, bx, podiumH + lowerH + 0.15, frontZ - 0.2)
  }
  b.repeated('marble', column(lowerH - 1.0, 0.34), lowerCols)
  // Continuous lower cornice
  b.box('marble', w + 0.8, 0.45, 2.3, 0, podiumH + lowerH + 0.65, frontZ - 0.3)

  // Upper order: 3 staggered aediculae bridging the lower bays, crowned with gables & central arch
  const upperBaseY = podiumH + lowerH + 0.88
  const upperCols: Array<{ x: number; y: number; z: number }> = []
  const upperXs = [-w * 0.275, 0, w * 0.275]
  upperXs.forEach((ux, idx) => {
    upperCols.push({ x: ux - 1.25, y: upperBaseY, z: frontZ + 0.1 })
    upperCols.push({ x: ux + 1.25, y: upperBaseY, z: frontZ + 0.1 })
    const topY = upperBaseY + upperH - 1.8
    b.box('marble', 3.8, 0.75, 1.9, ux, topY + 0.375, frontZ - 0.2)
    if (idx === 1) {
      b.add('marble', arch(2.6, 1.8, 1.7, 0.55), { x: ux, y: topY + 0.65, z: frontZ - 0.15 })
    } else {
      b.add('marble', gable(4.2, 1.65, 1.8), { x: ux, y: topY + 0.75, z: frontZ - 0.2 })
    }
  })
  b.repeated('marble', column(upperH - 2.0, 0.28), upperCols)

  return b.finish()
}
