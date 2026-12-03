/** Render playable character intros and landmark reflections (pack.characters) with ElevenLabs TTS
 *  → public/cities/<id>/audio/characters/<character>-intro-<lang>.mp3 and <character>-<landmark>-<lang>.mp3
 *  (resolved at runtime by src/audio/characterVoice.ts). Cities without walk characters are skipped.
 *  Skips files that already exist unless --force. --only=<prefix,...> limits rendering to clips whose key
 *  (<id>-intro or <id>-<landmark>) starts with one of the prefixes, e.g. --only=theano-intro,aurelia-theatre
 *  Run: npx -y tsx@4.19.2 --env-file=.env.local scripts/characters_elevenlabs.ts --city=hierapolis|aphrodisias|ephesus|all
 *         [--only=prefix,prefix] [--force] [--dry-run] */
import { existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs'
import { audioPaths, characterJobs, parseCityArgs } from './lib/cityCli.ts'

const KNOWN = readdirSync('cities', { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name).sort()
const args = parseCityArgs(process.argv.slice(2), KNOWN)
if (args.manifestOnly) { console.error('--manifest does not apply: character clips have no manifest'); process.exit(1) }
const KEY = process.env.ELEVENLABS_API_KEY
if (!args.dryRun && !KEY) { console.error('ELEVENLABS_API_KEY missing (use --dry-run to work without it)'); process.exit(1) }

type Voice = { id: string; speed: number; stability: number; style: number }
// Distinct ElevenLabs voice per character (matching barks_elevenlabs.ts palette)
const VOICE_FOR: Record<string, Voice> = {
  // Hierapolis
  theano:    { id: 'EXAVITQu4vr4xnSDxMaL', speed: 0.94, stability: 0.52, style: 0.35 }, // Sarah — calm oracle priestess
  nikias:    { id: 'JBFqnCBsd6RMkjVDRZzb', speed: 1.00, stability: 0.45, style: 0.42 }, // George — lively merchant
  aurelia:   { id: 'XrExE9yKIg1WjnnlVkGX', speed: 0.97, stability: 0.48, style: 0.38 }, // Matilda — warm artisan
  ammianos:  { id: 'JBFqnCBsd6RMkjVDRZzb', speed: 0.95, stability: 0.56, style: 0.30 }, // George — measured scribe
  eudokia:   { id: 'EXAVITQu4vr4xnSDxMaL', speed: 0.93, stability: 0.50, style: 0.40 }, // Sarah — earnest pilgrim
  philippos: { id: 'pqHfZKP75CvOlQylNhV4', speed: 0.89, stability: 0.60, style: 0.28 }, // Bill — deep elder monk
  // Aphrodisias
  zenas:         { id: 'JBFqnCBsd6RMkjVDRZzb', speed: 0.98, stability: 0.48, style: 0.40 }, // George — master sculptor
  tata:          { id: 'XrExE9yKIg1WjnnlVkGX', speed: 0.95, stability: 0.52, style: 0.36 }, // Matilda — civic benefactress
  asklepiodotos: { id: 'pqHfZKP75CvOlQylNhV4', speed: 0.90, stability: 0.60, style: 0.28 }, // Bill — late antique philosopher
}

async function render(file: string, text: string, lang: string, v: Voice) {
  const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${v.id}?output_format=mp3_44100_64`, {
    method: 'POST',
    headers: { 'xi-api-key': KEY!, 'content-type': 'application/json', accept: 'audio/mpeg' },
    body: JSON.stringify({
      text,
      model_id: 'eleven_multilingual_v2',
      language_code: lang,
      voice_settings: { stability: v.stability, similarity_boost: 0.78, style: v.style, use_speaker_boost: true, speed: v.speed },
    }),
  })
  if (!res.ok) {
    console.error(file, 'FAILED', res.status, (await res.text()).slice(0, 200))
    return false
  }
  writeFileSync(file, Buffer.from(await res.arrayBuffer()))
  console.log(file, 'ok')
  return true
}

let ok = 0, skipped = 0, failed = 0
for (const city of args.cities) {
  const mod = await import(`../src/cities/${city}/index.ts`)
  const pack = mod.default ?? mod[`${city}Pack`]
  const jobs = characterJobs(pack, args.only)
  if (jobs.length === 0) { console.log(`${city}: no character clips (no walk characters, or --only matched nothing)`); continue }
  const unvoiced = [...new Set(jobs.map((j) => j.character))].filter((c) => !VOICE_FOR[c])
  if (unvoiced.length) { console.error(`${city}: no voice assigned in VOICE_FOR for ${unvoiced.join(', ')}`); process.exit(1) }
  const pending = jobs.filter((j) => args.force || !existsSync(j.file))
  skipped += jobs.length - pending.length
  console.log(`${city}: ${jobs.length} clips, ${pending.length} to render (${pending.reduce((s, j) => s + j.text.length, 0)} characters)`)
  if (args.dryRun) {
    for (const j of pending) console.log(`  would render ${j.file} (${j.text.length} chars)`)
    continue
  }
  mkdirSync(`${audioPaths(city).dir}/characters`, { recursive: true })
  for (const j of pending) {
    if (await render(j.file, j.text, j.lang, VOICE_FOR[j.character])) ok++; else failed++
  }
}
if (!args.dryRun) console.log(`Done: ${ok} generated, ${skipped} skipped, ${failed} failed`)
if (failed > 0) process.exit(1)
