import { redirect } from 'next/navigation'
import { OrdersList } from '@/components/orders-list'
import { createClient } from '@/lib/supabase/server'
import type { Order } from '@/lib/shop'

export default async function OrdersPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login')

  const { data } = await supabase
    .from('orders')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })

  return <OrdersList orders={(data ?? []) as Order[]} />
}
