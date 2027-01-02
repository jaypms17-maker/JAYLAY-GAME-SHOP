import type { Metadata } from 'next'
import Link from 'next/link'
import { AuthShell } from '@/components/auth/auth-shell'

export const metadata: Metadata = { title: 'ເກີດຂໍ້ຜິດພາດ | JAYLAY GAME SHOP' }

const MESSAGES: Record<string, string> = {
  google: 'ບໍ່ສາມາດເຂົ້າສູ່ລະບົບດ້ວຍ Google ໄດ້ໃນຕອນນີ້ ກະລຸນາໃຊ້ອີເມວ ແລະລະຫັດຜ່ານແທນ ຫຼືລອງໃໝ່ພາຍຫຼັງ.',
  link: 'ລິ້ງນີ້ບໍ່ຖືກຕ້ອງ ຫຼືໝົດອາຍຸແລ້ວ ກະລຸນາລອງໃໝ່ອີກຄັ້ງ.',
}

export default async function AuthErrorPage({ searchParams }: { searchParams: Promise<{ reason?: string }> }) {
  const { reason } = await searchParams
  const message = (reason && MESSAGES[reason]) || 'ເກີດຂໍ້ຜິດພາດໃນການຢືນຢັນຕົວຕົນ ກະລຸນາລອງໃໝ່.'

  return (
    <AuthShell eyebrow="AUTH ERROR" title="ເກີດຂໍ້ຜິດພາດ" description={message}>
      <div className="auth-stack">
        <Link href="/auth/login" className="btn btn-link">
          ກັບໄປໜ້າເຂົ້າສູ່ລະບົບ
        </Link>
        <Link href="/" className="btn secondary btn-link">
          ກັບໜ້າຫຼັກ
        </Link>
      </div>
    </AuthShell>
  )
}
