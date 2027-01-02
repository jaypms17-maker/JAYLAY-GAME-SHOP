import type { Metadata } from 'next'
import Link from 'next/link'
import { AuthShell } from '@/components/auth/auth-shell'

export const metadata: Metadata = { title: 'ກວດອີເມວຂອງທ່ານ | JAYLAY GAME SHOP' }

export default function SignUpSuccessPage() {
  return (
    <AuthShell
      eyebrow="ALMOST THERE"
      title="ກວດອີເມວຂອງທ່ານ"
      description="ພວກເຮົາໄດ້ສົ່ງລິ້ງຢືນຢັນໄປທີ່ອີເມວຂອງທ່ານແລ້ວ. ກົດລິ້ງນັ້ນເພື່ອເປີດໃຊ້ບັນຊີ (ກວດໃນ Spam ນຳ)."
    >
      <div className="auth-stack">
        <Link href="/auth/login" className="btn btn-link">
          ໄປໜ້າເຂົ້າສູ່ລະບົບ
        </Link>
        <Link href="/" className="btn secondary btn-link">
          ກັບໜ້າຫຼັກ
        </Link>
      </div>
    </AuthShell>
  )
}
