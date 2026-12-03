/** Export each city's AR hero monument for the AR viewer (model-viewer, WebXR, Scene Viewer, iOS Quick Look):
 *   hierapolis   Roman theatre       -> public/cities/hierapolis/models/theatre.glb + .usdz (1:150)
 *                                       and the shared viewer lighting public/models/env-hierapolis.hdr
 *   aphrodisias  Tetrapylon          -> public/cities/aphrodisias/models/tetrapylon.glb + .usdz (1:30)
 *   ephesus      Library of Celsus   -> public/cities/ephesus/models/celsus-library.glb + .usdz (1:40)
 *
 * Pipeline (scripts/ar/*): procedural tileable PBR stone textures (base colour / normal / ORM) per city recipe ->
 * monument geometry with world-space box UVs (1 tile = 4 m) -> hemisphere-raycast AO + ground dirt baked per
 * vertex, buried faces culled -> GLB (COLOR_0) and USDZ (AO quantised into material buckets).
 *
 * Run: npx -y tsx@4.19.2 scripts/export_models.ts --city=hierapolis|aphrodisias|ephesus|all [--dry-run]
 *      AR_TEX=512 npx -y tsx@4.19.2 scripts/export_models.ts --city=...   (force a texture size)
 * Without AR_TEX the theatre keeps its 1024² textures; the newer models are exported at 1024² and re-exported
 * at 512² when the GLB would exceed the 5 MB mobile target. */
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { makeStone, RECIPES, TILE } from './ar/textures.ts'
import type { Recipe, StoneTextures } from './ar/textures.ts'
import { buildTheatreAR } from './ar/theatre_ar.ts'
import { buildTetrapylonAR, TETRAPYLON_RECIPES } from './ar/tetrapylon_ar.ts'
import { buildCelsusAR, CELSUS_RECIPES } from './ar/celsus_ar.ts'
import { bakeAll } from './ar/bake.ts'
import { writeGLB, writeUSDZ, writeSkyHDR } from './ar/writers.ts'
import type { ExportMesh } from './ar/writers.ts'
import { MAT_KEYS } from './ar/soup.ts'
import type { MatKey, Soup } from './ar/soup.ts'
import { modelDir, parseCityArgs } from './lib/cityCli.ts'

interface Hero {
  /** output basename and USD root prim */
  file: string; name: string
  scale: number
  recipes: Record<MatKey, Recipe>
  build: () => { soups: Record<MatKey, Soup>; plinthDepth: number }
  /** AO ray reach in metres (longer darkens roofed interiors seen through doorways) */
  aoDist: number
  /** 1024² only: never fall back to 512² (keeps the shipped theatre unchanged) */
  fixedTex?: boolean
  /** also write the shared sky HDR */
  sky?: boolean
}
const HEROES: Record<string, Hero> = {
  hierapolis: { file: 'theatre', name: 'Theatre', scale: 1 / 150, recipes: RECIPES, build: buildTheatreAR, aoDist: 7, fixedTex: true, sky: true },
  aphrodisias: { file: 'tetrapylon', name: 'Tetrapylon', scale: 1 / 30, recipes: TETRAPYLON_RECIPES, build: buildTetrapylonAR, aoDist: 7 },
  ephesus: { file: 'celsus-library', name: 'CelsusLibrary', scale: 1 / 40, recipes: CELSUS_RECIPES, build: buildCelsusAR, aoDist: 12 },
}
const GLB_TARGET = 5e6, TRI_LIMIT = 100_000
const ROUGHNESS: Record<MatKey, number> = { limestone: 1, travertine: 1, marble: 1, paving: 1 }

const t0 = Date.now()
const log = (...a: unknown[]) => console.log(`[${((Date.now() - t0) / 1000).toFixed(1)}s]`, ...a)

function textures(recipes: Record<MatKey, Recipe>, keys: MatKey[], size: number) {
  const tex = {} as Record<MatKey, StoneTextures>
  for (const k of keys) {
    // textures are cached (node_modules/.cache) keyed by recipe, size and generator source
    const id = createHash('sha1').update(JSON.stringify(recipes[k]) + size + statSync('scripts/ar/textures.ts').mtimeMs).digest('hex').slice(0, 12)
    const dir = `node_modules/.cache/hierapolis-ar/${k}-${id}`
    if (existsSync(`${dir}/orm.jpg`)) {
      tex[k] = { base: readFileSync(`${dir}/base.jpg`), normal: readFileSync(`${dir}/normal.jpg`), orm: readFileSync(`${dir}/orm.jpg`), size }
    } else {
      tex[k] = makeStone(recipes[k], size)
      mkdirSync(dir, { recursive: true })
      for (const m of ['base', 'normal', 'orm'] as const) writeFileSync(`${dir}/${m}.jpg`, tex[k][m])
    }
    log(`texture ${k} ${size}²: base ${(tex[k].base.length / 1024) | 0} KB, normal ${(tex[k].normal.length / 1024) | 0} KB, orm ${(tex[k].orm.length / 1024) | 0} KB`)
  }
  return tex
}

