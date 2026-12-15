export type L10n = { en: string; tr: string } & Partial<Record<string, string>>
export type L10nList = { en: string[]; tr: string[] } & Partial<Record<string, string[]>>
export type Category = 'gate' | 'civic' | 'sacred' | 'leisure' | 'funerary' | 'nature' | 'christian' | 'defence'

export interface Source { title: string; url: string }
export interface Img { src: string; credit: string; caption?: L10n; kind?: 'photo' | 'archive'; title?: string; url?: string }

export interface LandmarkEraPhases {
  splitYear: number
  earlyOpts?: Record<string, unknown>
  lateOpts?: Record<string, unknown>
}

export interface Landmark {
  id: string
  name: L10n
  /** name used in the 'Today' view when the monument has a modern use (e.g. museum) */
  nameToday?: L10n
  /** WGS84 position of the monument centre */
  lat: number
  lon: number
  category: Category
  /** construction year (negative = BC) and end of use, for the timeline */
  built: number
  until?: number
  /** human-readable period label */
  period: L10n
  summary: L10n
  facts: L10nList
  didYouKnow?: L10n
  /** contested or uncertain points, shown with a flag */
  disputed?: L10n
  /** current photos */
  images: Img[]
  /** reconstruction renders captured from the 3D scene (public/cities/<id>/renders) */
  renders?: string[]
  /** AI-generated period paintings (public/cities/<id>/art), shown after the renders and labelled as illustrations */
  paintings?: string[]
  sources: Source[]
  /** procedural builder from src/scene/generators or pack.builders */
  builder?: string
  builderOpts?: Record<string, unknown>
  /** rotation of the building around Y, degrees (0 = front faces south/+Z) */
  rotation?: number
  /** camera framing when focused: bearing (deg from south), elevation (deg), distance (m) */
  view?: { bearing: number; elev: number; dist: number }
  /** height of the pin above ground (m) */
  pinHeight?: number
  /** optional horizontal CSS offset (px) to separate close pins */
  pinOffsetX?: number
  /** glTF model for detail / AR view */
  model?: { glb: string; usdz?: string; credit: string }
  audio?: Record<string, string | undefined>
  /** crowd/walker can pass through this monument (gates, streets) */
  passable?: boolean
  /** interior lamp/brazier glow at dusk/night */
  interiorGlow?: boolean | { heightOffset?: number }
  /** vertical offset from terrain height at centre (m), overrides builder default */
  groundOffset?: number
  /** dual-phase monument (e.g. Hellenistic vs Roman rebuild) */
  eraPhases?: LandmarkEraPhases
  /** place a sacrificial altar beside this standing sanctuary */
  altar?: boolean
  /** explicit obstacle footprint for non-builder landmarks (e.g. sacred pool) */
  footprint?: { halfW: number; halfD: number; height?: number }
}

export interface TimelineEvent { year: number; label: L10n; detail?: L10n; source?: string }

/** Pick localised string with English fallback. */
export function pickL10n(record: { en: string; [lang: string]: unknown } | undefined, lang: string): string {
  if (!record) return ''
  const v = record[lang]
  return typeof v === 'string' ? v : record.en ?? ''
}

/** Pick localised string array with English fallback. */
export function pickL10nList(record: L10nList | undefined, lang: string): string[] {
  if (!record) return []
  return record[lang] ?? record.en ?? []
}

/** Era-aware display name. */
export function lname(l: Pick<Landmark, 'name' | 'nameToday'>, lang: string, era: 'ancient' | 'today' = 'ancient') {
  return pickL10n(era === 'today' && l.nameToday ? l.nameToday : l.name, lang)
}
