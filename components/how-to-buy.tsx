'use client'

import { useT } from '@/components/language-provider'
import { SHOP } from '@/lib/shop'

export function HowToBuy() {
  const { t } = useT()
  return (
    <>
      <section className="panel" aria-labelledby="how-to-buy">
        <h2 id="how-to-buy">{t('how.title')}</h2>
        <p className="muted">{t('how.steps')}</p>
        <div className="contacts">
          <a href={`https://wa.me/${SHOP.whatsappNumber}`} target="_blank" rel="noopener noreferrer">
            {t('how.whatsapp')}
          </a>
          <a href={SHOP.facebookUrl} target="_blank" rel="noopener noreferrer">
            Facebook
          </a>
        </div>
      </section>
      <section className="panel" aria-labelledby="important-note">
        <h3 id="important-note">{t('how.noteTitle')}</h3>
        <p className="note">{t('how.note')}</p>
      </section>
    </>
  )
}
