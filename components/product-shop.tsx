'use client'

import { useState } from 'react'
import { ProductCard } from '@/components/product-card'
import { CheckoutDialog } from '@/components/checkout-dialog'
import { useT } from '@/components/language-provider'
import type { Product } from '@/lib/shop'

type Filter = 'all' | 'topup' | 'account'

export function ProductShop({ products, signedIn }: { products: Product[]; signedIn: boolean }) {
  const { t } = useT()
  const [selected, setSelected] = useState<Product | null>(null)
  const [filter, setFilter] = useState<Filter>('all')
  const visible = filter === 'all' ? products : products.filter((p) => p.category === filter)

  return (
    <>
      <div className="tabs" role="tablist">
        {(['all', 'topup', 'account'] as const).map((f) => (
          <button
            key={f}
            type="button"
            role="tab"
            aria-selected={filter === f}
            className={filter === f ? 'tab active' : 'tab'}
            onClick={() => setFilter(f)}
          >
            {t(`shop.${f}`)}
          </button>
        ))}
      </div>
      {visible.length === 0 && <p className="muted">{t('shop.empty')}</p>}
      <section className="grid" aria-label="Products">
        {visible.map((product, index) => (
          <ProductCard key={product.id} product={product} priority={index === 0} onBuy={setSelected} />
        ))}
      </section>
      <CheckoutDialog
        items={selected ? [{ product: selected, qty: 1 }] : null}
        signedIn={signedIn}
        onClose={() => setSelected(null)}
      />
    </>
  )
}
