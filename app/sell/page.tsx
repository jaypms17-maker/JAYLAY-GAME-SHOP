import { redirect } from 'next/navigation'
import { SellForm } from '@/components/sell-form'
import { createClient } from '@/lib/supabase/server'
import type { SellRequest } from '@/lib/shop'

export default async function SellPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login')

  const { data } = await supabase
    .from('sell_requests')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })

  return <SellForm requests={(data ?? []) as SellRequest[]} />
}
