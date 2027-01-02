import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { AuthShell } from '@/components/auth/auth-shell'
import { LoginForm } from '@/components/auth/login-form'
import { getCurrentUser } from '@/lib/supabase/server'
import { safeNextPath } from '@/lib/auth'

export const metadata: Metadata = { title: 'ເຂົ້າສູ່ລະບົບ | JAYLAY GAME SHOP' }

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const next = safeNextPath((await searchParams).next)
  if (await getCurrentUser()) redirect(next)

  return (
    <AuthShell eyebrow="WELCOME BACK" title="ເຂົ້າສູ່ລະບົບ" description="ເຂົ້າສູ່ລະບົບເພື່ອເບິ່ງປະຫວັດການເຕີມເກມ ແລະຕິດຕາມສະຖານະອໍເດີ້.">
      <LoginForm next={next} />
    </AuthShell>
  )
}
