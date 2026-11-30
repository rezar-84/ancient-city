import * as THREE from 'three'

/** Oriented footprints of the detailed monument models, registered by City and used to keep
 * generic city houses off them. */
export interface Footprint {
  id: string
  built: number
  until?: number
  passable?: boolean
  contains: (x: number, z: number, pad?: number) => boolean
}
export const MONUMENT_FOOTPRINTS: Footprint[] = []

export function clearFootprints() {
  MONUMENT_FOOTPRINTS.length = 0
}

export function registerFootprint(
  localBox: THREE.Box3,
  x: number,
  z: number,
  yaw: number,
  id = '',
  built = -1e4,
  until?: number,
  passable = false,
) {
  const prev = MONUMENT_FOOTPRINTS.findIndex((f) => id && f.id === id)
  if (prev >= 0) MONUMENT_FOOTPRINTS.splice(prev, 1)
  const c = Math.cos(-yaw), s = Math.sin(-yaw)
  MONUMENT_FOOTPRINTS.push({
    id, built, until, passable,
    contains: (px, pz, pad = 0) => {
      const dx = px - x, dz = pz - z
      // rotate into the model's local frame (inverse of rotation.y = yaw)
      const lx = dx * c + dz * s, lz = -dx * s + dz * c
      return lx >= localBox.min.x - pad && lx <= localBox.max.x + pad && lz >= localBox.min.z - pad && lz <= localBox.max.z + pad
    },
  })
}

/** year = null: every monument (explore and tour show them all) */
export function solidMonumentAt(x: number, z: number, year: number | null, pad = 0.6) {
  for (const f of MONUMENT_FOOTPRINTS) {
    if (f.passable || (year !== null && (year < f.built || (f.until !== undefined && year > f.until)))) continue
    if (f.contains(x, z, pad)) return true
  }
  return false
}
