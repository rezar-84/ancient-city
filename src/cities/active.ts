import { useSyncExternalStore } from 'react'
import type { CityPack } from './types'
import { hierapolisPack } from './hierapolis'
import { registerWalkCapability } from '../store'
import { setActiveTerrainCity } from '../scene/terrainData'

let current: CityPack = hierapolisPack
const listeners = new Set<() => void>()

registerWalkCapability(() => current.capabilities.walk)
setActiveTerrainCity(current.id, current.assetBase)

export function getCity(): CityPack {
  return current
}

export function setActiveCity(pack: CityPack) {
  if (current === pack) return
  current = pack
  setActiveTerrainCity(pack.id, pack.assetBase)
  for (const fn of listeners) fn()
}

export function useCity(): CityPack {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb)
      return () => { listeners.delete(cb) }
    },
    getCity,
    getCity,
  )
}
