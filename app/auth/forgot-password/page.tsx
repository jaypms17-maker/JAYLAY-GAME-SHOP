import type { Metadata } from 'next'
import { AuthShell } from '@/components/auth/auth-shell'
import { ForgotPasswordForm } from '@/components/auth/password-forms'

export const metadata: Metadata = { title: 'ລືມລະຫັດຜ່ານ | JAYLAY GAME SHOP' }

export default function ForgotPasswordPage() {
  return (
    <AuthShell eyebrow="RESET PASSWORD" title="ລືມລະຫັດຜ່ານ" description="ປ້ອນອີເມວຂອງທ່ານ ແລ້ວພວກເຮົາຈະສົ່ງລິ້ງສຳລັບຕັ້ງລະຫັດຜ່ານໃໝ່ໃຫ້.">
      <ForgotPasswordForm />
    </AuthShell>
  )
}
