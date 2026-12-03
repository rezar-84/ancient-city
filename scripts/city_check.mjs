#!/usr/bin/env node
/**
 * Validates every city pack under cities/<id>/city.config.json and src/cities/<id>/:
 * - Required terrain assets exist on disk (meta.json, height.bin, sat.jpg, sat_2k.jpg, sat_ancient.jpg, sat_ancient_2k.jpg)
 * - CityPack module compiles and exposes required fields (id, name.en, center, bbox, geoidOffsetM, landmarks, tour, capabilities)
 * - Every landmark has valid coordinates inside bbox, English name/summary, and no duplicate IDs
 * - Every tour step referencing a landmark points to an existing landmark ID
 * - Every local asset referenced by landmarks/print exists on disk
 * - Every narration clip (landmark and tour stop), period painting, character portrait and AR model (glb/usdz) a pack
 *   references exists on disk; an AR .glb stays within the mobile size ceiling; capabilities.ar needs a model
 * - Every builderOpts key is one its shared builder actually reads (src/scene/builderOptions.ts)
 * - Capabilities consistency: walk === true requires characters; walk === false is allowed without characters
 */
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join, resolve } from 'node:path'
import vm from 'node:vm'
import ts from 'typescript'

function loadTsModule(filePath, cache = new Map()) {
  const full = resolve(filePath)
  if (cache.has(full)) return cache.get(full).exports
  const mod = { exports: {} }
  cache.set(full, mod)
  const src = readFileSync(full, 'utf8').replaceAll('import.meta.env.DEV', 'false')
  const js = ts.transpileModule(src, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText
  const localRequire = (id) => {
    if (id === 'three' || id.startsWith('three/')) return {}
    if (id.endsWith('/builders') || id.includes('/scene/generators')) return {}
    if (id.startsWith('.')) {
      const base = resolve(join(full, '..'), id)
      for (const cand of [base + '.ts', base + '.tsx', join(base, 'index.ts'), join(base, 'index.tsx')]) {
        if (existsSync(cand)) return loadTsModule(cand, cache)
      }
    }
    return {}
  }
  vm.runInNewContext(js, { exports: mod.exports, module: mod, require: localRequire }, { filename: full })
  return mod.exports
}

const { BUILDER_OPTION_KEYS, PLACEMENT_OPTION_KEYS } = loadTsModule('src/scene/builderOptions.ts')

const SHARED_PREFIXES = ['/tex/', '/models/citizens/', '/models/animals/', '/brand/', '/audio/sfx/']
function resolvePublicPath(assetBase, p) {
  if (!p || /^https?:\/\//.test(p)) return null
  if (SHARED_PREFIXES.some((s) => p.startsWith(s))) return join('public', p)
  if (assetBase && p.startsWith(assetBase + '/')) return join('public', p)
  return join('public', assetBase || '', p)
}

/** Hard ceiling for an AR hero .glb (the export target is 5 MB; see docs/research/multi-city-assets.md §3.2). */
export const AR_GLB_MAX_BYTES = 6.5e6

/**
 * Media a pack references beyond photos and renders: narration, period art, portraits and AR models.
 * Only what the pack names is checked, so a pack without narration or art yet is valid. `io` is injectable for tests.
 */
export function checkPackMedia(pack, io = { exists: existsSync, size: (p) => statSync(p).size }) {
  const errors = [], id = pack.id
  const missing = (kind, ref, owner) => {
    const fp = resolvePublicPath(pack.assetBase, ref)
    if (fp && !io.exists(fp)) { errors.push(`${id}: missing ${kind} ${fp} for '${owner}'`); return null }
    return fp
  }
  let models = 0
  for (const l of pack.landmarks ?? []) {
    for (const a of Object.values(l.audio ?? {})) missing('audio', a, l.id)
    for (const a of l.paintings ?? []) missing('art', a, l.id)
    if (l.model) {
      models++
      if (!l.model.glb) errors.push(`${id}: landmark '${l.id}' has a model without a glb`)
      const glb = missing('AR model', l.model.glb, l.id)
      if (glb && io.size(glb) > AR_GLB_MAX_BYTES) {
        errors.push(`${id}: AR model ${glb} is ${(io.size(glb) / 1e6).toFixed(2)} MB, over the ${AR_GLB_MAX_BYTES / 1e6} MB ceiling`)
      }
      if (l.model.usdz) missing('AR model', l.model.usdz, l.id)
      if (!l.model.credit) errors.push(`${id}: landmark '${l.id}' model has no credit line`)
    }
  }
  for (const step of pack.tour ?? []) {
    for (const a of Object.values(step.audio ?? {})) missing('audio', a, `tour step ${step.id}`)
  }
  for (const c of pack.characters ?? []) {
    if (c.portrait) missing('portrait', c.portrait, `character ${c.id}`)
  }
  if (pack.capabilities?.ar && models === 0) errors.push(`${id}: capabilities.ar is true but no landmark has a model`)
  return errors
}

export function validateCityPack(cityId) {
  const errors = []
  const configPath = resolve('cities', cityId, 'city.config.json')
  if (!existsSync(configPath)) errors.push(`${cityId}: missing ${configPath}`)

  const packEntry = resolve('src/cities', cityId, 'index.ts')
  if (!existsSync(packEntry)) {
    errors.push(`${cityId}: missing ${packEntry}`)
    return errors
  }

  const mod = loadTsModule(packEntry)
  const pack = mod.default ?? mod[`${cityId}Pack`]
  if (!pack || typeof pack !== 'object') {
    errors.push(`${cityId}: pack module does not export default CityPack`)
    return errors
  }

  if (pack.id !== cityId) errors.push(`${cityId}: pack.id (${pack.id}) !== directory (${cityId})`)
  if (!pack.name?.en) errors.push(`${cityId}: missing name.en`)
  if (!pack.subtitle?.en) errors.push(`${cityId}: missing subtitle.en`)
  if (!Array.isArray(pack.languages) || !pack.languages.includes('en')) {
    errors.push(`${cityId}: languages must include 'en'`)
  }
  if (typeof pack.geoidOffsetM !== 'number' || !Number.isFinite(pack.geoidOffsetM)) {
    errors.push(`${cityId}: invalid geoidOffsetM`)
  }

  // Required terrain files
  const terrainFiles = ['meta.json', 'height.bin', 'sat.jpg', 'sat_2k.jpg', 'sat_ancient.jpg', 'sat_ancient_2k.jpg']
  for (const f of terrainFiles) {
    const p = resolvePublicPath(pack.assetBase, `/terrain/${f}`)
    if (!existsSync(p)) errors.push(`${cityId}: missing terrain file ${p}`)
  }

  // Landmarks
  const ids = new Set()
  const { s, n, w, e } = pack.bbox ?? {}
  if (!Array.isArray(pack.landmarks) || pack.landmarks.length === 0) {
    errors.push(`${cityId}: landmarks must be non-empty`)
  } else {
    for (const l of pack.landmarks) {
      if (ids.has(l.id)) errors.push(`${cityId}: duplicate landmark id '${l.id}'`)
      ids.add(l.id)
      if (!l.name?.en) errors.push(`${cityId}: landmark '${l.id}' missing name.en`)
      if (!l.summary?.en) errors.push(`${cityId}: landmark '${l.id}' missing summary.en`)
      if (l.lat < s || l.lat > n || l.lon < w || l.lon > e) {
        errors.push(`${cityId}: landmark '${l.id}' (${l.lat}, ${l.lon}) outside bbox`)
      }
      // A builderOpts key its builder does not read is silently dropped (the monument renders at default size)
      const known = BUILDER_OPTION_KEYS[l.builder]
      if (known) {
        const optionSets = [l.builderOpts, l.eraPhases?.earlyOpts, l.eraPhases?.lateOpts]
        for (const key of optionSets.flatMap((o) => Object.keys(o ?? {}))) {
          if (!known.includes(key) && !PLACEMENT_OPTION_KEYS.includes(key)) {
            errors.push(`${cityId}: landmark '${l.id}' passes builderOpts.${key}, which the '${l.builder}' builder ignores (it reads: ${known.join(', ')})`)
          }
        }
      }
      for (const im of l.images ?? []) {
        const fp = resolvePublicPath(pack.assetBase, im.src)
        if (fp && !existsSync(fp)) errors.push(`${cityId}: missing image ${fp} for '${l.id}'`)
      }
      for (const r of l.renders ?? []) {
        const fp = resolvePublicPath(pack.assetBase, r)
        if (fp && !existsSync(fp)) errors.push(`${cityId}: missing render ${fp} for '${l.id}'`)
      }
    }
  }

  // Tour steps
  if (!Array.isArray(pack.tour) || pack.tour.length === 0) {
    errors.push(`${cityId}: tour must be non-empty`)
  } else {
    for (const step of pack.tour) {
      if (step.landmark && !ids.has(step.landmark)) {
        errors.push(`${cityId}: tour step '${step.id}' references unknown landmark '${step.landmark}'`)
      }
      if (!step.title?.en || !step.text?.en) {
        errors.push(`${cityId}: tour step '${step.id}' missing English title or text`)
      }
    }
  }

  errors.push(...checkPackMedia(pack))

  // Capability consistency
  if (pack.capabilities?.walk && (!Array.isArray(pack.characters) || pack.characters.length === 0)) {
    errors.push(`${cityId}: capabilities.walk is true but characters is empty`)
  }

  return errors
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const citiesDir = resolve('cities')
  const cityIds = readdirSync(citiesDir, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name)
    .sort()

  let totalErrors = 0
  for (const id of cityIds) {
    const errs = validateCityPack(id)
    if (errs.length === 0) {
      console.log(`✔ ${id}: pack valid`)
    } else {
      totalErrors += errs.length
      console.error(`✖ ${id}: ${errs.length} error(s)`)
      for (const err of errs) console.error(`  - ${err}`)
    }
  }
  if (totalErrors > 0) process.exit(1)
}
