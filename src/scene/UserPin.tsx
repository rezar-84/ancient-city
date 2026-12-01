import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import type { Terrain } from './terrainData'
import { useApp } from '../store'
import { useCity } from '../cities/active'
import { isInsideBbox, useUserGeo } from '../ui/GeoLocate'

/** Pulsing local-frame "You are here" marker shown only when on-site GPS is inside city.bbox. */
export function UserPin({ terrain }: { terrain: Terrain }) {
  const mode = useApp((s) => s.mode)
  const city = useCity()
  const geo = useUserGeo()
  const ring = useRef<THREE.Mesh>(null)
  const dot = useRef<THREE.Mesh>(null)

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime()
    if (ring.current) {
      const s = 1 + 0.45 * Math.sin(t * 2.6)
      ring.current.scale.set(s, s, 1)
      const mat = ring.current.material as THREE.MeshBasicMaterial
      mat.opacity = 0.72 - 0.32 * Math.sin(t * 2.6)
    }
    if (dot.current) {
      dot.current.position.y = 3.2 + Math.sin(t * 2.6) * 0.4
    }
  })

  if ((mode !== 'explore' && mode !== 'plan') || !geo || !isInsideBbox(geo.lat, geo.lon, city.bbox)) {
    return null
  }
  const [x, z] = terrain.toLocal(geo.lat, geo.lon)
  const y = terrain.heightAt(x, z)
  const ringR = THREE.MathUtils.clamp(geo.accuracy * 0.4, 4, 24)

  return (
    <group position={[x, y + 0.4, z]}>
      <mesh ref={ring} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[ringR * 0.65, ringR, 32]} />
        <meshBasicMaterial color="#38bdf8" transparent opacity={0.6} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>
      <mesh ref={dot} position={[0, 3.2, 0]}>
        <sphereGeometry args={[2.2, 16, 16]} />
        <meshStandardMaterial color="#38bdf8" emissive="#0284c7" emissiveIntensity={1.2} roughness={0.25} />
      </mesh>
    </group>
  )
}
