import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import type { Bounds } from '../cities/types'
import { useCity } from '../cities/active'
import { useApp } from '../store'
import { useT } from '../i18n'
import { pickL10n } from '../content/types'
import { getTerrain } from '../scene/terrainData'
import { flyTo, orbitPose } from '../scene/camera'

export interface UserGeoPosition {
  lat: number
  lon: number
  accuracy: number
}

/** Pure containment check for a WGS-84 coordinate against a city bounding box. */
export function isInsideBbox(lat: number, lon: number, bbox: Bounds): boolean {
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) return false
  if (!Number.isFinite(bbox.s) || !Number.isFinite(bbox.n) || !Number.isFinite(bbox.w) || !Number.isFinite(bbox.e)) return false
  return lat >= bbox.s && lat <= bbox.n && lon >= bbox.w && lon <= bbox.e
}

/** Pure Haversine great-circle distance in kilometres between two WGS-84 points. */
export function distanceKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  if (![lat1, lon1, lat2, lon2].every(Number.isFinite)) return Number.NaN
  const R = 6371
  const toRad = (d: number) => (d * Math.PI) / 180
  const dLat = toRad(lat2 - lat1)
  const dLon = toRad(lon2 - lon1)
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2
  return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(Math.max(0, 1 - a)))
}

// Ephemeral in-memory-only user GPS position (never persisted to storage, never transmitted).
let currentGeo: UserGeoPosition | null = null
const geoListeners = new Set<() => void>()

export function setUserGeo(pos: UserGeoPosition | null) {
  currentGeo = pos
  geoListeners.forEach((fn) => fn())
}

export function useUserGeo(): UserGeoPosition | null {
  return useSyncExternalStore(
    (cb) => {
      geoListeners.add(cb)
      return () => geoListeners.delete(cb)
    },
    () => currentGeo,
  )
}

/** Opt-in on-site "You are here" GPS toggle (Explore and Archaeological Plan modes). */
export function GeoLocateButton({ compact = false }: { compact?: boolean }) {
  const t = useT()
  const city = useCity()
  const lang = useApp((s) => s.lang)
  const [watching, setWatching] = useState(false)
  const [notice, setNotice] = useState<string | null>(null)
  const watchId = useRef<number | null>(null)
  const flewOnce = useRef(false)

  const stop = () => {
    if (watchId.current !== null && typeof navigator !== 'undefined' && navigator.geolocation) {
      navigator.geolocation.clearWatch(watchId.current)
      watchId.current = null
    }
    setWatching(false)
    setUserGeo(null)
    flewOnce.current = false
  }

  useEffect(() => {
    return () => {
      if (watchId.current !== null && typeof navigator !== 'undefined' && navigator.geolocation) {
        navigator.geolocation.clearWatch(watchId.current)
        watchId.current = null
      }
      setUserGeo(null)
    }
  }, [city.id])

  useEffect(() => {
    if (!notice) return
    const id = window.setTimeout(() => setNotice(null), 5000)
    return () => window.clearTimeout(id)
  }, [notice])

  const toggle = () => {
    if (watching) {
      stop()
      return
    }
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setNotice(t('geoUnavailable'))
      return
    }
    setWatching(true)
    setNotice(null)
    watchId.current = navigator.geolocation.watchPosition(
      (pos) => {
        const lat = pos.coords.latitude
        const lon = pos.coords.longitude
        const accuracy = pos.coords.accuracy
        if (!isInsideBbox(lat, lon, city.bbox)) {
          setUserGeo(null)
          const km = distanceKm(lat, lon, city.center[0], city.center[1])
          const distLabel = Number.isFinite(km) ? `${km < 10 ? km.toFixed(1) : Math.round(km)} km` : ''
          const cityName = pickL10n(city.name, lang)
          setNotice(
            lang === 'tr'
              ? `${cityName} sınırları dışındasınız (${distLabel})`
              : `Outside ${cityName} (${distLabel} away)`,
          )
          return
        }
        setUserGeo({ lat, lon, accuracy })
        setNotice(null)
        if (!flewOnce.current) {
          flewOnce.current = true
          const terrain = getTerrain()
          if (terrain) {
            const [x, z] = terrain.toLocal(lat, lon)
            const y = terrain.heightAt(x, z)
            const mode = useApp.getState().mode
            if (mode === 'plan') void flyTo([x, y + 320, z + 1], [x, y, z], 1.6)
            else void flyTo(orbitPose([x, y, z], 200, 35, 160), [x, y, z], 1.6)
          }
        }
      },
      (err) => {
        stop()
        setNotice(err.code === err.PERMISSION_DENIED ? t('geoDenied') : t('geoUnavailable'))
      },
      { enableHighAccuracy: true, maximumAge: 5000, timeout: 12000 },
    )
  }

  return (
    <div className="relative">
      <button
        type="button"
        onClick={toggle}
        aria-pressed={watching}
        title={watching ? t('geoStop') : t('youAreHere')}
        className={
          (compact
            ? 'btn-ghost flex w-full items-center justify-center gap-1.5 rounded-xl border border-white/15 py-2 text-xs '
            : 'glass btn-ghost flex items-center gap-1.5 text-xs ') +
          (watching ? 'border-gold text-gold' : '')
        }
      >
        <span aria-hidden>◎</span>
        <span>{watching ? t('geoStop') : t('youAreHere')}</span>
      </button>
      {notice && (
        <div
          role="status"
          className={
            'glass absolute z-50 rounded-xl border border-gold/30 px-3 py-2 text-xs text-travertine shadow-lg ' +
            (compact ? 'left-0 top-full mt-2 w-[min(80vw,280px)]' : 'right-0 top-12 w-60')
          }
        >
          {notice}
        </div>
      )}
    </div>
  )
}

