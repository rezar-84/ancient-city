/** Shared, side-effect-free helpers for the per-city authoring scripts (tts_elevenlabs, characters_elevenlabs,
 * export_models): CLI parsing, output paths and job lists. Nothing here touches the network or the disk, so
 * tests/city-pack.test.cjs can exercise it without an API key. */

export interface CityArgs { cities: string[]; only?: string[]; force: boolean; dryRun: boolean; manifestOnly: boolean }

/** Parse `--city=<id>[,<id>]|all --only=a,b --force --dry-run --manifest`. `--city` defaults to hierapolis so the
 * documented pre-multi-city commands keep their meaning. Unknown cities and unknown flags are rejected. */
export function parseCityArgs(argv: string[], known: string[]): CityArgs {
  const out: CityArgs = { cities: ['hierapolis'], force: false, dryRun: false, manifestOnly: false }
  for (const a of argv) {
    if (a === '--force') out.force = true
    else if (a === '--dry-run') out.dryRun = true
    else if (a === '--manifest') out.manifestOnly = true
    else if (a.startsWith('--only=')) out.only = a.slice(7).split(',').filter(Boolean)
    else if (a.startsWith('--city=')) {
      const v = a.slice(7).split(',').filter(Boolean)
      if (v.length === 0) throw new Error('--city needs a value: ' + [...known, 'all'].join('|'))
      out.cities = v.includes('all') ? [...known] : v
    } else throw new Error(`unknown argument '${a}' (expected --city=, --only=, --force, --dry-run, --manifest)`)
  }
  const bad = out.cities.filter((c) => !known.includes(c))
  if (bad.length) throw new Error(`unknown city '${bad.join(', ')}' (expected ${[...known, 'all'].join('|')})`)
  return out
}

/** Where a city's narration lives on disk, and the manifest module that lists it. Hierapolis keeps its
 * original manifest (src/content/audio.ts); every other pack owns src/cities/<id>/audio.ts. */
export function audioPaths(city: string) {
  return {
    dir: `public/cities/${city}/audio`,
    manifest: city === 'hierapolis' ? 'src/content/audio.ts' : `src/cities/${city}/audio.ts`,
  }
}

export const modelDir = (city: string) => `public/cities/${city}/models`

type L10n = Record<string, string | undefined>
interface PackLike {
  id: string
  languages?: string[]
  landmarks: Array<{ id: string; name: L10n; summary: L10n; didYouKnow?: L10n }>
  tour: Array<{ id: string; text: L10n }>
  characters?: Array<{ id: string; greeting: { gloss: L10n }; backstory: L10n; reflections: Record<string, L10n> }>
}
export interface Job { key: string; file: string; text: string; lang: string }

const NARRATION_LANGS = ['en', 'tr']
const DID_YOU_KNOW: Record<string, string> = { en: 'Did you know? ', tr: 'Biliyor muydunuz? ' }
const langsOf = (pack: PackLike) => NARRATION_LANGS.filter((l) => (pack.languages ?? NARRATION_LANGS).includes(l))

/** One clip per landmark and per tour stop, in each narration language the pack has text for.
 * `only` matches landmark ids and `tour-<stop id>` exactly. A missing translation is skipped, never read in English. */
export function narrationJobs(pack: PackLike, only?: string[]): Job[] {
  const { dir } = audioPaths(pack.id), jobs: Job[] = []
  for (const lang of langsOf(pack)) {
    for (const l of pack.landmarks) {
      if (only && !only.includes(l.id)) continue
      if (!l.name[lang] || !l.summary[lang]) continue
      const dyk = l.didYouKnow?.[lang]
      jobs.push({ key: l.id, lang, file: `${dir}/${lang}/${l.id}.mp3`, text: `${l.name[lang]}. ${l.summary[lang]}${dyk ? ' ' + DID_YOU_KNOW[lang] + dyk : ''}` })
    }
    for (const s of pack.tour) {
      if (only && !only.includes('tour-' + s.id)) continue
      const text = s.text[lang]
      if (text) jobs.push({ key: 'tour-' + s.id, lang, file: `${dir}/${lang}/tour-${s.id}.mp3`, text })
    }
  }
  return jobs
}

/** Character intro and landmark reflections. `only` is a list of key prefixes (`<id>-intro`, `<id>-<landmark>`). */
export function characterJobs(pack: PackLike, only?: string[]): Array<Job & { character: string }> {
  const dir = `${audioPaths(pack.id).dir}/characters`, jobs: Array<Job & { character: string }> = []
  const wanted = (key: string) => !only || only.some((p) => key.startsWith(p))
  for (const c of pack.characters ?? []) {
    for (const lang of langsOf(pack)) {
      const gloss = c.greeting.gloss[lang], story = c.backstory[lang]
      if (wanted(`${c.id}-intro`) && gloss && story) {
        jobs.push({ character: c.id, key: `${c.id}-intro`, lang, file: `${dir}/${c.id}-intro-${lang}.mp3`, text: `${gloss} ${story}` })
      }
      for (const [lm, text] of Object.entries(c.reflections)) {
        const t = text[lang]
        if (wanted(`${c.id}-${lm}`) && t) jobs.push({ character: c.id, key: `${c.id}-${lm}`, lang, file: `${dir}/${c.id}-${lm}-${lang}.mp3`, text: t })
      }
    }
  }
  return jobs
}

/** Source of a narration manifest module. `files` are city-relative paths such as /audio/en/theatre.mp3. */
export function manifestSource(city: string, files: string[]) {
  const sorted = [...files].sort()
  return `/** Narration files that exist in ${audioPaths(city).dir} (regenerated by scripts/tts_elevenlabs.ts). */\n` +
    `export const AUDIO = new Set<string>(${JSON.stringify(sorted, null, 2)})\n` +
    `export const audioIf = (p: string) => (AUDIO.has(p) ? p : undefined)\n`
}
