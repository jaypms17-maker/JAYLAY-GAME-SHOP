'use client'

import { useState } from 'react'
import { ProductCard } from '@/components/product-card'
import { CheckoutDialog } from '@/components/checkout-dialog'
import { createOrderCode, type Product } from '@/lib/shop'

type Selection = { product: Product; orderCode: string }

export function ProductShop({ products }: { products: Product[] }) {
  const [selection, setSelection] = useState<Selection | null>(null)

  return (
    <>
      <section className="grid" aria-label="ສິນຄ້າ">
        {products.map((product, index) => (
          <ProductCard
            key={product.id}
            product={product}
            priority={index === 0}
            onBuy={(p) => setSelection({ product: p, orderCode: createOrderCode() })}
          />
        ))}
      </section>
      <CheckoutDialog selection={selection} onClose={() => setSelection(null)} />
    </>
  )
}
