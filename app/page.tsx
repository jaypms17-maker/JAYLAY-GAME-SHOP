import { SiteHeader } from '@/components/site-header'
import { Hero } from '@/components/hero'
import { ProductShop } from '@/components/product-shop'
import { HowToBuy } from '@/components/how-to-buy'
import { PRODUCTS } from '@/lib/shop'

export default function HomePage() {
  return (
    <>
      <SiteHeader />
      <main>
        <Hero />
        <ProductShop products={PRODUCTS} />
        <HowToBuy />
      </main>
      <footer>© JAYLAY GAME SHOP · ກະລຸນາອ່ານລາຍລະອຽດກ່ອນຊື້</footer>
    </>
  )
}
