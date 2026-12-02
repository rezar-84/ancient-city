import type { L10n } from './types'

type LL = [number, number] // [lat, lon]

export interface PlanZone { id: string; kind: 'necropolis' | 'travertine' | 'sacred' | 'civic'; label?: L10n; poly: LL[] }
export interface PlanStreet {
  line: LL[]; main?: boolean; colonnade?: boolean; built?: number; until?: number
  /** Colonnaded streets only: carriageway width and portico depth in metres (default 14 and 6). */
  carriageway?: number; portico?: number
  /** build the portico on one side only, seen walking along `line` from its first point (default both) */
  porticoSide?: 'left' | 'right'
}

/**
 * Schematic archaeological plan. Geometry traced from OpenStreetMap (archaeological mapping of the
 * site by OSM contributors, see research/geo) cross-checked against published MAIER site plans.
 */
export const PLAN = {
  wallsBuilt: 390,
  wallsUntil: 1354,
  // Late-Roman / Byzantine circuit (c. AD 400): OSM "Byzantine Wall" ways, merged in order
  walls: [
    [[37.93021, 29.1211], [37.93026, 29.12145], [37.93031, 29.12171]],
    [[37.93036, 29.12196], [37.93042, 29.12211], [37.9304, 29.12224], [37.93033, 29.12255], [37.93039, 29.12283]],
    [[37.93047, 29.12309], [37.92997, 29.12345], [37.93025, 29.12416], [37.93045, 29.12464], [37.93056, 29.12491], [37.93028, 29.12511], [37.93067, 29.12594]],
    [[37.93009, 29.12773], [37.9301, 29.12822], [37.92995, 29.12853], [37.92991, 29.12884], [37.92983, 29.12949]],
    [[37.92982, 29.12956], [37.92965, 29.13008], [37.92952, 29.13023], [37.92899, 29.13067], [37.92847, 29.13073], [37.92796, 29.13094], [37.92745, 29.13122], [37.92668, 29.13122], [37.92588, 29.13092], [37.92541, 29.13071], [37.92442, 29.13078], [37.92375, 29.13092]],
    [[37.92375, 29.13092], [37.92332, 29.13075], [37.92307, 29.1305], [37.92298, 29.13013], [37.92284, 29.12974], [37.92264, 29.12936], [37.92241, 29.129]],
    [[37.92233, 29.12874], [37.92203, 29.12768], [37.92178, 29.1269], [37.92174, 29.12676], [37.92187, 29.1263]],
  ] as LL[][],
  streets: [
    // Plateia / Frontinus Street: Frontinus Gate -> South Byzantine Gate (bearing ~30° east of south)
    { line: [[37.93175, 29.12198], [37.93043, 29.12294], [37.93031, 29.12307], [37.92936, 29.12372], [37.92577, 29.12641], [37.92308, 29.1284], [37.92237, 29.12886]], main: true, colonnade: true, built: 85 },
    // road north to Tripolis through the Northern Necropolis (Laodicea lies south, beyond the South Gate)
    { line: [[37.94, 29.1195], [37.9372, 29.1203], [37.9345, 29.1204], [37.93175, 29.12199]] },
    // cross street to the theatre (schematic)
    { line: [[37.92744, 29.12514], [37.92688, 29.12874]] },
  ] as PlanStreet[],
  zones: [
    { id: 'nec-n', kind: 'necropolis', label: { en: 'Northern Necropolis', tr: 'Kuzey Nekropol' }, poly: [[37.94039, 29.11883], [37.94030, 29.11871], [37.93980, 29.11999], [37.93921, 29.12069], [37.93760, 29.11996], [37.93721, 29.11982], [37.93579, 29.11995], [37.93504, 29.11938], [37.93469, 29.11971], [37.93450, 29.11972], [37.93449, 29.12005], [37.93439, 29.12044], [37.93477, 29.12110], [37.93655, 29.12087], [37.93733, 29.12087], [37.93930, 29.12158], [37.93956, 29.12091], [37.94012, 29.12013]] },
    { id: 'nec-e', kind: 'necropolis', label: { en: 'Eastern Necropolis', tr: 'Doğu Nekropol' }, poly: [[37.9276, 29.1314], [37.92806, 29.13128], [37.92848, 29.13196], [37.92811, 29.13296], [37.92779, 29.13337], [37.92724, 29.1334], [37.92625, 29.13316], [37.92505, 29.13255], [37.92466, 29.13174], [37.92474, 29.13094], [37.92541, 29.13085], [37.92675, 29.13132]] },
    { id: 'nec-s', kind: 'necropolis', label: { en: 'Southern Necropolis', tr: 'Güney Nekropol' }, poly: [[37.92185, 29.13036], [37.92235, 29.13037], [37.92242, 29.131], [37.92255, 29.1311], [37.92227, 29.13174], [37.9219, 29.13231], [37.92137, 29.13228], [37.92095, 29.13193], [37.92085, 29.13155], [37.92095, 29.13068], [37.92142, 29.13037]] },
    { id: 'nec-ne', kind: 'necropolis', poly: [[37.93195, 29.12737], [37.93175, 29.12839], [37.93183, 29.12943], [37.9312, 29.12941], [37.93064, 29.12922], [37.93049, 29.12869], [37.93054, 29.12776], [37.93088, 29.12717], [37.93096, 29.12666], [37.93181, 29.12678]] },
    { id: 'trav', kind: 'travertine', label: { en: 'Travertine terraces', tr: 'Traverten terasları' }, poly: [[37.92465, 29.12318], [37.92444, 29.12389], [37.92303, 29.12518], [37.92183, 29.1256], [37.91956, 29.12769], [37.91887, 29.12665], [37.91976, 29.12408], [37.9203, 29.12351], [37.92163, 29.1225], [37.92134, 29.12098], [37.92163, 29.12005], [37.92225, 29.12055], [37.92224, 29.11894], [37.92501, 29.11792], [37.92725, 29.11812], [37.92854, 29.12039], [37.92946, 29.12077], [37.93014, 29.12087], [37.9288, 29.12236], [37.92753, 29.12235], [37.92671, 29.12328], [37.9251, 29.12187], [37.92483, 29.12061], [37.92438, 29.12045], [37.92413, 29.12204]] },
    { id: 'apollo', kind: 'sacred', label: { en: 'Sanctuary of Apollo', tr: 'Apollon Kutsal Alanı' }, poly: [[37.92704, 29.12612], [37.92709, 29.12628], [37.92684, 29.12648], [37.92676, 29.12633], [37.92658, 29.12647], [37.92685, 29.12706], [37.92726, 29.1267], [37.92724, 29.12656]] },
    { id: 'agora', kind: 'civic', label: { en: 'Agora', tr: 'Agora' }, poly: [[37.93199, 29.12203], [37.93264, 29.1234], [37.93058, 29.1249], [37.92995, 29.12347]] },
  ] as PlanZone[],
}

/** Extent of the printable plan and its satellite underlay (public/terrain/sat_2k.jpg covers the terrain bbox). */
export const PLAN_VIEW = {
  s: 37.9195, n: 37.9405, w: 29.1165, e: 29.1345,
  underlay: '/terrain/sat_2k.jpg',
  imgBox: { s: 37.91, n: 37.94, w: 29.105, e: 29.143 },
}
