'use client'

import Link from 'next/link'
import { useActionState } from 'react'
import { requestPasswordReset, updatePassword } from '@/app/auth/actions'
import { IDLE_AUTH_STATE, MIN_PASSWORD_LENGTH } from '@/lib/auth'
import { AuthField, FormAlert } from './auth-fields'

export function ForgotPasswordForm() {
  const [state, formAction, pending] = useActionState(requestPasswordReset, IDLE_AUTH_STATE)

  if (state.status === 'success') {
    return (
      <div className="auth-stack">
        <FormAlert status="success" message={state.message} />
        <Link href="/auth/login" className="btn secondary btn-link">
          ກັບໄປໜ້າເຂົ້າສູ່ລະບົບ
        </Link>
      </div>
    )
  }

  return (
    <div className="auth-stack">
      <form action={formAction} className="auth-form" noValidate>
        {state.status === 'error' && <FormAlert status="error" message={state.message} />}
        <AuthField
          id="email"
          label="ອີເມວທີ່ໃຊ້ສະໝັກ"
          type="email"
          autoComplete="email"
          inputMode="email"
          required
          defaultValue={state.email}
          error={state.fieldErrors?.email}
        />
        <button type="submit" className="btn" disabled={pending}>
          {pending ? 'ກຳລັງສົ່ງ…' : 'ສົ່ງລິ້ງຕັ້ງລະຫັດຜ່ານໃໝ່'}
        </button>
      </form>
      <p className="muted auth-switch">
        ຈື່ລະຫັດຜ່ານໄດ້ແລ້ວ?{' '}
        <Link href="/auth/login" className="auth-link">
          ເຂົ້າສູ່ລະບົບ
        </Link>
      </p>
    </div>
  )
}

export function UpdatePasswordForm() {
  const [state, formAction, pending] = useActionState(updatePassword, IDLE_AUTH_STATE)

  return (
    <form action={formAction} className="auth-form" noValidate>
      {state.status === 'error' && <FormAlert status="error" message={state.message} />}
      <AuthField
        id="password"
        label={`ລະຫັດຜ່ານໃໝ່ (ຢ່າງໜ້ອຍ ${MIN_PASSWORD_LENGTH} ຕົວ)`}
        type="password"
        autoComplete="new-password"
        required
        minLength={MIN_PASSWORD_LENGTH}
        error={state.fieldErrors?.password}
      />
      <AuthField
        id="confirmPassword"
        label="ຢືນຢັນລະຫັດຜ່ານໃໝ່"
        type="password"
        autoComplete="new-password"
        required
        error={state.fieldErrors?.confirmPassword}
      />
      <button type="submit" className="btn" disabled={pending}>
        {pending ? 'ກຳລັງບັນທຶກ…' : 'ບັນທຶກລະຫັດຜ່ານໃໝ່'}
      </button>
    </form>
  )
}
