'use client'

import { useT } from '@/components/language-provider'

export function Hero() {
  const { t } = useT()
  return (
    <section className="hero">
      <div className="eyebrow">LEVEL UP YOUR GAME</div>
      <h1>
        {t('hero.title1')}
        <br />
        <span className="accent">{t('hero.title2')}</span>
      </h1>
      <p>{t('hero.sub')}</p>
    </section>
  )
}
