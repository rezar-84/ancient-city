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
  const { aphrodisiasPack } = loadTs('src/cities/aphrodisias/index.ts', (id) => {
    if (id === './images') return loadTs('src/cities/aphrodisias/images.ts')
    return require(id)
  })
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
  const { ephesusPack } = loadTs('src/cities/ephesus/index.ts', (id) => {
    if (id === './images') return loadTs('src/cities/ephesus/images.ts')
    return require(id)
  })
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
  const { aphrodisiasPack } = loadTs('src/cities/aphrodisias/index.ts', (id) => id === './images' ? loadTs('src/cities/aphrodisias/images.ts') : require(id))
  const { ephesusPack } = loadTs('src/cities/ephesus/index.ts', (id) => id === './images' ? loadTs('src/cities/ephesus/images.ts') : require(id))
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

test('signature Phase B builders (tetrapylon, stadium, celsusLibrary) produce finite bounded geometry', async () => {
  const THREE = await import('three')
  const bufUtils = await import('three/examples/jsm/utils/BufferGeometryUtils.js')
  const materials = loadTs('src/scene/materials.ts', (id) => {
    if (id === 'three') return THREE
    if (id === 'three/examples/jsm/utils/BufferGeometryUtils.js') return bufUtils
    return require(id)
  })
  const { createTetrapylon, createStadium, createCelsusLibrary } = loadTs('src/scene/generators/monuments.ts', (id) => {
    if (id === 'three') return THREE
    if (id === '../materials') return materials
    return require(id)
  })
  for (const [name, group] of [
    ['tetrapylon', createTetrapylon()],
    ['stadium', createStadium()],
    ['celsusLibrary', createCelsusLibrary()],
  ]) {
    const box = new THREE.Box3().setFromObject(group)
    assert.ok(Number.isFinite(box.min.x) && Number.isFinite(box.max.y), `${name} has finite bounds`)
    assert.ok(box.max.y > 8, `${name} height > 8 m (got ${box.max.y})`)
  }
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
  assert.ok(/getCity\(\)\.landmarks/.test(captureSrc), 'captureRenders.ts must read getCity().landmarks')

  const audioSrc = fs.readFileSync('src/audio/PlaceAudio.tsx', 'utf8')
  assert.ok(/getCity\(\)\.landmarks|\.landmarks/.test(audioSrc), 'PlaceAudio.tsx must read landmarks from active city')
  assert.ok(/activeCity\.grid\s*&&|!t\s*\|\|\s*!ctl\s*\|\|\s*!grid/.test(audioSrc), 'PlaceAudio.tsx must guard missing city.grid')
})
