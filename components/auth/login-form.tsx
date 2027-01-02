'use client'

import Link from 'next/link'
import { useActionState } from 'react'
import { signInWithPassword } from '@/app/auth/actions'
import { IDLE_AUTH_STATE } from '@/lib/auth'
import { AuthField, Divider, FormAlert, GoogleButton } from './auth-fields'

export function LoginForm({ next }: { next: string }) {
  const [state, formAction, pending] = useActionState(signInWithPassword, IDLE_AUTH_STATE)
  const registerHref = next === '/account' ? '/auth/sign-up' : `/auth/sign-up?next=${encodeURIComponent(next)}`

  return (
    <div className="auth-stack">
      <GoogleButton next={next} />
      <Divider />
      <form action={formAction} className="auth-form" noValidate>
        <input type="hidden" name="next" value={next} />
        {state.status === 'error' && <FormAlert status="error" message={state.message} />}
        <AuthField
          id="email"
          label="ອີເມວ"
          type="email"
          autoComplete="email"
          inputMode="email"
          required
          defaultValue={state.email}
          error={state.fieldErrors?.email}
        />
        <AuthField
          id="password"
          label="ລະຫັດຜ່ານ"
          type="password"
          autoComplete="current-password"
          required
          error={state.fieldErrors?.password}
        />
        <Link href="/auth/forgot-password" className="auth-link auth-forgot">
          ລືມລະຫັດຜ່ານ?
        </Link>
        <button type="submit" className="btn" disabled={pending}>
          {pending ? 'ກຳລັງເຂົ້າສູ່ລະບົບ…' : 'ເຂົ້າສູ່ລະບົບ'}
        </button>
      </form>
      <p className="muted auth-switch">
        ຍັງບໍ່ມີບັນຊີ?{' '}
        <Link href={registerHref} className="auth-link">
          ສະໝັກສະມາຊິກ
        </Link>
      </p>
    </div>
  )
}
