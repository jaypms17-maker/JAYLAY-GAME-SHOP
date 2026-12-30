import type { Metadata } from 'next'
import { ShopPage } from '@/components/shop-page'
import { SiteFooter } from '@/components/site-footer'
import { createClient } from '@/lib/supabase/server'
import type { Product } from '@/lib/shop'

export const metadata: Metadata = {
  title: 'Shop | JAYLAY GAME SHOP',
  description: 'Mobile Legends and Free Fire diamonds, UC, passes and game accounts. Pay with BCEL Lao QR.',
}

export default async function ShopRoute() {
  const supabase = await createClient()
  const [{ data: products }, { data: auth }] = await Promise.all([
    supabase.from('products').select('*').eq('active', true).order('created_at'),
    supabase.auth.getUser(),
  ])

  return (
    <div className="shop-theme">
      <main>
        <ShopPage products={(products ?? []) as Product[]} signedIn={!!auth.user} />
      </main>
      <SiteFooter />
    </div>
  )
}
