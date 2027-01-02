import type { Metadata } from 'next'
import Link from 'next/link'
import { AuthShell } from '@/components/auth/auth-shell'
import { UpdatePasswordForm } from '@/components/auth/password-forms'
import { getCurrentUser } from '@/lib/supabase/server'

export const metadata: Metadata = { title: 'ຕັ້ງລະຫັດຜ່ານໃໝ່ | JAYLAY GAME SHOP' }

export default async function UpdatePasswordPage() {
  const user = await getCurrentUser()

  if (!user) {
    return (
      <AuthShell eyebrow="LINK EXPIRED" title="ລິ້ງໝົດອາຍຸ" description="ລິ້ງຕັ້ງລະຫັດຜ່ານນີ້ໃຊ້ບໍ່ໄດ້ແລ້ວ ຫຼືໝົດອາຍຸ. ກະລຸນາຂໍລິ້ງໃໝ່.">
        <Link href="/auth/forgot-password" className="btn btn-link">
          ຂໍລິ້ງໃໝ່
        </Link>
      </AuthShell>
    )
  }

  return (
    <AuthShell eyebrow="NEW PASSWORD" title="ຕັ້ງລະຫັດຜ່ານໃໝ່" description={`ສຳລັບບັນຊີ ${user.email ?? ''}`}>
      <UpdatePasswordForm />
    </AuthShell>
  )
}
