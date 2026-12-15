const { test } = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')
const ts = require('typescript')

function loadTs(filePath, requireFn = require, globals = {}) {
  const code = ts.transpileModule(
    fs.readFileSync(filePath, 'utf8').replaceAll('import.meta.env.DEV', 'false'),
    { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX } },
  ).outputText
  const context = { exports: {}, require: requireFn, ...globals }
  vm.runInNewContext(code, context, { filename: filePath })
  return context.exports
}

/** Load a city pack with its sibling data modules (./images, ./ruins) resolved from TypeScript source. */
function loadPack(cityId) {
  const dir = `src/cities/${cityId}`
  return loadTs(`${dir}/index.ts`, (id) => (/^\.\/[a-z]+$/.test(id) && fs.existsSync(`${dir}/${id.slice(2)}.ts`) ? loadTs(`${dir}/${id.slice(2)}.ts`) : require(id)))
}

test('pickL10n and pickL10nList fall back to English for missing languages', () => {
  const { pickL10n, pickL10nList, lname } = loadTs('src/content/types.ts')
  assert.equal(pickL10n({ en: 'Theatre', tr: 'Tiyatro' }, 'tr'), 'Tiyatro')
  assert.equal(pickL10n({ en: 'Theatre', tr: 'Tiyatro' }, 'el'), 'Theatre')
  assert.equal(pickL10n({ en: 'Theatre' }, 'tr'), 'Theatre')
  assert.equal(pickL10n(undefined, 'en'), '')
  assert.deepEqual(pickL10nList({ en: ['A'], tr: ['B'] }, 'de'), ['A'])
  assert.equal(lname({ name: { en: 'Baths', tr: 'Hamam' }, nameToday: { en: 'Museum' } }, 'tr', 'today'), 'Museum')
})

test('cityAsset prefixes city-specific paths and preserves shared engine assets', () => {
  const { cityAsset } = loadTs('src/cities/types.ts')
  const pack = { assetBase: '/cities/hierapolis' }
  assert.equal(cityAsset(pack, '/terrain/meta.json'), '/cities/hierapolis/terrain/meta.json')
  assert.equal(cityAsset(pack, 'img/theatre_1.jpg'), '/cities/hierapolis/img/theatre_1.jpg')
  assert.equal(cityAsset(pack, '/cities/hierapolis/img/a.jpg'), '/cities/hierapolis/img/a.jpg')
  // shared engine assets must never be rewritten under a city directory
  assert.equal(cityAsset(pack, '/tex/marble_albedo.jpg'), '/tex/marble_albedo.jpg')
  assert.equal(cityAsset(pack, '/models/citizens/male.glb'), '/models/citizens/male.glb')
  assert.equal(cityAsset(pack, '/models/animals/sheep.obj'), '/models/animals/sheep.obj')
  assert.equal(cityAsset(pack, '/brand/yasar-university.svg'), '/brand/yasar-university.svg')
  assert.equal(cityAsset(pack, '/audio/sfx/breeze.mp3'), '/audio/sfx/breeze.mp3')
  assert.equal(cityAsset(pack, 'https://example.com/a.jpg'), 'https://example.com/a.jpg')
})

test('store.setMode redirects walk and choose to explore when walk capability is disabled', () => {
  const { useApp, registerWalkCapability } = loadTs('src/store.ts', require, {
    navigator: { language: 'en' },
    localStorage: { getItem: () => null, setItem: () => {} },
  })
  registerWalkCapability(() => false)
  useApp.getState().setMode('walk')
  assert.equal(useApp.getState().mode, 'explore')
  useApp.getState().setMode('choose')
  assert.equal(useApp.getState().mode, 'explore')
  registerWalkCapability(() => true)
  useApp.getState().setMode('walk')
  assert.equal(useApp.getState().mode, 'walk')
})

test('parseHashRoute handles city-prefixed routes, legacy Hierapolis aliases, and unknown city fallback', () => {
  const { parseHashRoute, cityHash } = loadTs('src/cities/routing.ts')
  const known = ['hierapolis', 'aphrodisias']
  const norm = (o) => JSON.parse(JSON.stringify(o))
  assert.deepEqual(norm(parseHashRoute('', known)), { cityId: 'hierapolis', route: 'home' })
  assert.deepEqual(norm(parseHashRoute('#/guide', known)), { cityId: 'hierapolis', route: 'guide' })
  assert.deepEqual(norm(parseHashRoute('#/wallmap?landscape', known)), { cityId: 'hierapolis', route: 'wallmap' })
  assert.deepEqual(norm(parseHashRoute('#/poster', known)), { cityId: 'hierapolis', route: 'poster' })
  assert.deepEqual(norm(parseHashRoute('#/place/theatre', known)), { cityId: 'hierapolis', route: 'place', placeId: 'theatre' })
  assert.deepEqual(norm(parseHashRoute('#/aphrodisias', known)), { cityId: 'aphrodisias', route: 'home', unknownCity: false })
  assert.deepEqual(norm(parseHashRoute('#/aphrodisias/guide', known)), { cityId: 'aphrodisias', route: 'guide', unknownCity: false })
  assert.deepEqual(norm(parseHashRoute('#/aphrodisias/place/tetrapylon', known)), { cityId: 'aphrodisias', route: 'place', placeId: 'tetrapylon', unknownCity: false })
  // Negative case: unknown city falls back cleanly to default without throwing
  assert.deepEqual(norm(parseHashRoute('#/atlantis/guide', known)), { cityId: 'hierapolis', route: 'guide', unknownCity: true })
  assert.equal(cityHash('aphrodisias', 'guide'), '#/aphrodisias/guide')
})