function exportCity(city: string, dryRun: boolean) {
  const hero = HEROES[city]
  if (!hero) { log(`${city}: no AR hero model defined, skipped`); return }
  const dir = modelDir(city)
  if (dryRun) { log(`${city}: would write ${dir}/${hero.file}.glb and .usdz${hero.sky ? ' and public/models/env-hierapolis.hdr' : ''}`); return }

  const { soups, plinthDepth } = hero.build()
  const used = MAT_KEYS.filter((k) => soups[k].triCount > 0)
  log(`${city} geometry:`, used.map((k) => `${k} ${soups[k].triCount} tris`).join(', '))

  const baked = bakeAll(soups, { rays: 48, maxDist: hero.aoDist })
  const meshes = baked.meshes.filter((m) => m.index.length > 0)
  const tris = meshes.reduce((s, m) => s + m.index.length / 3, 0), verts = meshes.reduce((s, m) => s + m.pos.length / 3, 0)
  log(`baked AO: ${tris} triangles, ${verts} vertices (${baked.culled} buried triangles culled)`)
  if (tris >= TRI_LIMIT) throw new Error(`${city}: ${tris} triangles exceeds the ${TRI_LIMIT} mobile budget`)

  // centre on x/z, plinth bottom at y = 0, scale to tabletop size
  let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity
  for (const m of meshes) for (let i = 0; i < m.pos.length; i += 3) {
    minX = Math.min(minX, m.pos[i]); maxX = Math.max(maxX, m.pos[i]); minZ = Math.min(minZ, m.pos[i + 2]); maxZ = Math.max(maxZ, m.pos[i + 2])
  }
  const offset: [number, number, number] = [-(minX + maxX) / 2, plinthDepth, -(minZ + maxZ) / 2]
  // UVs are authored at 1 unit = TILE metres; textures that cover a larger area get scaled UVs
  for (const m of meshes) {
    const f = TILE / hero.recipes[m.key].tile
    if (f !== 1) for (let i = 0; i < m.uv.length; i++) m.uv[i] *= f
  }
  const out: ExportMesh[] = meshes.map((m) => ({ ...m, scale: hero.scale, offset }))
  log(`footprint ${((maxX - minX) * hero.scale).toFixed(2)} x ${((maxZ - minZ) * hero.scale).toFixed(2)} m at 1:${Math.round(1 / hero.scale)}`)

  const keys = meshes.map((m) => m.key)
  const forced = process.env.AR_TEX ? Number(process.env.AR_TEX) : undefined
  let size = forced ?? 1024
  let tex = textures(hero.recipes, keys, size)
  let glb = writeGLB(out, tex, ROUGHNESS, hero.name)
  if (!forced && !hero.fixedTex && glb.length > GLB_TARGET) {
    log(`${hero.file}.glb is ${(glb.length / 1e6).toFixed(2)} MB at ${size}², over the ${GLB_TARGET / 1e6} MB target: using 512²`)
    size = 512
    tex = textures(hero.recipes, keys, size)
    glb = writeGLB(out, tex, ROUGHNESS, hero.name)
  }
  const usdz = writeUSDZ(out, tex, ROUGHNESS, 7, hero.name)
  mkdirSync(dir, { recursive: true })
  writeFileSync(`${dir}/${hero.file}.glb`, glb)
  writeFileSync(`${dir}/${hero.file}.usdz`, usdz)
  log(`${dir}/${hero.file}.glb ${(glb.length / 1e6).toFixed(2)} MB, ${hero.file}.usdz ${(usdz.length / 1e6).toFixed(2)} MB (${size}² textures, ${tris} triangles)`)
  if (hero.sky) {
    const hdr = writeSkyHDR()
    writeFileSync('public/models/env-hierapolis.hdr', hdr)
    log(`public/models/env-hierapolis.hdr ${(hdr.length / 1e3).toFixed(0)} KB`)
  }
}

try {
  const known = readdirSync('cities', { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name).sort()
  const args = parseCityArgs(process.argv.slice(2), known)
  if (args.only || args.force || args.manifestOnly) throw new Error('export_models.ts takes --city= and --dry-run only (each city has one hero model and is always rebuilt)')
  for (const city of args.cities) exportCity(city, args.dryRun)
} catch (e) { console.error(e); process.exit(1) }
