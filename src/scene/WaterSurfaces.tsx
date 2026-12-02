import { useEffect, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import type { Terrain } from './terrainData'
import { buildWater, waterAt, waterUniforms, type WaterVolume } from './water'
import { sceneUniforms } from './Terrain'
import { SKY } from './sky'
import { timeGated, useApp } from '../store'
import { useCity } from '../cities/active'

/** water volumes of the current scene (Sacred Pool + travertine terraces), read by walk physics */
export let WATER_VOLUMES: WaterVolume[] = []
export const waterHere = (x: number, z: number) => (WATER_VOLUMES.length ? waterAt(WATER_VOLUMES, x, z) : null)

/** Sacred Pool with its fallen portico, the terraced travertine basins down the cliff, and thermal steam. */
export default function Water({ terrain }: { terrain: Terrain }) {
  const city = useCity()
  const enabled = city.waterPreset === 'hierapolis'
  const built = useMemo(() => (enabled ? buildWater(terrain) : null), [enabled, terrain])
  const mode = useApp((s) => s.mode)
  useEffect(() => {
    if (!built) {
      WATER_VOLUMES = []
      sceneUniforms.uHole.value.set(0, 0, 0, 0)
      return
    }
    WATER_VOLUMES = built.volumes
    const pool = built.volumes.find((v) => v.kind === 'pool')
    if (pool) {
      // cut the ground out of the basin: an ellipse just inside the coping
      const xs = pool.polygon.map((p) => p[0]), zs = pool.polygon.map((p) => p[1])
      const cx = (Math.min(...xs) + Math.max(...xs)) / 2, cz = (Math.min(...zs) + Math.max(...zs)) / 2
      sceneUniforms.uHole.value.set(cx, cz, (Math.max(...xs) - Math.min(...xs)) / 2 * 0.9, (Math.max(...zs) - Math.min(...zs)) / 2 * 0.9)
    }
    return () => {
      WATER_VOLUMES = []
      sceneUniforms.uHole.value.set(0, 0, 0, 0)
      const disposedMats = new Set<THREE.Material>()
      built.group.traverse((o) => {
        const m = o as THREE.Mesh
        if (!m.isMesh) return
        m.geometry.dispose()
        for (const mat of Array.isArray(m.material) ? m.material : [m.material]) {
          if (!disposedMats.has(mat)) { disposedMats.add(mat); mat.dispose() }
        }
      })
    }
  }, [built])
  useFrame(() => {
    if (!built) return
    waterUniforms.uTime.value = sceneUniforms.uTime.value
    const u = built.group.userData.uSteam as { value: number } | undefined
    if (u) u.value = SKY.steam
    const phases = built.group.userData.poolPhases as { porticoGroup: THREE.Group; debrisGroup: THREE.Group } | undefined
    if (phases) {
      const st = useApp.getState()
      const gated = timeGated(st.mode)
      // Toppled columns came from the 7th-century earthquake: upright Roman portico AD 80–619, pure spring in 150 BC
      const postQuake = st.era === 'today' || (gated && st.year >= 620)
      phases.debrisGroup.visible = postQuake
      phases.porticoGroup.visible = !postQuake && (!gated || st.year >= 80)
    }
  })
  if (!built) return null
  return <primitive object={built.group} visible={mode !== 'plan'} />
}
