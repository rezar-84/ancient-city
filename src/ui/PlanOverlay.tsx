import { useApp } from '../store'
import { formatYear, useT } from '../i18n'
import { useCity } from '../cities/active'
import { cityAsset } from '../cities/types'
import { lname, pickL10n } from '../content/types'
import { Lightbox } from './LandmarkPanel'
import { useState } from 'react'

export function PlanOverlay() {
  const t = useT()
  const city = useCity()
  const [MIN, MAX] = city.yearRange
  const LANDMARKS = city.landmarks
  const ERAS = city.eras
  const TIMELINE = city.timeline
  const GRID = city.grid
  const historicMaps = (city.print?.historicMaps ?? []).map((m) => ({
    src: cityAsset(city, m.src),
    credit: pickL10n(m, useApp.getState().lang),
    caption: { en: m.en, tr: m.tr ?? m.en },
  }))
  const lang = useApp((s) => s.lang)
  const mode = useApp((s) => s.mode)
  const year = useApp((s) => s.year)
  const selected = useApp((s) => s.selected)
  const showGrid = useApp((s) => s.showGrid)
  const [maps, setMaps] = useState(false)
  if (mode !== 'plan') return null
  const era = ERAS.find((e) => year >= e.from && year < e.to)
  const nearest = TIMELINE.reduce((a, b) => (Math.abs(b.year - year) < Math.abs(a.year - year) ? b : a), TIMELINE[0])

  return (
    <>
      {/* legend */}
      <div className="glass scroll-thin absolute left-4 top-20 z-10 hidden max-h-[calc(100vh-220px)] w-64 overflow-y-auto rounded-2xl bg-parchment/95 p-4 text-ink md:block">
        <h3 className="font-display text-sm tracking-[0.2em] text-terracotta">{t('legend').toUpperCase()}</h3>
        <ol className="mt-2 space-y-0.5 font-serif text-[15px]">
          {LANDMARKS.map((l, i) => {
            const exists = year >= l.built && (l.until === undefined || year <= l.until)
            return (
              <li key={l.id}>
                <button
                  className={'flex w-full gap-2 rounded px-1.5 py-0.5 text-left hover:bg-ink/10 ' + (selected === l.id ? 'bg-ink/10' : '') + (exists ? '' : ' opacity-40')}
                  onClick={() => {
                    if (!exists && city.todayYear !== undefined) useApp.getState().setYear(l.built)
                    useApp.getState().select(l.id)
                  }}
                >
                  <span className="w-5 shrink-0 text-right font-display text-terracotta">{i + 1}</span>
                  <span>{lname(l, lang)}</span>
                </button>
              </li>
            )
          })}
        </ol>
        <p className="mt-3 border-t border-ink/20 pt-2 text-[11px] leading-snug text-ink/60">{city.planNote ? pickL10n(city.planNote, lang) : t('planNote')}</p>
        {showGrid && GRID && <p className="mt-2 text-[11px] leading-snug text-ink/60">{pickL10n(GRID.note, lang)}</p>}
        <p className="mt-2 text-[11px] leading-snug text-ink/50">{t('planHint')}</p>
      </div>

      {historicMaps.length > 0 && (
        <button className="glass btn-ghost absolute right-2.5 top-[calc(max(0.625rem,env(safe-area-inset-top))+54px)] z-20 min-h-11 text-xs sm:left-4 sm:right-auto sm:top-20 sm:min-h-0 sm:text-sm md:left-72" onClick={() => setMaps(true)}>🗺 {t('historicMaps')} · {historicMaps.length}</button>
      )}
      {maps && <Lightbox items={historicMaps} index={0} onClose={() => setMaps(false)} />}

      {/* timeline */}
      <div className={'glass absolute inset-x-2.5 bottom-[calc(max(0.625rem,env(safe-area-inset-bottom))+64px)] z-10 mx-auto max-w-4xl rounded-2xl px-4 py-2.5 sm:inset-x-3 sm:bottom-5 sm:px-5 sm:py-3 ' + (selected ? 'sm:left-6 sm:right-[460px]' : 'sm:inset-x-6')}>
        <div className="flex items-baseline justify-between gap-4">
          <div>
            <span className="font-display text-2xl text-gold">{formatYear(year, lang)}</span>
            {era && <span className="ml-3 text-xs uppercase tracking-[0.2em] text-travertine/60">{era.label[lang]}</span>}
          </div>
          {city.todayYear !== undefined ? (
            <select className="min-h-9 max-w-[45%] rounded bg-ink px-2 text-sm text-travertine"
              aria-label={t('chapter')} value={TIMELINE.find(e => e.year === year)?.year ?? ''}
              onChange={e => useApp.getState().setYear(Number(e.target.value))}>
              <option value="" disabled>{t('chapter')}</option>
              {TIMELINE.map(e => <option key={e.year} value={e.year}>{formatYear(e.year, lang)} · {pickL10n(e.label, lang)}</option>)}
            </select>
          ) : <p className="hidden max-w-md truncate text-right font-serif text-sm italic text-travertine/80 sm:block">
            {formatYear(nearest.year, lang)} · {nearest.label[lang]}
          </p>}
        </div>
        <div className="relative mt-2">
          <div className="absolute inset-x-0 top-1/2 flex h-2 -translate-y-1/2 overflow-hidden rounded-full">
            {ERAS.map((e) => (
              <div key={e.id} style={{ flex: Math.min(e.to, MAX) - Math.max(e.from, MIN), background: e.color }} title={e.label[lang]} />
            ))}
          </div>
          <input
            type="range" min={MIN} max={MAX} step={city.todayYear !== undefined ? 1 : 10} value={year} aria-valuetext={formatYear(year, lang)}
            onChange={(e) => useApp.getState().setYear(Number(e.target.value))}
            className="relative z-10 h-6 w-full cursor-pointer appearance-none bg-transparent accent-[#c9a45c]"
            aria-label={t('year')}
          />
          {TIMELINE.filter((e) => e.year >= MIN && e.year <= MAX).map((e) => (
            <button
              key={e.year + e.label.en}
              className="absolute top-1/2 z-20 h-3 w-1 -translate-x-1/2 -translate-y-1/2 rounded bg-travertine/80 hover:bg-white"
              style={{ left: `${((e.year - MIN) / (MAX - MIN)) * 100}%` }}
              onClick={() => useApp.getState().setYear(e.year)}
              title={`${formatYear(e.year, lang)} — ${e.label[lang]}`}
            />
          ))}
        </div>
      </div>
    </>
  )
}
