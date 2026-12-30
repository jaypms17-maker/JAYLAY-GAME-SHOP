import Image from 'next/image'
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
  return (
    <article className="card">
      <div className="card-media">
        <Image
          src={product.image}
          alt={product.imageAlt}
          fill
          sizes="(max-width: 600px) 100vw, 540px"
          priority={priority}
        />
      </div>
      <div className="content">
        <div className="muted">{product.category}</div>
        <h2>{product.name}</h2>
        <div className="price">{formatLak(product.price)} ກີບ</div>
        <button type="button" className="btn" onClick={() => onBuy(product)}>
          ຊື້ດຽວນີ້
        </button>
      </div>
    </article>
  )
}
