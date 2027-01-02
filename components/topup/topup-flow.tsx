'use client'

import { useState } from 'react'
import type { Catalog } from '@/lib/games'
import type { GamePackage } from '@/lib/packages'
import { TopupForm } from '@/components/topup/topup-form'

export function TopupFlow({ catalog, packages }: { catalog: Catalog; packages: GamePackage[] }) {
  const [attempt, setAttempt] = useState(0)

  return (
    <TopupForm
      key={attempt}
      catalog={catalog}
      packages={packages}
      onNewOrder={() => setAttempt((n) => n + 1)}
    />
  )
}
