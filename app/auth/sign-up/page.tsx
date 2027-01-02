import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { AuthShell } from '@/components/auth/auth-shell'
import { SignUpForm } from '@/components/auth/sign-up-form'
import { getCurrentUser } from '@/lib/supabase/server'
import { safeNextPath } from '@/lib/auth'

export const metadata: Metadata = { title: 'ສະໝັກສະມາຊິກ | JAYLAY GAME SHOP' }

export default async function SignUpPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const next = safeNextPath((await searchParams).next)
  if (await getCurrentUser()) redirect(next)

  return (
    <AuthShell eyebrow="JOIN JAYLAY" title="ສະໝັກສະມາຊິກ" description="ສ້າງບັນຊີຟຣີ ເພື່ອບັນທຶກອໍເດີ້ເຕີມເກມທັງໝົດໄວ້ໃນບ່ອນດຽວ.">
      <SignUpForm next={next} />
    </AuthShell>
  )
}
