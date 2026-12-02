import * as THREE from 'three'
import { getMaterials } from '../materials'

export interface MassingOptions {
  width?: number
  depth?: number
  height?: number
  material?: 'limestone' | 'travertine' | 'marble' | 'plaster'
  roof?: boolean
}

function whiteBox(w: number, h: number, d: number) {
  const geo = new THREE.BoxGeometry(w, h, d)
  const n = geo.attributes.position.count
  const col = new Float32Array(n * 3).fill(1)
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3))
  return geo
}

/** Generic fallback block-massing builder so any unmodelled monument renders proportionally on terrain. */
export function createMassing(opts: MassingOptions = {}): THREE.Group {
  const w = Math.max(4, Number(opts.width ?? 24))
  const d = Math.max(4, Number(opts.depth ?? 18))
  const h = Math.max(2, Number(opts.height ?? 7))
  const mats = getMaterials()
  const mat = mats[opts.material ?? 'limestone'] ?? mats.limestone
  const group = new THREE.Group()
  group.name = 'Monument massing'

  // Stepped podium + main volume (extra foundation skirt below y=0 for sloped terrain)
  const podium = new THREE.Mesh(whiteBox(w + 2, 2.4, d + 2), mats.travertine)
  podium.position.y = -0.6
  group.add(podium)

  const body = new THREE.Mesh(whiteBox(w, h, d), mat)
  body.position.y = 0.6 + h / 2
  group.add(body)

  if (opts.roof !== false) {
    const cornice = new THREE.Mesh(whiteBox(w + 0.8, 0.5, d + 0.8), mats.marble)
    cornice.position.y = 0.6 + h + 0.25
    group.add(cornice)
  }

  return group
}
