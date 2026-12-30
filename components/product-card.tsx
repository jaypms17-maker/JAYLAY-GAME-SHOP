'use client'

import Image from 'next/image'
import { useT } from '@/components/language-provider'
import { localDesc, localName } from '@/lib/i18n'
import { formatLak, type Product } from '@/lib/shop'

export function ProductCard({
  product,
  priority,
  onBuy,
}: {
  product: Product
  priority?: boolean
  onBuy: (product: Product) => void
}) {
  const { t, lang } = useT()
  const name = localName(product, lang)
  const desc = localDesc(product, lang)
  return (
    <article className="card">
      <div className="card-media">
        {product.image_url && (
          <Image
            src={product.image_url}
            alt={name}
            fill
            sizes="(max-width: 600px) 100vw, 540px"
            priority={priority}
            unoptimized={product.image_url.startsWith('http')}
          />
        )}
      </div>
      <div className="content">
        <div className="muted">
          {t(product.category === 'topup' ? 'shop.topup' : 'shop.account')} · {product.game}
        </div>
        <h2>{name}</h2>
        {desc && <p className="muted">{desc}</p>}
        <div className="price">
          {formatLak(product.price)} {t('shop.currency')}
        </div>
        <button type="button" className="btn" onClick={() => onBuy(product)}>
          {t('shop.buy')}
        </button>
      </div>
    </article>
  )
}