interface PrecacheMsg {
  type: 'PRECACHE_PROGRESS'
  cityId: string
  done: number
  total: number
  cached: number
  failed: number
  quotaError?: boolean
  finished?: boolean
}

/** Per-city on-demand Service Worker pre-cache button (same-origin city media + shared textures only). */
export function OfflineCacheButton({ compact = false }: { compact?: boolean }) {
  const t = useT()
  const city = useCity()
  const [status, setStatus] = useState<'idle' | 'saving' | 'done' | 'error'>('idle')
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null)
  const [note, setNote] = useState<string | null>(null)

  useEffect(() => {
    setStatus('idle')
    setProgress(null)
    setNote(null)
  }, [city.id])

  useEffect(() => {
    if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) return
    const onMessage = (ev: MessageEvent) => {
      const msg = ev.data as PrecacheMsg | undefined
      if (!msg || msg.type !== 'PRECACHE_PROGRESS' || msg.cityId !== city.id) return
      setProgress({ done: msg.done, total: msg.total })
      if (msg.quotaError) {
        setStatus('error')
        setNote(t('offlineQuota'))
      } else if (msg.finished) {
        setStatus('done')
      }
    }
    navigator.serviceWorker.addEventListener('message', onMessage)
    return () => navigator.serviceWorker.removeEventListener('message', onMessage)
  }, [city.id, t])

  const startCache = async () => {
    if (status === 'saving') return
    if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) {
      setStatus('error')
      setNote(t('offlineUnavailable'))
      return
    }
    try {
      const reg = await navigator.serviceWorker.ready
      const worker = navigator.serviceWorker.controller ?? reg.active
      if (!worker) {
        setStatus('error')
        setNote(t('offlineUnavailable'))
        return
      }
      setStatus('saving')
      setNote(null)
      setProgress(null)
      worker.postMessage({ type: 'PRECACHE_CITY', cityId: city.id })
    } catch {
      setStatus('error')
      setNote(t('offlineUnavailable'))
    }
  }

  const label =
    status === 'saving'
      ? progress && progress.total > 0
        ? `${t('savingOffline')} ${progress.done}/${progress.total}`
        : t('savingOffline')
      : status === 'done'
        ? t('savedOffline')
        : t('saveOffline')

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => { void startCache() }}
        disabled={status === 'saving'}
        title={label}
        className={
          (compact
            ? 'btn-ghost flex w-full items-center justify-center gap-1.5 rounded-xl border border-white/15 py-2 text-xs '
            : 'glass btn-ghost flex items-center gap-1.5 text-xs ') +
          (status === 'done' ? 'border-gold text-gold' : '')
        }
      >
        <span aria-hidden>{status === 'done' ? '✓' : '⬇'}</span>
        <span>{label}</span>
      </button>
      {note && (
        <div role="status" className="glass absolute right-0 top-12 z-50 w-60 rounded-xl border border-gold/30 px-3 py-2 text-xs text-travertine shadow-lg">
          {note}
        </div>
      )}
    </div>
  )
}
