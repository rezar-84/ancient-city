/** Render narration with ElevenLabs (eleven_multilingual_v2) for a city pack's landmarks + tour, EN and TR,
 * into public/cities/<id>/audio/{en,tr}/, then rewrite that city's narration manifest
 * (src/content/audio.ts for Hierapolis, src/cities/<id>/audio.ts for every other pack).
 * Skips files that already exist unless --force.
 *
 * Run: npx -y tsx@4.19.2 --env-file=.env.local scripts/tts_elevenlabs.ts --city=hierapolis|aphrodisias|ephesus|all
 *        [--only=id,tour-id] [--force] [--dry-run] [--manifest]
 *   --dry-run   list the clips that would be rendered and their character count; no key needed, nothing written
 *   --manifest  only rewrite the manifest from the files on disk; no key needed, no requests */
import { existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs'
import { audioPaths, manifestSource, narrationJobs, parseCityArgs } from './lib/cityCli.ts'
import type { Job } from './lib/cityCli.ts'

const KNOWN = readdirSync('cities', { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name).sort()
const args = parseCityArgs(process.argv.slice(2), KNOWN)
const KEY = process.env.ELEVENLABS_API_KEY, VOICE = process.env.ELEVENLABS_VOICE_ID
const offline = args.dryRun || args.manifestOnly
if (!offline && (!KEY || !VOICE)) {
  console.error('ELEVENLABS_API_KEY / ELEVENLABS_VOICE_ID missing (use --dry-run or --manifest to work without them)')
  process.exit(1)
}

async function render(j: Job) {
  const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${VOICE}?output_format=mp3_44100_96`, {
    method: 'POST',
    headers: { 'xi-api-key': KEY!, 'content-type': 'application/json', accept: 'audio/mpeg' },
    body: JSON.stringify({
      text: j.text,
      model_id: 'eleven_multilingual_v2',
      language_code: j.lang,
      voice_settings: { stability: 0.55, similarity_boost: 0.8, style: 0.25, use_speaker_boost: true, speed: 0.95 },
    }),
  })
  if (!res.ok) throw new Error(`${j.file}: ${res.status} ${(await res.text()).slice(0, 300)}`)
  writeFileSync(j.file, Buffer.from(await res.arrayBuffer()))
}

let failed = 0
for (const city of args.cities) {
  const mod = await import(`../src/cities/${city}/index.ts`)
  const pack = mod.default ?? mod[`${city}Pack`]
  const { dir, manifest } = audioPaths(city)
  const jobs = narrationJobs(pack, args.only)
  const pending = jobs.filter((j) => args.force || !existsSync(j.file))
  const chars = pending.reduce((s, j) => s + j.text.length, 0)
  console.log(`${city}: ${jobs.length} clips, ${pending.length} to render (${chars} characters)`)

  if (args.dryRun) {
    for (const j of pending) console.log(`  would render ${j.file} (${j.text.length} chars)`)
    continue
  }
  if (!args.manifestOnly) {
    for (const lang of new Set(jobs.map((j) => j.lang))) mkdirSync(`${dir}/${lang}`, { recursive: true })
    for (const j of pending) {
      process.stdout.write(`render ${j.file} (${j.text.length} chars)… `)
      try { await render(j); console.log('ok') } catch (e) { failed++; console.log('FAILED', (e as Error).message) }
    }
  }
  const files = ['en', 'tr'].flatMap((l) => (existsSync(`${dir}/${l}`) ? readdirSync(`${dir}/${l}`) : []).filter((f) => f.endsWith('.mp3')).map((f) => `/audio/${l}/${f}`))
  writeFileSync(manifest, manifestSource(city, files))
  console.log(`${manifest}: ${files.length} files`)
}
if (failed > 0) { console.error(`${failed} clip(s) failed`); process.exit(1) }
