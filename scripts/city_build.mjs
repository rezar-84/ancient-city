#!/usr/bin/env node
import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'

const cityId = process.argv[2]
if (!cityId || !/^[a-z0-9-]+$/.test(cityId)) {
  console.error('Usage: npm run city:build -- <city-id>')
  process.exit(1)
}

const configPath = resolve('cities', cityId, 'city.config.json')
if (!existsSync(configPath)) {
  console.error(`Missing config: ${configPath}`)
  process.exit(1)
}

const cfg = JSON.parse(readFileSync(configPath, 'utf8'))
console.log(`[city:build] Building terrain for ${cfg.id}...`)
execFileSync('python3', ['-I', 'scripts/bake_terrain.py', '--config', configPath], { stdio: 'inherit' })

if (cfg.terrain?.level?.length) {
  console.log(`[city:build] Levelling the DEM under flat monuments for ${cfg.id}...`)
  execFileSync('python3', ['-I', 'scripts/level_terrain.py', '--config', configPath], { stdio: 'inherit' })
}

console.log(`[city:build] Baking ancient terrain imagery for ${cfg.id}...`)
execFileSync('python3', ['-I', 'scripts/bake_ancient_texture.py', '--config', configPath], { stdio: 'inherit' })

if (cfg.geoDir && cfg.ruins?.out && existsSync(resolve(cfg.geoDir))) {
  console.log(`[city:build] Building OSM ruins for ${cfg.id}...`)
  execFileSync('python3', ['-I', 'scripts/build_ruins.py', '--config', configPath], { stdio: 'inherit' })
}

console.log(`[city:build] Done for ${cfg.id}. Run "npm run city:check" to validate the pack.`)
