import { Hero } from '@/components/hero'
import { ProductShop } from '@/components/product-shop'
import { HowToBuy } from '@/components/how-to-buy'
import { SiteFooter } from '@/components/site-footer'
import { createClient } from '@/lib/supabase/server'
import type { Product } from '@/lib/shop'

export default async function HomePage() {
  const supabase = await createClient()
  const [{ data: products }, { data: auth }] = await Promise.all([
    supabase.from('products').select('*').eq('active', true).order('created_at'),
    supabase.auth.getUser(),
  ])

  return (
    <>
      <main>
        <Hero />
        <ProductShop products={(products ?? []) as Product[]} signedIn={!!auth.user} />
        <HowToBuy />
      </main>
      <SiteFooter />
    </>
  )
}
