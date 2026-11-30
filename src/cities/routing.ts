export type RouteKind = 'home' | 'guide' | 'wallmap' | 'poster' | 'place'

export interface ParsedRoute {
  cityId: string
  route: RouteKind
  placeId?: string
  unknownCity?: boolean
}

const LEGACY_ROUTES = new Set<RouteKind>(['guide', 'wallmap', 'poster', 'place'])

/**
 * Parse hash routes with backward-compatible Hierapolis aliases:
 * - `#/guide`, `#/wallmap`, `#/poster`, `#/place/<id>` -> cityId = 'hierapolis'
 * - `#/<city>`, `#/<city>/guide`, `#/<city>/wallmap`, `#/<city>/poster`, `#/<city>/place/<id>`
 * Unknown city IDs fall back cleanly to defaultCity without throwing.
 */
export function parseHashRoute(hash: string, knownCities: readonly string[], defaultCity = 'hierapolis'): ParsedRoute {
  const clean = (hash || '').replace(/^#\/?/, '').split('?')[0].replace(/\/+$/, '')
  if (!clean) return { cityId: defaultCity, route: 'home' }
  const parts = clean.split('/').filter(Boolean)
  const first = parts[0]

  // Legacy Hierapolis aliases (no city prefix)
  if (LEGACY_ROUTES.has(first as RouteKind)) {
    if (first === 'place') return { cityId: defaultCity, route: 'place', placeId: parts[1] }
    return { cityId: defaultCity, route: first as RouteKind }
  }

  // City-prefixed route: #/<city>/...
  const isKnown = knownCities.includes(first)
  const cityId = isKnown ? first : defaultCity
  const rest = parts[1]
  if (!rest) return { cityId, route: 'home', unknownCity: !isKnown }
  if (rest === 'place') return { cityId, route: 'place', placeId: parts[2], unknownCity: !isKnown }
  if (rest === 'guide' || rest === 'wallmap' || rest === 'poster') {
    return { cityId, route: rest, unknownCity: !isKnown }
  }
  return { cityId, route: 'home', unknownCity: !isKnown }
}

export function cityHash(cityId: string, sub?: '' | 'guide' | 'wallmap' | 'poster' | `place/${string}`): string {
  if (!sub) return `#/${cityId}`
  return `#/${cityId}/${sub}`
}
