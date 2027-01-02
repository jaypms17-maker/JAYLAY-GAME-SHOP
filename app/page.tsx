import { SiteHeader } from '@/components/site-header'
import { Hero } from '@/components/hero'
import { GameCatalog } from '@/components/game-catalog'
import { ProductShop } from '@/components/product-shop'
import { HowToBuy } from '@/components/how-to-buy'
import { PRODUCTS } from '@/lib/shop'

export default function HomePage() {
  return (
    <>
      <SiteHeader />
      <main>
        <Hero />
        <GameCatalog />
        <section aria-labelledby="accounts-heading" className="home-section">
          <div className="section-head">
            <h2 id="accounts-heading">ບັນຊີເກມ</h2>
            <p className="muted">ບັນຊີເກມຄຸນນະພາບ ໃນລາຄາຄຸ້ມຄ່າ</p>
          </div>
          <ProductShop products={PRODUCTS} />
        </section>
        <HowToBuy />
      </main>
      <footer>© JAYLAY GAME SHOP · ກະລຸນາອ່ານລາຍລະອຽດກ່ອນຊື້</footer>
    </>
  )
}
