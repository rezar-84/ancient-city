import { loadTerrain } from './scene/terrainData'
import { focusLandmark } from './scene/Pins'
import { PlaceAudio } from './audio/PlaceAudio'
import { CharacterSelect } from './walk/CharacterSelect'
import { WalkHUD } from './walk/WalkHUD'
import { FastTravel } from './walk/FastTravel'
import { WalkBarks } from './walk/WalkBarks'
import { NavControls } from './ui/NavControls'
import { lazy, Suspense, useEffect, useState } from 'react'
import { Experience } from './scene/Experience'
import { Intro } from './ui/Intro'
import { TopBar } from './ui/TopBar'
import { useTimeKeys } from './ui/TimeOfDay'
import { LandmarkPanel } from './ui/LandmarkPanel'
import { PlanOverlay } from './ui/PlanOverlay'
import { TodayStatus } from './ui/TodayStatus'
import { MapAttribution } from './ui/MapAttribution'
import { TourOverlay } from './modes/Tour'
import { Loader } from './ui/Loader'
import { Viewpoints } from './ui/Viewpoints'
import { useApp, type Lang } from './store'
import { useT } from './i18n'
import { useCity } from './cities/active'
import { knownCityIds, switchCity, updateDocumentMeta } from './cities/registry'
import { parseHashRoute } from './cities/routing'

const PrintGuide = lazy(() => import('./guide/PrintGuide'))
const ARViewer = lazy(() => import('./ar/ARViewer'))
const Posters = lazy(() => import('./guide/Posters'))
const WallMap = lazy(() => import('./guide/WallMap'))

function useHashRoute() {
  const [hash, setHash] = useState(window.location.hash)
  useEffect(() => {
    const on = () => setHash(window.location.hash)
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])
  return hash
}

function Hint() {
  const t = useT()
  const mode = useApp((s) => s.mode)
  const selected = useApp((s) => s.selected)
  if (mode !== 'explore' || selected) return null
  return <p className="pointer-events-none absolute bottom-4 left-1/2 z-10 hidden -translate-x-1/2 rounded-full bg-black/40 px-4 py-1.5 text-xs text-white/70 backdrop-blur sm:block">{t('hint')}</p>
}

function Keys() {
  const city = useCity()
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null
      if (el && (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement || el instanceof HTMLSelectElement || el.isContentEditable)) return
      const s = useApp.getState()
      if (e.key === 'Escape' && s.mode !== 'walk') { if (s.arOpen) s.setAR(false); else s.select(null) }
      // with Shift held the browser reports the upper-case key
      if (e.key.toLowerCase() === 'p' && e.shiftKey) s.togglePerf()
      if (e.key.toLowerCase() === 'l' && !e.shiftKey && !e.ctrlKey && !e.metaKey && !e.altKey) {
        const langs = city.languages.length ? city.languages : ['en', 'tr']
        const next = langs[(langs.indexOf(s.lang) + 1) % langs.length] as Lang
        s.setLang(next)
      }
    }
    window.addEventListener('keydown', on)
    return () => window.removeEventListener('keydown', on)
  }, [city.languages])
  return null
}

export default function App() {
  const hash = useHashRoute()
  const city = useCity()
  const lang = useApp((s) => s.lang)
  const arOpen = useApp((s) => s.arOpen)
  const [cityError, setCityError] = useState<string | null>(null)
  const parsed = parseHashRoute(hash, knownCityIds())

  useTimeKeys()
  useEffect(() => {
    document.documentElement.lang = lang
    updateDocumentMeta(city, lang)
  }, [lang, city])

  // Sync active city from hash route
  useEffect(() => {
    if (parsed.cityId === city.id) return
    let cancelled = false
    setCityError(null)
    void switchCity(parsed.cityId).catch((err) => {
      if (!cancelled) setCityError(err instanceof Error ? err.message : 'Failed to load city pack')
    })
    return () => { cancelled = true }
  }, [parsed.cityId, city.id])

  // Deep-link to a landmark (#/place/<id> or #/<city>/place/<id>)
  useEffect(() => {
    if (parsed.route !== 'place' || !parsed.placeId) return
    if (parsed.cityId !== city.id) return
    if (!city.landmarks.some((l) => l.id === parsed.placeId)) return
    const id = parsed.placeId
    let cancelled = false
    void loadTerrain(city.id, city.assetBase).then((t) => {
      if (cancelled) return
      useApp.getState().setMode('explore')
      useApp.getState().select(id)
      window.setTimeout(() => { void focusLandmark(t, id) }, 300)
    })
    return () => { cancelled = true }
  }, [parsed.route, parsed.placeId, parsed.cityId, city.id, city.assetBase, city.landmarks])

  if (parsed.route === 'guide') {
    return <Suspense fallback={null}><PrintGuide /></Suspense>
  }
  if (parsed.route === 'wallmap') {
    return <Suspense fallback={null}><WallMap /></Suspense>
  }
  if (parsed.route === 'poster') {
    return <Suspense fallback={null}><Posters /></Suspense>
  }
  const walkEnabled = city.capabilities.walk
  return (
    <div className="relative h-full w-full overflow-hidden" style={{ background: 'radial-gradient(ellipse at 50% 35%, #4a3a2a 0%, #241a12 55%, #120d08 100%)' }}>
      <Experience key={city.id} />
      <Intro />
      <TopBar />
      <PlanOverlay />
      <TodayStatus />
      <MapAttribution />
      <LandmarkPanel />
      <TourOverlay />
      <Viewpoints />
      <NavControls />
      <PlaceAudio />
      {walkEnabled && (
        <>
          <WalkHUD />
          <FastTravel />
          <WalkBarks />
          <CharacterSelect />
        </>
      )}
      <Hint />
      <Loader key={city.id} error={cityError} onRecover={() => { setCityError(null); window.location.hash = '#/hierapolis' }} />
      <Keys />
      {arOpen && city.capabilities.ar && <Suspense fallback={null}><ARViewer /></Suspense>}
    </div>
  )
}
