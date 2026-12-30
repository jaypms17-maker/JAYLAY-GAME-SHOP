import { connection } from 'next/server'
import type { Catalog } from '@/lib/games'
import { getActivePackages } from '@/lib/packages'
import { TopupFlow } from '@/components/topup/topup-flow'
import { RetryButton } from '@/components/topup/retry-button'

export async function TopupPackages({ catalog }: { catalog: Catalog }) {
  await connection()
  const result = await getActivePackages(catalog)

  if (!result.ok) {
    return (
      <div className="state-box" role="alert">
        <h2>ເກີດຂໍ້ຜິດພາດ</h2>
        <p className="muted">{result.message}</p>
        <RetryButton />
      </div>
    )
  }

  if (result.packages.length === 0) {
    return (
      <div className="state-box">
        <h2>ຍັງບໍ່ມີແພັກເກັດເປີດໃຫ້ບໍລິການ</h2>
        <p className="muted">ກະລຸນາກັບມາໃໝ່ພາຍຫຼັງ ຫຼືສອບຖາມຮ້ານຜ່ານ WhatsApp.</p>
      </div>
    )
  }

  return <TopupFlow catalog={catalog} packages={result.packages} />
}

export function TopupPackagesSkeleton() {
  return (
    <div className="topup-form" aria-busy="true" aria-label="ກຳລັງໂຫຼດແພັກເກັດ">
      <div className="skeleton skeleton-title" />
      <div className="pkg-grid">
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className="skeleton skeleton-pkg" />
        ))}
      </div>
      <div className="skeleton skeleton-field" />
      <div className="skeleton skeleton-field" />
    </div>
  )
}
