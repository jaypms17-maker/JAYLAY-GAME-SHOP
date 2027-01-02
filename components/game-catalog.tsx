import Image from 'next/image'
import Link from 'next/link'
import { CATALOGS } from '@/lib/games'

export function GameCatalog() {
  return (
    <section aria-labelledby="topup-heading" className="home-section">
      <div className="section-head">
        <h2 id="topup-heading">ເຕີມເກມ</h2>
        <p className="muted">ເລືອກເກມ, ເລືອກແພັກເກັດ, ປ້ອນ ID ແລະຊຳລະຜ່ານ BCEL QR</p>
      </div>
      <div className="game-grid">
        {CATALOGS.map((catalog, index) => (
          <Link key={catalog.slug} href={`/topup/${catalog.slug}`} className="game-card">
            <div className="game-card-media">
              <Image
                src={catalog.image}
                alt=""
                fill
                sizes="(max-width: 600px) 50vw, 260px"
                priority={index < 2}
              />
            </div>
            <div className="game-card-body">
              <span className="eyebrow">{catalog.eyebrow}</span>
              <span className="game-card-title">{catalog.title}</span>
              <span className="game-card-cta">ເຕີມເລີຍ →</span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  )
}
