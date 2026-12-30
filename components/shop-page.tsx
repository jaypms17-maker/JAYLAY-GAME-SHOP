'use client'

import Image from 'next/image'
import { useEffect, useMemo, useRef, useState } from 'react'
import { CheckoutDialog } from '@/components/checkout-dialog'
import { ProductCard } from '@/components/product-card'
import { useT } from '@/components/language-provider'
import { localDesc, localName } from '@/lib/i18n'
import { formatLak, type CartLine, type Product } from '@/lib/shop'

export function ShopPage({ products, signedIn }: { products: Product[]; signedIn: boolean }) {
  const { t, lang } = useT()
  const [query, setQuery] = useState('')
  const [game, setGame] = useState('all')
  const [cart, setCart] = useState<Record<string, number>>({})
  const [cartOpen, setCartOpen] = useState(false)
  const [checkoutItems, setCheckoutItems] = useState<CartLine[] | null>(null)
  const drawerRef = useRef<HTMLDialogElement>(null)

  const games = useMemo(() => Array.from(new Set(products.map((p) => p.game))), [products])

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase()
    return products.filter((p) => {
      if (game !== 'all' && p.game !== game) return false
      if (!q) return true
      return [p.game, localName(p, lang), localDesc(p, lang)].some((s) => s.toLowerCase().includes(q))
    })
  }, [products, query, game, lang])

  const lines: CartLine[] = products.filter((p) => cart[p.id]).map((p) => ({ product: p, qty: cart[p.id] }))
  const count = lines.reduce((n, l) => n + l.qty, 0)
  const subtotal = lines.reduce((sum, l) => sum + l.product.price * l.qty, 0)

  useEffect(() => {
    const drawer = drawerRef.current
    if (!drawer) return
    if (cartOpen && !drawer.open) drawer.showModal()
    else if (!cartOpen && drawer.open) drawer.close()
  }, [cartOpen])

  function addToCart(product: Product) {
    setCart((c) => ({ ...c, [product.id]: Math.min((c[product.id] ?? 0) + 1, 20) }))
    setCartOpen(true)
  }

  function changeQty(id: string, delta: number) {
    setCart((c) => {
      const next = { ...c }
      const qty = (next[id] ?? 0) + delta
      if (qty <= 0) delete next[id]
      else next[id] = Math.min(qty, 20)
      return next
    })
  }

  function removeLine(id: string) {
    setCart((c) => {
      const next = { ...c }
      delete next[id]
      return next
    })
  }

  function startCheckout() {
    setCheckoutItems(lines)
    setCartOpen(false)
  }

  return (
    <>
      <div className="toolbar">
        <label className="sr-only" htmlFor="shop-search">
          {t('shop.search')}
        </label>
        <input
          id="shop-search"
          type="search"
          className="field search"
          placeholder={t('shop.search')}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <button type="button" className="btn cart-btn" onClick={() => setCartOpen(true)}>
          {t('shop.cart')} ({count})
        </button>
      </div>

      <div className="tabs" role="group" aria-label="Category">
        {['all', ...games].map((g) => (
          <button
            key={g}
            type="button"
            aria-pressed={game === g}
            className={game === g ? 'tab active' : 'tab'}
            onClick={() => setGame(g)}
          >
            {g === 'all' ? t('shop.all').toUpperCase() : g.toUpperCase()}
          </button>
        ))}
      </div>

      {visible.length === 0 && <p className="muted">{t('shop.noResults')}</p>}
      <section className="grid" aria-label="Products">
        {visible.map((product, index) => (
          <ProductCard key={product.id} product={product} priority={index === 0} onBuy={addToCart} />
        ))}
      </section>

      <dialog
        ref={drawerRef}
        className="drawer"
        aria-labelledby="cart-title"
        onClose={() => setCartOpen(false)}
        onClick={(e) => {
          if (e.target === e.currentTarget) setCartOpen(false)
        }}
      >
        <div className="drawer-inner">
          <div className="modal-head">
            <h2 id="cart-title">
              {t('shop.cart')} ({count})
            </h2>
            <button type="button" className="close" aria-label={t('co.close')} onClick={() => setCartOpen(false)}>
              ×
            </button>
          </div>

          <div className="cart-lines">
            {lines.length === 0 && <p className="muted">{t('shop.cartEmpty')}</p>}
            {lines.map(({ product, qty }) => (
              <div className="cart-line" key={product.id}>
                <div className="cart-thumb">
                  {product.image_url && (
                    <Image
                      src={product.image_url}
                      alt=""
                      fill
                      sizes="64px"
                      unoptimized={product.image_url.startsWith('http')}
                    />
                  )}
                </div>
                <div className="cart-info">
                  <strong>{localName(product, lang)}</strong>
                  <div className="price small">
                    {formatLak(product.price * qty)} {t('shop.currency')}
                  </div>
                  <div className="qty" role="group" aria-label={t('shop.qty')}>
                    <button type="button" aria-label="-" onClick={() => changeQty(product.id, -1)}>
                      −
                    </button>
                    <span aria-live="polite">{qty}</span>
                    <button type="button" aria-label="+" onClick={() => changeQty(product.id, 1)}>
                      +
                    </button>
                    <button type="button" className="linkbtn remove" onClick={() => removeLine(product.id)}>
                      {t('shop.remove')}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="cart-foot">
            <div className="row">
              <span className="muted">{t('shop.subtotal')}</span>
              <span className="price">
                {formatLak(subtotal)} {t('shop.currency')}
              </span>
            </div>
            <button type="button" className="btn" disabled={lines.length === 0} onClick={startCheckout}>
              {t('shop.checkout')}
            </button>
          </div>
        </div>
      </dialog>

      <CheckoutDialog
        items={checkoutItems}
        signedIn={signedIn}
        onClose={() => setCheckoutItems(null)}
        onOrdersCreated={() => setCart({})}
      />
    </>
  )
}