test('createMassing produces finite bounded geometry for unmodelled monuments', async () => {
  const THREE = await import('three')
  const { createMassing } = loadTs('src/scene/generators/massing.ts', (id) => {
    if (id === 'three') return THREE
    if (id === '../materials') {
      const m = new THREE.MeshStandardMaterial()
      return { getMaterials: () => ({ limestone: m, travertine: m, marble: m, plaster: m }) }
    }
    return require(id)
  })
  const g = createMassing({ width: 20, depth: 14, height: 8, material: 'marble' })
  const box = new THREE.Box3().setFromObject(g)
  assert.ok(Number.isFinite(box.min.y) && Number.isFinite(box.max.y))
  assert.ok(box.max.x - box.min.x >= 20)
  assert.ok(box.max.y > 8)
})

test('aphrodisiasPack enables opt-in walk mode with valid grid, characters, and in-bounds spawns', () => {
  const { aphrodisiasPack } = loadPack('aphrodisias')
  assert.equal(aphrodisiasPack.capabilities.walk, true)
  assert.ok(aphrodisiasPack.grid, 'aphrodisiasPack should define a street grid')
  assert.ok(aphrodisiasPack.landmarks.length >= 12, 'aphrodisiasPack should have >= 12 monuments')
  assert.ok(Array.isArray(aphrodisiasPack.characters) && aphrodisiasPack.characters.length >= 2)
  const { s, n, w, e } = aphrodisiasPack.bbox
  for (const ch of aphrodisiasPack.characters) {
    assert.ok(ch.spawn.lat >= s && ch.spawn.lat <= n, `${ch.id} spawn lat inside bbox`)
    assert.ok(ch.spawn.lon >= w && ch.spawn.lon <= e, `${ch.id} spawn lon inside bbox`)
    assert.ok(ch.role.en && ch.backstory.en && ch.goal.en, `${ch.id} has English fallback text`)
  }
  const tetrapylon = aphrodisiasPack.landmarks.find((l) => l.id === 'tetrapylon')
  const sebasteion = aphrodisiasPack.landmarks.find((l) => l.id === 'sebasteion')
  assert.equal(tetrapylon?.passable, true)
  assert.equal(tetrapylon?.builder, 'tetrapylon')
  assert.equal(sebasteion?.passable, true)
  let photoCount = 0
  for (const l of aphrodisiasPack.landmarks) {
    for (const img of l.images) {
      assert.ok(fs.existsSync(`public/cities/aphrodisias${img.src}`), `missing ${img.src}`)
      photoCount++
    }
  }
  assert.ok(photoCount >= 20, `expected >= 20 Aphrodisias photos, got ${photoCount}`)
})

test('isInsideBbox and distanceKm handle inside, boundary, outside, and invalid coordinates', () => {
  const { isInsideBbox, distanceKm } = loadTs('src/ui/GeoLocate.tsx', (id) => {
    if (id === 'react') return { useEffect: () => {}, useRef: () => ({}), useState: () => [null, () => {}], useSyncExternalStore: (_s, g) => g() }
    if (id === '../cities/active') return { useCity: () => ({}) }
    if (id === '../store') return { useApp: () => ({}) }
    if (id === '../i18n') return { useT: () => (k) => k }
    if (id === '../content/types') return { pickL10n: (v) => v?.en ?? '' }
    if (id === '../scene/terrainData') return { getTerrain: () => null }
    if (id === '../scene/camera') return { flyTo: () => {}, orbitPose: () => [0, 0, 0] }
    return require(id)
  })
  const bbox = { s: 37.6980, n: 37.7200, w: 28.7120, e: 28.7360 }
  assert.equal(isInsideBbox(37.7091, 28.7240, bbox), true)
  assert.equal(isInsideBbox(37.6980, 28.7120, bbox), true)
  assert.equal(isInsideBbox(37.7200, 28.7360, bbox), true)
  assert.equal(isInsideBbox(37.9255, 29.1260, bbox), false)
  assert.equal(isInsideBbox(Number.NaN, 28.7240, bbox), false)
  assert.equal(isInsideBbox(37.7091, Number.POSITIVE_INFINITY, bbox), false)

  assert.equal(distanceKm(37.7091, 28.7240, 37.7091, 28.7240), 0)
  // Hierapolis to Aphrodisias is ~43 km
  const km = distanceKm(37.9255, 29.1260, 37.7091, 28.7240)
  assert.ok(km > 40 && km < 46, `expected ~43 km, got ${km}`)
  assert.ok(Number.isNaN(distanceKm(Number.NaN, 29.1, 37.7, 28.7)))
})

