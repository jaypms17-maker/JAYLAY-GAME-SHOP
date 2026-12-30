import { Suspense } from 'react'
import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { SiteHeader } from '@/components/site-header'
import { TopupPackages, TopupPackagesSkeleton } from '@/components/topup/topup-packages'
import { CATALOGS, getCatalog } from '@/lib/games'

type Props = { params: Promise<{ game: string }> }

export function generateStaticParams() {
  return CATALOGS.map((catalog) => ({ game: catalog.slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { game } = await params
  const catalog = getCatalog(game)
  if (!catalog) return {}
  return {
    title: `ເຕີມ ${catalog.title} | JAYLAY GAME SHOP`,
    description: `${catalog.description} · ລາຄາເປັນ LAK · ຊຳລະຜ່ານ BCEL Lao QR`,
  }
}

export default async function TopupPage({ params }: Props) {
  const { game } = await params
  const catalog = getCatalog(game)
  if (!catalog) notFound()

  return (
    <>
      <SiteHeader />
      <main>
        <Link href="/" className="back-link">
          ← ກັບໜ້າຫຼັກ
        </Link>
        <section className="topup-hero">
          <div className="topup-hero-media">
            <Image src={catalog.image} alt={catalog.imageAlt} fill sizes="(max-width: 700px) 100vw, 360px" priority />
          </div>
          <div>
            <div className="eyebrow">{catalog.eyebrow}</div>
            <h1 className="topup-title">{catalog.title}</h1>
            <p className="muted">{catalog.description}. ລາຄາສະແດງເປັນກີບ (LAK), ຊຳລະຜ່ານ BCEL Lao QR.</p>
          </div>
        </section>
        <Suspense fallback={<TopupPackagesSkeleton />}>
          <TopupPackages catalog={catalog} />
        </Suspense>
      </main>
    </>
  )
}
