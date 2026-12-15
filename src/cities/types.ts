import type * as THREE from 'three'
import type { L10n, Landmark, TimelineEvent } from '../content/types'
import type { PlanStreet, PlanZone } from '../content/plan'
import type { RuinShape } from '../content/ruins'
import type { TourStep } from '../content/tour'
import type { Viewpoint } from '../content/viewpoints'
import type { Character } from '../content/characters'
import type { Bark } from '../content/barks'

export type LL = [number, number]
export interface Bounds { s: number; n: number; w: number; e: number }

export interface CityEra {
  id: string
  from: number
  to: number
  color: string
  label: L10n
}

export interface CityPlan {
  wallsBuilt: number
  wallsUntil: number
  walls: LL[][]
  streets: PlanStreet[]
  zones: PlanZone[]
}

export interface CityPlanView extends Bounds {
  /** DEM-derived relief with blue water, without satellite or street overlays. */
  relief?: boolean
  underlay: string
  imgBox: Bounds
}

export interface CityGrid {
  axisFrom: LL
  axisTo: LL
  pitchU: number
  pitchV: number
  stenoposW: number
  plateiaW: number
  mainHalf: number
  blocksEast: number
  blocksWest: number
  paving: string
  built: number
  until: number
  region: LL[]
  note: L10n
}

export interface CityCapabilities {
  /** Game-like first/third-person walkthrough (opt-in per city, decided separately). */
  walk: boolean
  /** WebXR / Quick Look AR model viewer. */
  ar?: boolean
  /** Printable guide, posters, and A2 wall map. */
  print?: boolean
}

export interface CityPrintConfig {
  glossary?: Array<{ term: string; en: string; tr?: string; [lang: string]: string | undefined }>
  numbers?: Array<{ v: string; en: string; tr?: string; [lang: string]: string | undefined }>
  heroLandmarks?: string[]
  heroBannerRender?: string
  historicMaps?: Array<{ src: string; en: string; tr?: string; [lang: string]: string | undefined }>
  posterBullets?: { en: string[]; tr?: string[]; [lang: string]: string[] | undefined }
}

export interface CityCameraConfig {
  explore: { bearing: number; elev: number; dist: number }
  planHeight: number
  maxDistance: number
}

export type PackBuilder = (opts: Record<string, unknown>) => THREE.Group

export interface CityPack {
  id: string
  name: L10n
  subtitle: L10n
  tagline: L10n
  loadingText?: L10n
  planNote?: L10n
  /** Supported content languages; 'en' must always be present as fallback. */
  languages: string[]
  /** Base URL for city-specific public assets (e.g. '/cities/hierapolis'). */
  assetBase: string
  /** [lat, lon] focal centre for default explore & plan framing. */
  center: LL
  /** Geographic extent of the terrain / imagery. */
  bbox: Bounds
  /** EGM96 geoid undulation (m) for aligning Google 3D Tiles to local DEM. */
  geoidOffsetM: number
  defaultCamera: CityCameraConfig
  defaultYear: number
  /** Present-day cutoff for packs with speculative future scenes. */
  todayYear?: number
  yearRange: [number, number]
  capabilities: CityCapabilities
  eras: CityEra[]
  timeline: TimelineEvent[]
  modernTimeline: TimelineEvent[]
  landmarks: Landmark[]
  plan: CityPlan
  planView: CityPlanView
  ruins: RuinShape[]
  ruinLabels: Array<{ en: string; tr?: string; lat: number; lon: number }>
  tour: TourStep[]
  viewpoints: Viewpoint[]
  credits: string[]
  /** Optional Hippodamian street grid & residential fill. */
  grid?: CityGrid
  /** Optional playable characters (used only when capabilities.walk is true). */
  characters?: Character[]
  eraLabels?: Record<string, { en: string; tr?: string; years: L10n }>
  barks?: Bark[]
  /** Optional pack-specific monument builders. */
  builders?: Record<string, PackBuilder>
  /** Optional custom water/effects feature flags for this city. */
  waterPreset?: 'hierapolis' | 'none'
  mistLandmarkId?: string
  /** Optional environment HDR for AR viewer (defaults to shared HDR). */
  envHdr?: string
  /** Optional printable guide / poster / wall-map metadata. */
  print?: CityPrintConfig
}

export interface CitySummary {
  id: string
  name: L10n
  subtitle: L10n
  region: L10n
  languages: string[]
  capabilities: CityCapabilities
  load: () => Promise<CityPack>
}

const SHARED_PREFIXES = ['/tex/', '/models/citizens/', '/models/animals/', '/brand/', '/audio/sfx/']

/** Resolve a city-specific asset path against pack.assetBase while leaving shared engine assets untouched. */
export function cityAsset(pack: Pick<CityPack, 'assetBase'>, path: string): string {
  if (!path) return path
  if (/^https?:\/\//.test(path) || path.startsWith('data:') || path.startsWith('blob:')) return path
  if (pack.assetBase && path.startsWith(pack.assetBase + '/')) return path
  if (SHARED_PREFIXES.some((p) => path.startsWith(p))) return path
  const base = pack.assetBase.replace(/\/$/, '')
  const rel = path.startsWith('/') ? path : `/${path}`
  return base ? `${base}${rel}` : rel
}