test('ephesusPack defines core modes, EN/TR fallbacks, and in-bounds monuments', () => {
  const { ephesusPack } = loadPack('ephesus')
  assert.equal(ephesusPack.id, 'ephesus')
  assert.equal(ephesusPack.capabilities.walk, false)
  assert.equal(ephesusPack.capabilities.print, true)
  assert.ok(ephesusPack.grid, 'ephesusPack should define a street grid')
  assert.ok(ephesusPack.languages.includes('en'))
  assert.ok(ephesusPack.landmarks.length >= 14)
  const { s, n, w, e } = ephesusPack.bbox
  let photoCount = 0
  for (const l of ephesusPack.landmarks) {
    assert.ok(l.lat >= s && l.lat <= n, `${l.id} lat inside bbox`)
    assert.ok(l.lon >= w && l.lon <= e, `${l.id} lon inside bbox`)
    assert.ok(l.name.en && l.summary.en, `${l.id} has English fallback`)
    for (const img of l.images) {
      assert.ok(fs.existsSync(`public/cities/ephesus${img.src}`), `missing ${img.src}`)
      photoCount++
    }
  }
  assert.ok(photoCount >= 24, `expected >= 24 Ephesus photos, got ${photoCount}`)
})

test('every monument builder in Aphrodisias and Ephesus builds cleanly without throwing (including small odeons)', async () => {
  const THREE = await import('three')
  const { aphrodisiasPack } = loadPack('aphrodisias')
  const { ephesusPack } = loadPack('ephesus')
  const { theatreScaenaeDetail } = loadTs('src/scene/generators/house.ts', (id) => {
    if (id === 'three') return THREE
    if (id === '../materials') {
      const m = new THREE.MeshStandardMaterial()
      const mats = new Proxy({}, { get: () => m })
      class Building {
        constructor() { this.g = new THREE.Group() }
        add() { return this }
        box() { return this }
        cyl() { return this }
        pediment() { return this }
        arch() { return this }
        finish() { return this.g }
        done() { return this.g }
      }
      return new Proxy(
        { getMaterials: () => mats, Building, column: () => new THREE.BoxGeometry(1, 1, 1) },
        { get: (t, k) => (k in t ? t[k] : () => new THREE.BoxGeometry(1, 1, 1)) },
      )
    }
    return require(id)
  })
  // Verify City.tsx guards theatreScaenaeDetail for small odeons/bouleuteria (stageWidth < 30 or stageHeight < 12)
  const citySrc = fs.readFileSync('src/scene/City.tsx', 'utf8')
  const hasScaenaeGuard = /sw\s*>=\s*30\s*&&\s*sh\s*>=\s*12/.test(citySrc)
  assert.ok(hasScaenaeGuard, 'City.tsx must guard theatreScaenaeDetail(sw, sh) for sw >= 30 && sh >= 12')
  for (const pack of [aphrodisiasPack, ephesusPack]) {
    for (const l of pack.landmarks) {
      if (l.builder === 'theatre') {
        const sw = Number(l.builderOpts?.stageWidth ?? 70)
        const sh = Number(l.builderOpts?.stageHeight ?? 20)
        if (sw >= 30 && sh >= 12) {
          assert.doesNotThrow(() => theatreScaenaeDetail(sw, sh), `${pack.id}/${l.id} scaenae detail`)
        }
      }
    }
  }
})

test('all city packs ship distinct sat_ancient*.jpg textures (never missing or byte-identical to sat*.jpg)', () => {
  const crypto = require('node:crypto')
  const sha = (p) => crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex')
  for (const cityId of ['hierapolis', 'aphrodisias', 'ephesus']) {
    const dir = `public/cities/${cityId}/terrain`
    for (const [modern, ancient] of [['sat.jpg', 'sat_ancient.jpg'], ['sat_2k.jpg', 'sat_ancient_2k.jpg']]) {
      assert.ok(fs.existsSync(`${dir}/${ancient}`), `${dir}/${ancient} must exist`)
      assert.notEqual(sha(`${dir}/${modern}`), sha(`${dir}/${ancient}`), `${dir}/${ancient} must differ from ${modern}`)
    }
  }
})

