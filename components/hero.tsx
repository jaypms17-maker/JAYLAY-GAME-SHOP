'use client'

import Link from 'next/link'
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
      <Link className="btn linkblock hero-cta" href="/shop">
        {t('shop.now')}
      </Link>
    </section>
  )
}
