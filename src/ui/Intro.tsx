import { useApp } from '../store'
import { useT } from '../i18n'
import { LangSwitch, SoundMenu } from './TopBar'
import { startAmbient } from './ambient'
import { useCity } from '../cities/active'
import { CITY_LIST } from '../cities/registry'
import { cityHash } from '../cities/routing'
import { pickL10n } from '../content/types'

export function Intro() {
  const t = useT()
  const city = useCity()
  const lang = useApp((s) => s.lang)
  const mode = useApp((s) => s.mode)
  const hidden = mode !== 'intro'
  return (
    <div
      className={
        'pointer-events-none absolute inset-0 flex flex-col items-center justify-end pb-[max(6.25rem,calc(env(safe-area-inset-bottom)+5.25rem))] pt-24 text-center transition-opacity duration-1000 sm:pb-[12vh] sm:pt-20 ' +
        (hidden ? 'opacity-0' : 'opacity-100')
      }
      style={{ background: 'radial-gradient(ellipse at 50% 30%, transparent 30%, rgba(20,14,9,.75) 100%)' }}
      aria-hidden={hidden}
    >
      {!hidden && (
        <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex flex-wrap items-center justify-between gap-2 px-3 pt-[max(0.75rem,env(safe-area-inset-top))] sm:px-5 sm:pt-5">
          {CITY_LIST.length > 1 ? (
            <div className="pointer-events-auto flex max-w-full flex-wrap items-center gap-1 rounded-full glass p-1 text-xs">
              {CITY_LIST.map((c) => (
                <button
                  key={c.id}
                  aria-pressed={c.id === city.id}
                  className={(c.id === city.id ? 'btn-active' : 'btn-ghost') + ' min-h-9 px-3 py-1 sm:min-h-0'}
                  onClick={() => { if (c.id !== city.id) window.location.hash = cityHash(c.id) }}
                >
                  {pickL10n(c.name, lang)}
                </button>
              ))}
            </div>
          ) : <span />}
          <div className="pointer-events-auto ml-auto flex items-center gap-2">
            <SoundMenu />
            <LangSwitch />
          </div>
        </div>
      )}
      <p className="mb-3 max-w-[22rem] px-6 font-sans text-[10px] uppercase leading-relaxed tracking-[0.25em] text-gold sm:max-w-none sm:text-xs sm:tracking-[0.35em]">{pickL10n(city.tagline, lang)}</p>
      <h1 className="font-display text-[13.5vw] font-bold leading-none tracking-[0.06em] text-travertine drop-shadow-[0_4px_30px_rgba(0,0,0,.6)] sm:text-8xl sm:tracking-[0.12em]">
        {pickL10n(city.name, lang).toUpperCase()}
      </h1>
      <p className="mt-3 max-w-xl px-6 font-serif text-lg italic text-travertine/90 sm:mt-4 sm:text-2xl">{pickL10n(city.subtitle, lang)}</p>
      {!hidden && (
        <div className="pointer-events-auto mt-7 flex w-full max-w-sm flex-col gap-2.5 px-6 sm:mt-10 sm:w-auto sm:max-w-none sm:flex-row sm:flex-wrap sm:justify-center sm:gap-3 sm:px-4">
          <button className="btn-gold justify-center px-7 py-3 text-base" onClick={() => { startAmbient(); useApp.getState().setMode('explore') }}>
            {t('explore')}
          </button>
          <button
            className="btn justify-center border border-travertine/40 px-7 py-3 text-base text-travertine hover:bg-white/10"
            onClick={() => { startAmbient(); useApp.getState().setEra('ancient'); useApp.getState().setMode('plan') }}
          >
            ▦ {t('plan')}
          </button>
          <button
            className="btn justify-center border border-travertine/40 px-7 py-3 text-base text-travertine hover:bg-white/10"
            onClick={() => { startAmbient(); useApp.getState().setMode('tour'); useApp.getState().setTour(0, true) }}
          >
            ▶ {t('tour')}
          </button>
          {city.capabilities.walk && (
            <button
              className="btn justify-center border border-gold/60 px-7 py-3 text-base text-gold hover:bg-gold/10"
              onClick={() => { startAmbient(); useApp.getState().setMode('choose') }}
            >
              ⚑ {t('walk')}
            </button>
          )}
        </div>
      )}
      <div className="absolute bottom-[max(1rem,env(safe-area-inset-bottom))] left-0 right-0 flex flex-col items-center gap-2 px-4 sm:flex-row sm:justify-center sm:gap-4">
        <span className="rounded-lg bg-white/95 px-2.5 py-1.5 shadow-lg"><img src="/brand/yasar-university.svg" alt="Yaşar University" className="h-7 w-auto sm:h-8" /></span>
        <p className="text-center font-sans text-[11px] tracking-[0.12em] text-travertine/65">{t('author')}</p>
      </div>
    </div>
  )
}