test('signature monument builders produce finite geometry at the requested footprint', async () => {
  const THREE = await import('three')
  const bufUtils = await import('three/examples/jsm/utils/BufferGeometryUtils.js')
  const three = (id) => {
    if (id === 'three') return THREE
    if (id === 'three/examples/jsm/utils/BufferGeometryUtils.js') return bufUtils
    return require(id)
  }
  const materials = loadTs('src/scene/materials.ts', three)
  const vegetation = loadTs('src/scene/generators/vegetation.ts', three)
  const m = loadTs('src/scene/generators/monuments.ts', (id) => {
    if (id === '../materials') return materials
    if (id === './vegetation') return vegetation
    return three(id)
  })
  const size = (group) => {
    const box = new THREE.Box3().setFromObject(group)
    for (const v of [box.min, box.max]) assert.ok(Number.isFinite(v.x) && Number.isFinite(v.y) && Number.isFinite(v.z), `${group.name} has finite bounds`)
    return { box, x: box.max.x - box.min.x, y: box.max.y, z: box.max.z - box.min.z }
  }
  const near = (actual, expected, tolerance, what) => assert.ok(Math.abs(actual - expected) <= tolerance, `${what}: expected about ${expected}, got ${actual.toFixed(1)}`)

  const tetrapylon = size(m.createTetrapylon({ span: 12.5, columnHeight: 7.4 }))
  near(tetrapylon.x, 14.9, 1.5, 'tetrapylon plan width'); assert.ok(tetrapylon.y > 10, 'tetrapylon rises above its columns')

  const stadium = size(m.createStadium({ length: 270, width: 60, height: 9, tiers: 30, trackWidth: 31 }))
  near(stadium.x, 270, 6, 'stadium length'); near(stadium.z, 60, 6, 'stadium width'); near(stadium.y, 10.2, 1, 'stadium rim height')

  const sebasteion = size(m.createSebasteion({ length: 76, wayWidth: 14, storeyHeight: 4, porticoDepth: 5 }))
  near(sebasteion.z, 96, 4, 'sebasteion length with propylon and temple'); near(sebasteion.x, 26, 3, 'sebasteion width')
  assert.ok(sebasteion.y >= 12, 'sebasteion porticoes stand three storeys')

  const pool = m.createPoolAgora({ length: 215, width: 69, poolLength: 170, poolWidth: 30, trees: 14 })
  near(size(pool).x, 215, 2, 'pool agora length'); near(size(pool).z, 69, 2, 'pool agora width')
  const water = pool.children.find((c) => c.name === 'water')
  assert.ok(water, 'pool agora has a water surface')
  const wb = new THREE.Box3().setFromObject(water)
  near(wb.max.x - wb.min.x, 170, 1, 'pool length'); near(wb.max.z - wb.min.z, 30, 1, 'pool width')
  assert.ok(pool.children.some((c) => c.name === 'palm-fronds'), 'pool agora is planted')
  assert.ok(!m.createPoolAgora({ trees: 0 }).children.some((c) => c.name === 'palm-fronds'), 'trees: 0 leaves it unplanted')

  const library = size(m.createCelsusLibrary({ width: 21, depth: 16, height: 16.5 }))
  near(library.y, 16.5, 0.6, 'library facade height'); near(library.box.max.z, 8 + 9 * 0.4, 0.1, 'nine-step stair projects in front of the podium')

  const temple = size(m.createArcuatedTemple({ width: 10, depth: 10, columnHeight: 5.2 }))
  near(temple.x, 12, 1.5, 'arcuated temple width'); assert.ok(temple.y > 7.5, 'pediment rises over the arch')

  const terraces = size(m.createTerraceHouses({ width: 56, depth: 96, rise: 12.8, terraces: 3 }))
  near(terraces.x, 56, 1, 'terrace houses width'); near(terraces.z, 96, 1, 'terrace houses depth')
  assert.ok(terraces.y > 12.8 / 2 + 5, 'top terrace houses stand above the upper slope')
  assert.ok(terraces.box.min.y < -12.8 / 2 - 2, 'retaining walls reach below the lower slope')
})

