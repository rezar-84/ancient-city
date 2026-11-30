import { useProgress } from '@react-three/drei'
import { useEffect, useState } from 'react'
import { useT } from '../i18n'
import { useApp } from '../store'
import { useCity } from '../cities/active'
import { pickL10n } from '../content/types'

export function Loader({ error, onRecover }: { error?: string | null; onRecover?: () => void }) {
  const t = useT()
  const city = useCity()
  const lang = useApp((s) => s.lang)
  const { active, progress } = useProgress()
  const [gone, setGone] = useState(false)
  useEffect(() => {
    if (!error && !active && progress === 100) {
      const id = setTimeout(() => setGone(true), 600)
      return () => clearTimeout(id)
    }
  }, [error, active, progress])
  if (gone && !error) return null
  const done = !error && !active && progress === 100
  return (
    <div className={'absolute inset-0 z-50 grid place-items-center bg-[#16100b] transition-opacity duration-700 ' + (done ? 'pointer-events-none opacity-0' : 'opacity-100')}>
      <div className="max-w-md px-6 text-center">
        <p className="font-display text-3xl tracking-[0.3em] text-travertine">{pickL10n(city.name, lang).toUpperCase()}</p>
        {error ? (
          <>
            <p className="mt-4 text-sm text-terracotta">{error}</p>
            {onRecover && (
              <button className="btn-gold mt-5 px-5 py-2 text-sm" onClick={onRecover}>
                Hierapolis
              </button>
            )}
          </>
        ) : (
          <>
            <div className="mx-auto mt-6 h-px w-56 bg-white/10"><div className="h-px bg-gold transition-all" style={{ width: `${progress}%` }} /></div>
            <p className="mt-4 font-serif italic text-travertine/60">{city.loadingText ? pickL10n(city.loadingText, lang) : t('loading')}</p>
          </>
        )}
      </div>
    </div>
  )
}
