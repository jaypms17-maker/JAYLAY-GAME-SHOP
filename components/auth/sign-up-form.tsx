'use client'

import Link from 'next/link'
import { useActionState } from 'react'
import { signUp } from '@/app/auth/actions'
import { IDLE_AUTH_STATE, MIN_PASSWORD_LENGTH } from '@/lib/auth'
import { AuthField, Divider, FormAlert, GoogleButton } from './auth-fields'

export function SignUpForm({ next }: { next: string }) {
  const [state, formAction, pending] = useActionState(signUp, IDLE_AUTH_STATE)
  const loginHref = next === '/account' ? '/auth/login' : `/auth/login?next=${encodeURIComponent(next)}`

  return (
    <div className="auth-stack">
      <GoogleButton next={next} />
      <Divider />
      <form action={formAction} className="auth-form" noValidate>
        {state.status === 'error' && <FormAlert status="error" message={state.message} />}
        <AuthField
          id="fullName"
          label="ຊື່ທີ່ສະແດງ"
          type="text"
          autoComplete="name"
          required
          maxLength={60}
          error={state.fieldErrors?.fullName}
        />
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
          label={`ລະຫັດຜ່ານ (ຢ່າງໜ້ອຍ ${MIN_PASSWORD_LENGTH} ຕົວ)`}
          type="password"
          autoComplete="new-password"
          required
          minLength={MIN_PASSWORD_LENGTH}
          error={state.fieldErrors?.password}
        />
        <AuthField
          id="confirmPassword"
          label="ຢືນຢັນລະຫັດຜ່ານ"
          type="password"
          autoComplete="new-password"
          required
          error={state.fieldErrors?.confirmPassword}
        />
        <button type="submit" className="btn" disabled={pending}>
          {pending ? 'ກຳລັງສ້າງບັນຊີ…' : 'ສ້າງບັນຊີ'}
        </button>
      </form>
      <p className="muted auth-switch">
        ມີບັນຊີແລ້ວ?{' '}
        <Link href={loginHref} className="auth-link">
          ເຂົ້າສູ່ລະບົບ
        </Link>
      </p>
    </div>
  )
}