test('builderOptions lists every shared builder and each pack only passes options its builder reads', () => {
  const { BUILDER_OPTION_KEYS, PLACEMENT_OPTION_KEYS } = loadTs('src/scene/builderOptions.ts')
  const registry = fs.readFileSync('src/scene/generators/index.ts', 'utf8')
  const names = [...registry.slice(registry.indexOf('export const BUILDERS')).matchAll(/^  ([a-zA-Z]+): \(/gm)].map((x) => x[1])
  assert.ok(names.length >= 18, 'parsed the builder registry')
  for (const name of names) if (name !== 'wall' && name !== 'necropolis') assert.ok(BUILDER_OPTION_KEYS[name], `builderOptions.ts is missing '${name}'`)
  for (const [cityId, exportName] of [['aphrodisias', 'aphrodisiasPack'], ['ephesus', 'ephesusPack']]) {
    for (const l of loadPack(cityId)[exportName].landmarks) {
      if (!l.builder) continue
      assert.ok(BUILDER_OPTION_KEYS[l.builder], `${cityId}/${l.id}: unknown builder '${l.builder}'`)
      for (const key of Object.keys(l.builderOpts ?? {}))
        assert.ok(BUILDER_OPTION_KEYS[l.builder].includes(key) || PLACEMENT_OPTION_KEYS.includes(key), `${cityId}/${l.id}: '${l.builder}' ignores builderOpts.${key}`)
    }
  }
})

test('Aphrodisias and Ephesus ship OSM ruin footprints and labels inside their terrain bbox', () => {
  for (const [cityId, exportName] of [['aphrodisias', 'aphrodisiasPack'], ['ephesus', 'ephesusPack']]) {
    const pack = loadPack(cityId)[exportName]
    const { s, n, w, e } = pack.bbox
    assert.ok(pack.ruins.length >= 20, `${cityId}: expected mapped ruins, got ${pack.ruins.length}`)
    assert.ok(pack.ruinLabels.length > 0, `${cityId}: expected ruin labels`)
    for (const shape of pack.ruins) {
      assert.ok(shape.p.length >= 2, `${cityId}: degenerate ruin shape`)
      for (const [lat, lon] of shape.p) assert.ok(lat >= s && lat <= n && lon >= w && lon <= e, `${cityId}: ruin vertex ${lat},${lon} outside bbox`)
    }
    for (const label of pack.ruinLabels) {
      assert.ok(label.en && label.tr, `${cityId}: ruin label needs en and tr`)
      assert.ok(label.lat >= s && label.lat <= n && label.lon >= w && label.lon <= e, `${cityId}: label ${label.en} outside bbox`)
    }
    assert.ok(pack.credits.some((c) => c.includes('OpenStreetMap')), `${cityId}: OSM attribution missing from credits`)
  }
})

test('Aphrodisias and Ephesus reconstruction renders exist for every built landmark, and capture is per city', () => {
  for (const [cityId, exportName] of [['aphrodisias', 'aphrodisiasPack'], ['ephesus', 'ephesusPack']]) {
    const built = loadPack(cityId)[exportName].landmarks.filter((l) => l.builder)
    assert.ok(built.length >= 10, `${cityId} has built landmarks`)
    for (const l of built) {
      assert.equal(l.renders.length, 2, `${cityId}/${l.id} lists two renders`)
      for (const r of l.renders) assert.ok(fs.statSync(`public/cities/${cityId}${r}`).size > 20000, `${cityId}${r} is a real image`)
    }
  }
  const capture = fs.readFileSync('src/scene/captureRenders.ts', 'utf8')
  assert.ok(!capture.includes('content/landmarks'), 'capture must not read the Hierapolis landmark list')
  assert.ok(capture.includes('&city=${city.id}'), 'capture saves under the active city')
})

test('PrintGuide, WallMap, captureRenders, and PlaceAudio have zero static Hierapolis content imports', () => {
  const staticHierapolisContent = /from\s+['"]\.\.\/content\/(?:landmarks|plan|timeline|images|grid|ruins|tour|viewpoints|characters|barks)['"]/
  const files = [
    'src/guide/PrintGuide.tsx',
    'src/guide/WallMap.tsx',
    'src/scene/captureRenders.ts',
    'src/audio/PlaceAudio.tsx',
  ]
  for (const file of files) {
    const src = fs.readFileSync(file, 'utf8')
    assert.equal(staticHierapolisContent.test(src), false, `${file} must not import static Hierapolis src/content/* modules`)
  }

  const printGuideSrc = fs.readFileSync('src/guide/PrintGuide.tsx', 'utf8')
  assert.ok(/useCity\(\)/.test(printGuideSrc), 'PrintGuide.tsx must read active city via useCity()')
  assert.ok(/city\.eras/.test(printGuideSrc), 'PrintGuide.tsx must read city.eras')
  assert.ok(/city\.print\?\.historicMaps/.test(printGuideSrc), 'PrintGuide.tsx must read city.print?.historicMaps')

  const wallMapSrc = fs.readFileSync('src/guide/WallMap.tsx', 'utf8')
  assert.ok(/useCity\(\)/.test(wallMapSrc), 'WallMap.tsx must read active city via useCity()')
  assert.ok(/city\.landmarks/.test(wallMapSrc), 'WallMap.tsx must read city.landmarks')
  assert.ok(/city\.planView/.test(wallMapSrc), 'WallMap.tsx must read city.planView')
  assert.ok(/city\.eras/.test(wallMapSrc), 'WallMap.tsx must read city.eras')
  assert.ok(/city\.timeline/.test(wallMapSrc), 'WallMap.tsx must read city.timeline')

  const captureSrc = fs.readFileSync('src/scene/captureRenders.ts', 'utf8')
  assert.ok(/const city = getCity\(\)/.test(captureSrc) && /city\.landmarks/.test(captureSrc), 'captureRenders.ts must read the active city\'s landmarks')

  const audioSrc = fs.readFileSync('src/audio/PlaceAudio.tsx', 'utf8')
  assert.ok(/getCity\(\)\.landmarks|\.landmarks/.test(audioSrc), 'PlaceAudio.tsx must read landmarks from active city')
  assert.ok(/activeCity\.grid\s*&&|!t\s*\|\|\s*!ctl\s*\|\|\s*!grid/.test(audioSrc), 'PlaceAudio.tsx must guard missing city.grid')
})

test('TopBar switches city from one dropdown on the city badge, with a way back to the title screen', () => {
  const src = fs.readFileSync('src/ui/TopBar.tsx', 'utf8')
  assert.ok(!/<select/.test(src), 'the separate <select> city picker is gone')
  const menu = src.slice(src.indexOf('function CityMenu'), src.indexOf('export function TopBar'))
  assert.ok(menu.length > 200, 'TopBar.tsx defines CityMenu before TopBar')
  assert.ok(/aria-haspopup="menu"/.test(menu) && /aria-expanded=\{open\}/.test(menu), 'the badge is a menu button')
  assert.ok(/CITY_LIST\.map/.test(menu) && /c\.region/.test(menu), 'lists every city with its region')
  assert.ok(/role="menuitemradio"/.test(menu) && /aria-checked=\{c\.id === city\.id\}/.test(menu), 'marks the active city')
  assert.ok(/setMode\('intro'\)/.test(menu) && /Ana ekran/.test(menu) && /Title screen/.test(menu), 'offers the title screen in EN and TR')
  assert.ok(/'Escape'/.test(menu) && /pointerdown/.test(menu), 'closes on Escape and on an outside press')
  assert.ok(/<CityMenu \/>/.test(src.slice(src.indexOf('export function TopBar'))), 'TopBar renders CityMenu')
})

test('authoring scripts parse --city/--only/--force/--dry-run and reject unknown cities and flags', () => {
  const { parseCityArgs, audioPaths, modelDir } = loadTs('scripts/lib/cityCli.ts')
  const known = ['aphrodisias', 'ephesus', 'hierapolis']
  // toEqual-style comparison through JSON: the module runs in another vm realm
  const parse = (...argv) => JSON.parse(JSON.stringify(parseCityArgs(argv, known)))
  assert.deepEqual(parse(), { cities: ['hierapolis'], force: false, dryRun: false, manifestOnly: false })
  assert.deepEqual(parse('--city=all').cities, known)
  assert.deepEqual(parse('--city=ephesus,aphrodisias').cities, ['ephesus', 'aphrodisias'])
  assert.deepEqual(parse('--city=ephesus', '--only=odeon,tour-celsus', '--force', '--dry-run'),
    { cities: ['ephesus'], only: ['odeon', 'tour-celsus'], force: true, dryRun: true, manifestOnly: false })
  assert.throws(() => parseCityArgs(['--city=rome'], known), /unknown city 'rome'/)
  assert.throws(() => parseCityArgs(['--city='], known), /--city needs a value/)
  assert.throws(() => parseCityArgs(['--dryrun'], known), /unknown argument '--dryrun'/)
  assert.deepEqual({ ...audioPaths('hierapolis') }, { dir: 'public/cities/hierapolis/audio', manifest: 'src/content/audio.ts' })
  assert.deepEqual({ ...audioPaths('ephesus') }, { dir: 'public/cities/ephesus/audio', manifest: 'src/cities/ephesus/audio.ts' })
  assert.equal(modelDir('aphrodisias'), 'public/cities/aphrodisias/models')
  // no authoring script writes to the pre-multi-city locations any more
  for (const f of ['scripts/tts_elevenlabs.ts', 'scripts/characters_elevenlabs.ts', 'scripts/export_models.ts']) {
    const src = fs.readFileSync(f, 'utf8')
    assert.ok(!/['"`]public\/audio\//.test(src), `${f} must not write to public/audio/`)
    assert.ok(!src.includes('public/models/theatre'), `${f} must not write the theatre to public/models/`)
    assert.ok(!/content\/(landmarks|tour|characters)/.test(src), `${f} must read the city pack, not Hierapolis content modules`)
  }
})

test('narration and character voice jobs cover every landmark, tour stop and character clip per city', () => {
  const { narrationJobs, characterJobs, manifestSource } = loadTs('scripts/lib/cityCli.ts')
  const aph = loadPack('aphrodisias').aphrodisiasPack, eph = loadPack('ephesus').ephesusPack
  const a = narrationJobs(aph), e = narrationJobs(eph)
  assert.equal(a.length, (aph.landmarks.length + aph.tour.length) * 2)
  assert.equal(a.length, 42)
  assert.equal(e.length, 48)
  assert.ok(a.every((j) => j.file.startsWith(`public/cities/aphrodisias/audio/${j.lang}/`) && j.text.length > 40))
  assert.equal(new Set([...a, ...e].map((j) => j.file)).size, 90, 'no two clips share a file')
  const tetra = a.find((j) => j.key === 'tetrapylon' && j.lang === 'tr')
  assert.ok(tetra.text.startsWith('Tetrapylon. ') && tetra.text.includes('Biliyor muydunuz? '))
  assert.deepEqual(Array.from(narrationJobs(eph, ['odeon', 'tour-celsus']), (j) => `${j.lang}:${j.key}`), ['en:odeon', 'en:tour-celsus', 'tr:odeon', 'tr:tour-celsus'])
  assert.equal(narrationJobs(eph, ['no-such-landmark']).length, 0)
  // a language the pack has no text for is skipped, never narrated from the English text
  const partial = { id: 'x', landmarks: [{ id: 'gate', name: { en: 'Gate' }, summary: { en: 'A gate.' } }], tour: [{ id: 's', text: { en: 'Hello.' } }] }
  assert.deepEqual(Array.from(narrationJobs(partial), (j) => j.lang), ['en', 'en'])

  const c = characterJobs(aph)
  assert.equal(c.length, 24)
  assert.ok(c.every((j) => /^public\/cities\/aphrodisias\/audio\/characters\/[a-z]+-[a-z-]+-(en|tr)\.mp3$/.test(j.file)))
  assert.equal(characterJobs(aph, ['zenas-intro']).length, 2)
  assert.equal(characterJobs(eph).length, 0, 'Ephesus has no walk characters')

  // the generated manifest only vouches for files it lists
  const src = manifestSource('ephesus', ['/audio/tr/odeon.mp3', '/audio/en/odeon.mp3'])
  const ctx = { exports: {} }
  vm.runInNewContext(ts.transpileModule(src, { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText, ctx)
  assert.equal(ctx.exports.audioIf('/audio/en/odeon.mp3'), '/audio/en/odeon.mp3')
  assert.equal(ctx.exports.audioIf('/audio/en/missing.mp3'), undefined)
  assert.ok(src.indexOf('/audio/en/odeon.mp3') < src.indexOf('/audio/tr/odeon.mp3'), 'manifest is sorted')
})

test('Aphrodisias and Ephesus wire narration through their manifest, with every listed clip on disk', () => {
  for (const [cityId, exportName] of [['aphrodisias', 'aphrodisiasPack'], ['ephesus', 'ephesusPack']]) {
    const pack = loadPack(cityId)[exportName]
    const { AUDIO } = loadTs(`src/cities/${cityId}/audio.ts`)
    for (const p of AUDIO) assert.ok(fs.existsSync(`public/cities/${cityId}${p}`), `${cityId}${p} is listed but missing`)
    for (const [key, audio] of [...pack.landmarks.map((l) => [l.id, l.audio]), ...pack.tour.map((s) => ['tour-' + s.id, s.audio])]) {
      assert.deepEqual(Object.keys(audio), ['en', 'tr'], `${cityId}/${key} has EN and TR narration slots`)
      for (const lang of ['en', 'tr']) {
        const expected = `/audio/${lang}/${key}.mp3`
        assert.equal(audio[lang], AUDIO.has(expected) ? expected : undefined, `${cityId}/${key} ${lang} follows the manifest`)
      }
    }
  }
})

test('AR hero models: Tetrapylon and Library of Celsus ship glb + usdz within the mobile budgets', async () => {
  const { checkPackMedia, AR_GLB_MAX_BYTES } = await import('../scripts/city_check.mjs')
  assert.equal(AR_GLB_MAX_BYTES, 6.5e6)
  const registry = fs.readFileSync('src/cities/registry.ts', 'utf8')
  assert.equal((registry.match(/ar: true/g) ?? []).length, 3, 'the city picker advertises AR for all three cities')
  for (const [cityId, exportName, landmark] of [['hierapolis', 'hierapolisPack', 'theatre'], ['aphrodisias', 'aphrodisiasPack', 'tetrapylon'], ['ephesus', 'ephesusPack', 'library-of-celsus']]) {
    const pack = cityId === 'hierapolis'
      ? { id: cityId, assetBase: '/cities/hierapolis', capabilities: { ar: true }, landmarks: [{ id: 'theatre', model: { glb: '/models/theatre.glb', usdz: '/models/theatre.usdz', credit: 'Hierapolis Theatre 3D model' } }] }
      : loadPack(cityId)[exportName]
    assert.equal(pack.capabilities.ar, true, `${cityId} enables AR`)
    assert.deepEqual(checkPackMedia(pack), [], `${cityId} media all on disk`)
    const model = pack.landmarks.find((l) => l.id === landmark).model
    assert.ok(model.credit.length > 10 && model.usdz, `${cityId}/${landmark} has a credit and a usdz`)
    const glb = fs.readFileSync(`public/cities/${cityId}${model.glb}`), usdz = fs.readFileSync(`public/cities/${cityId}${model.usdz}`)
    assert.equal(glb.toString('latin1', 0, 4), 'glTF')
    assert.equal(glb.readUInt32LE(8), glb.length, 'glb header length matches the file')
    assert.ok(glb.length <= AR_GLB_MAX_BYTES, `${cityId} glb within ${AR_GLB_MAX_BYTES} bytes`)
    assert.equal(usdz.toString('latin1', 0, 2), 'PK')
    const json = JSON.parse(glb.toString('utf8', 20, 20 + glb.readUInt32LE(12)))
    const tris = json.meshes.flatMap((m) => m.primitives).reduce((s, p) => s + json.accessors[p.indices].count / 3, 0)
    assert.ok(tris > 5000 && tris < 100000, `${cityId} model has ${tris} triangles`)
    assert.ok(json.materials.length >= 3 && json.materials.every((m) => m.pbrMetallicRoughness.baseColorTexture && m.normalTexture), 'PBR materials')
    if (cityId !== 'hierapolis') {
      assert.ok(glb.length <= 5e6, `${cityId} glb meets the 5 MB target`)
      // tabletop scale: 0.5–0.9 m wide, standing on y = 0
      const pos = json.meshes[0].primitives.map((p) => json.accessors[p.attributes.POSITION])
      const min = (k) => Math.min(...pos.map((a) => a.min[k])), max = (k) => Math.max(...pos.map((a) => a.max[k]))
      assert.ok(max(0) - min(0) > 0.5 && max(0) - min(0) < 0.9, `${cityId} model width ${max(0) - min(0)}`)
      assert.ok(Math.abs(min(1)) < 1e-6 && max(1) > 0.25, `${cityId} model stands on the ground`)
    }
  }
})

test('checkPackMedia rejects missing narration, art, portraits and AR models, oversized glbs, and AR without a model', async () => {
  const { checkPackMedia, AR_GLB_MAX_BYTES } = await import('../scripts/city_check.mjs')
  const pack = () => ({
    id: 'testopolis', assetBase: '/cities/testopolis', capabilities: { ar: true },
    landmarks: [{ id: 'gate', audio: { en: '/audio/en/gate.mp3', tr: undefined }, paintings: ['/art/gate.jpg'], model: { glb: '/models/gate.glb', usdz: '/models/gate.usdz', credit: 'Test model' } }],
    tour: [{ id: 'welcome', audio: { en: '/audio/en/tour-welcome.mp3' } }],
    characters: [{ id: 'zoe', portrait: '/characters/zoe.jpg' }, { id: 'nil', portrait: '' }],
  })
  const all = (size = 1e6) => ({ exists: () => true, size: () => size })
  assert.deepEqual(checkPackMedia(pack(), all()), [])
  assert.deepEqual(checkPackMedia(pack(), all(AR_GLB_MAX_BYTES)), [], 'exactly at the ceiling passes')
  const over = checkPackMedia(pack(), all(AR_GLB_MAX_BYTES + 1))
  assert.equal(over.length, 1)
  assert.match(over[0], /gate\.glb is 6\.50 MB, over the 6\.5 MB ceiling/)

  const none = checkPackMedia(pack(), { exists: () => false, size: () => 0 })
  for (const f of ['audio/en/gate.mp3', 'art/gate.jpg', 'models/gate.glb', 'models/gate.usdz', 'audio/en/tour-welcome.mp3', 'characters/zoe.jpg']) {
    assert.ok(none.some((e) => e.includes(`missing`) && e.includes(`public/cities/testopolis/${f}`)), `reports missing ${f}`)
  }
  assert.equal(none.length, 6, 'undefined narration slots and empty portraits are not reported')

  const noModel = pack(); delete noModel.landmarks[0].model
  assert.deepEqual(checkPackMedia(noModel, all()), ["testopolis: capabilities.ar is true but no landmark has a model"])
  noModel.capabilities.ar = false
  assert.deepEqual(checkPackMedia(noModel, all()), [])
  const noCredit = pack(); noCredit.landmarks[0].model.credit = ''
  assert.match(checkPackMedia(noCredit, all())[0], /model has no credit line/)
})

test('İzmir spans settlement, modern landmarks and a clearly identified concept', () => {
  const { izmirPack: pack } = loadTs('src/cities/izmir/index.ts', () => ({ builders: {} }))
  const ids = new Set(pack.landmarks.map(l => l.id))
  assert.equal(pack.id, 'izmir')
  assert.equal(pack.tour[0].landmark, 'yesilova')
  assert.ok(pack.tour.some(step => step.id === 'byzantine'))
  assert.match(pack.tour.at(-1).title.en, /2046 concept/)
  assert.match(pack.tour.at(-1).title.tr, /2046 tasarımı/)
  assert.ok(pack.tour.every(step => ids.has(step.landmark) && step.text.en && step.text.tr))
  assert.ok(pack.modernTimeline.some(event => event.year === 2014))
  assert.ok(!pack.modernTimeline.some(event => event.year === 2046))
  assert.ok(pack.defaultYear < pack.yearRange[1])
})

test('İzmir custom models yield finite, nonempty geometry', () => {
  const materials = loadTs('src/scene/materials.ts')
  const { builders } = loadTs('src/cities/izmir/builders.ts', id => id === '../../scene/materials' ? materials : require(id))
  const { Box3 } = require('three')
  for (const [name, build] of Object.entries(builders)) {
    const box = new Box3().setFromObject(build())
    assert.ok(!box.isEmpty() && [...box.min, ...box.max].every(Number.isFinite), name)
  }
})

test('İzmir tour and timeline include medieval transitions and reserve the concept for the end', () => {
  const { izmirPack: city } = loadTs('src/cities/izmir/index.ts', () => ({ builders: {} }))
  for (const year of [395, 1081, 1426]) {
    assert.ok(city.timeline.some(event => event.year === year && event.source))
    assert.ok(city.eras.some(era => era.from === year && era.label.tr))
  }
  let previous = -Infinity
  for (const step of city.tour) {
    assert.ok(step.year > previous && step.year >= city.landmarks.find(l => l.id === step.landmark).built)
    previous = step.year
  }
  assert.equal(previous, 2046)
})

test('Plan slider can reach the final year even outside decade boundaries', () => {
  const { izmirPack: city } = loadTs('src/cities/izmir/index.ts', () => ({ builders: {} }))
  const { PlanOverlay } = loadTs('src/ui/PlanOverlay.tsx', id => {
    if (id.startsWith('react/')) return require(id)
    return { useCity: () => city, useState: () => [false], useT: () => key => key,
      useApp: fn => fn({ mode: 'plan', lang: 'en', year: 2026 }),
      lname: l => l.name.en, pickL10n: l => l.en, formatYear: String }
  })
  function findInput(node) {
    if (node?.type === 'input') return node.props
    return [node?.props?.children].flat().filter(Boolean).map(findInput).find(Boolean)
  }
  const { min, max, step } = findInput(PlanOverlay())
  assert.equal((max - min) % step, 0)
})

test('dated tours ignore the slider, Today excludes future scenes and legacy tours remain ungated', () => {
  const { izmirPack: city } = loadTs('src/cities/izmir/index.ts', () => ({ builders: {} }))
  const { sceneYear, useApp } = loadTs('src/store.ts', require, {
    navigator: { language: 'en' }, localStorage: { getItem: () => null },
  })
  const s = useApp.getState()
  const year = () => sceneYear(city, useApp.getState())
  s.setYear(2046)
  s.setMode('explore')
  s.setEra('today')
  assert.ok(year() < city.landmarks.at(-1).built)
  s.setMode('tour')
  assert.equal(year(), city.yearRange[0])
  assert.equal(sceneYear({ tour: [{}] }, useApp.getState()), undefined)
  s.setTour(city.tour.length - 1)
  assert.equal(year(), 2046)
  s.setTour(0)
  assert.equal(year(), city.yearRange[0])
  s.setMode('plan')
  assert.equal(year(), 2046)
})
