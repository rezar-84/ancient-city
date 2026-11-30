import type { CityPack } from '../types'
import { LANDMARKS } from '../../content/landmarks'
import { PLAN, PLAN_VIEW } from '../../content/plan'
import { GRID } from '../../content/grid'
import { ERAS, MODERN, TIMELINE } from '../../content/timeline'
import { RUINS, RUIN_LABELS } from '../../content/ruins'
import { TOUR } from '../../content/tour'
import { VIEWPOINTS } from '../../content/viewpoints'
import { CHARACTERS, ERA_LABEL } from '../../content/characters'
import { BARKS } from '../../content/barks'
import { CREDITS } from '../../content/credits'
import { GLOSSARY, NUMBERS } from '../../guide/printContent'

export const hierapolisPack: CityPack = {
  id: 'hierapolis',
  name: { en: 'Hierapolis', tr: 'Hierapolis' },
  subtitle: {
    en: 'The Holy City above the white terraces of Pamukkale',
    tr: "Pamukkale'nin beyaz travertenleri üzerindeki Kutsal Kent",
  },
  tagline: {
    en: 'Phrygia · Hellenistic foundation to the 14th century AD · UNESCO World Heritage since 1988',
    tr: "Frigya · Helenistik kuruluştan MS 14. yüzyıla · 1988'den beri UNESCO Dünya Mirası",
  },
  loadingText: {
    en: 'Raising the city from the travertine…',
    tr: 'Kent travertenden yükseliyor…',
  },
  planNote: {
    en: 'Schematic plan drawn after published excavation plans (Italian Archaeological Mission, MAIER) and satellite imagery. Contours every 5 m.',
    tr: 'Yayımlanmış kazı planları (İtalyan Arkeoloji Heyeti, MAIER) ve uydu görüntülerinden çizilmiş şematik plan. Eş yükselti eğrileri 5 m aralıklı.',
  },
  languages: ['en', 'tr'],
  // Phase 0 keeps root assetBase '' until Phase 1 moves city assets into public/cities/hierapolis
  assetBase: '',
  center: [37.9282, 29.1258],
  bbox: { s: 37.91, n: 37.94, w: 29.105, e: 29.143 },
  geoidOffsetM: 36,
  defaultCamera: {
    explore: { bearing: 235, elev: 32, dist: 1350 },
    planHeight: 1900,
    maxDistance: 3200,
  },
  defaultYear: 200,
  yearRange: [-200, 1400],
  capabilities: { walk: true, ar: true, print: true },
  eras: ERAS,
  timeline: TIMELINE,
  modernTimeline: MODERN,
  landmarks: LANDMARKS,
  plan: PLAN,
  planView: PLAN_VIEW,
  ruins: RUINS,
  ruinLabels: RUIN_LABELS,
  tour: TOUR,
  viewpoints: VIEWPOINTS,
  credits: CREDITS,
  grid: GRID,
  characters: CHARACTERS,
  eraLabels: ERA_LABEL,
  barks: BARKS,
  waterPreset: 'hierapolis',
  mistLandmarkId: 'ploutonion',
  envHdr: '/models/env-hierapolis.hdr',
  print: {
    glossary: GLOSSARY,
    numbers: NUMBERS,
    heroLandmarks: ['theatre', 'frontinus-gate', 'apollo', 'martyrium', 'agora', 'baths'],
    heroBannerRender: '/renders/theatre-2.jpg',
    historicMaps: [
      { src: '/img/plan_1.jpg', en: 'Léon de Laborde, plan of 1838', tr: 'Léon de Laborde, 1838 planı' },
      { src: '/img/plan_7.jpg', en: 'Carl Humann, survey of 1887', tr: 'Carl Humann, 1887 araştırması' },
    ],
  },
}

export default hierapolisPack
