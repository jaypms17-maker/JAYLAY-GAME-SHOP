import { createClient } from '@/lib/supabase/server'
import { HeaderNav } from '@/components/header-nav'

export async function SiteHeader() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  let isAdmin = false
  if (user) {
    const { data } = await supabase.from('profiles').select('role').eq('id', user.id).maybeSingle()
    isAdmin = data?.role === 'admin'
  }
  return <HeaderNav signedIn={!!user} isAdmin={isAdmin} />
}
