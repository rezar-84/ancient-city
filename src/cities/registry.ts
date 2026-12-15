import type { CityPack, CitySummary } from './types'
import { getCity, setActiveCity } from './active'
import { useApp } from '../store'
import { setMusic, stopVoice } from '../audio/engine'
import { stopCharacterVoice } from '../audio/characterVoice'
import { clearFootprints } from '../scene/footprints'
import { clearCityGridCaches } from '../scene/CityGrid'
import { clearTorchSpots } from '../scene/Torches'
import { pickL10n } from '../content/types'

export const CITY_LIST: CitySummary[] = [
  {
    id: 'hierapolis',
    name: { en: 'Hierapolis', tr: 'Hierapolis' },
    subtitle: {
      en: 'The Holy City above the white terraces of Pamukkale',
      tr: "Pamukkale'nin beyaz travertenleri üzerindeki Kutsal Kent",
    },
    region: { en: 'Phrygia · Denizli', tr: 'Frigya · Denizli' },
    languages: ['en', 'tr'],
    capabilities: { walk: true, ar: true, print: true },
    load: () => import('./hierapolis').then((m) => m.hierapolisPack),
  },
  {
    id: 'aphrodisias',
    name: { en: 'Aphrodisias', tr: 'Afrodisias' },
    subtitle: {
      en: 'The Marble City of Sculptors in Caria',
      tr: 'Karya’nın Mermer ve Heykeltıraşlar Kenti',
    },
    region: { en: 'Caria · Aydın', tr: 'Karya · Aydın' },
    languages: ['en', 'tr'],
    capabilities: { walk: true, ar: true, print: true },
    load: () => import('./aphrodisias').then((m) => m.aphrodisiasPack),
  },
  {
    id: 'ephesus',
    name: { en: 'Ephesus', tr: 'Efes' },
    subtitle: {
      en: 'The Great Harbour Metropolis of Roman Asia',
      tr: 'Roma Asya Eyaleti’nin Büyük Liman Metropolü',
    },
    region: { en: 'Ionia · İzmir', tr: 'İyonya · İzmir' },
    languages: ['en', 'tr'],
    capabilities: { walk: false, ar: true, print: true },
    load: () => import('./ephesus').then((m) => m.ephesusPack),
  },
  {
    id: "izmir", name: { en: "İzmir", tr: "İzmir" },
    subtitle: { en: "From Yeşilova to an imagined 2046", tr: "Yeşilova’dan hayalimizdeki 2046’ya" },
    region: { en: "İzmir Bay", tr: "İzmir Körfezi" }, languages: ["en", "tr"],
    capabilities: { walk: false, ar: false, print: true },
    load: () => import("./izmir").then((m) => m.izmirPack),
  },
]

export function knownCityIds(): string[] {
  return CITY_LIST.map((c) => c.id)
}

export function updateDocumentMeta(pack: CityPack, lang: string) {
  if (typeof document === 'undefined') return
  const name = pickL10n(pack.name, lang)
  const sub = pickL10n(pack.subtitle, lang)
  document.title = `${name} — Ancient Cities 3D`
  const meta = document.querySelector('meta[name="description"]')
  if (meta) meta.setAttribute('content', `${name} — ${sub}`)
}

const loadedPacks = new Map<string, CityPack>()

/** Switch the active city with full audio/cache/store teardown. */
export async function switchCity(id: string): Promise<CityPack> {
  const summary = CITY_LIST.find((c) => c.id === id) ?? CITY_LIST[0]
  const current = getCity()
  if (current.id === summary.id && loadedPacks.has(summary.id)) {
    updateDocumentMeta(current, useApp.getState().lang)
    return current
  }

  const pack = loadedPacks.get(summary.id) ?? await summary.load()
  loadedPacks.set(summary.id, pack)

  // Tear down active audio & module-level scene caches before mounting the next city
  stopVoice()
  stopCharacterVoice()
  setMusic(null, 0.2)
  clearFootprints()
  clearCityGridCaches()
  clearTorchSpots()

  setActiveCity(pack)
  const app = useApp.getState()
  app.resetForCity(pack.id, pack.defaultYear)
  if (!pack.languages.includes(app.lang)) {
    app.setLang(pack.languages.includes('en') ? 'en' : (pack.languages[0] as 'en' | 'tr'))
  }
  updateDocumentMeta(pack, useApp.getState().lang)
  return pack
}
