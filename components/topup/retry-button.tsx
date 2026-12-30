'use client'

import { useTransition } from 'react'
import { useRouter } from 'next/navigation'

export function RetryButton() {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()

  return (
    <button
      type="button"
      className="btn secondary"
      disabled={isPending}
      onClick={() => startTransition(() => router.refresh())}
    >
      {isPending ? 'ກຳລັງລອງໃໝ່…' : 'ລອງໃໝ່'}
    </button>
  )
}
