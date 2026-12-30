import { notFound, redirect } from 'next/navigation'
import { AdminPanel } from '@/components/admin-panel'
import { createClient } from '@/lib/supabase/server'
import type { Order, Product, Profile, SellRequest } from '@/lib/shop'

export default async function AdminPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login')

  const { data: me } = await supabase.from('profiles').select('role').eq('id', user.id).maybeSingle()
  if (me?.role !== 'admin') notFound()

  const [orders, products, profiles, sells] = await Promise.all([
    supabase.from('orders').select('*').order('created_at', { ascending: false }),
    supabase.from('products').select('*').order('created_at', { ascending: false }),
    supabase.from('profiles').select('*').order('created_at', { ascending: false }),
    supabase.from('sell_requests').select('*').order('created_at', { ascending: false }),
  ])

  const orderList = (orders.data ?? []) as Order[]
  const sellList = (sells.data ?? []) as SellRequest[]

  const paths = [
    ...orderList.map((o) => o.slip_path),
    ...sellList.map((s) => s.image_path),
  ].filter((p): p is string => !!p)

  const signed: Record<string, string> = {}
  if (paths.length) {
    const { data } = await supabase.storage.from('uploads').createSignedUrls(paths, 3600)
    data?.forEach((d) => {
      if (d.path && d.signedUrl) signed[d.path] = d.signedUrl
    })
  }

  return (
    <AdminPanel
      orders={orderList}
      products={(products.data ?? []) as Product[]}
      profiles={(profiles.data ?? []) as Profile[]}
      sellRequests={sellList}
      signedUrls={signed}
    />
  )
}
