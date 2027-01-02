'use server'

import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'
import type { AuthError } from '@supabase/supabase-js'
import { createClient } from '@/lib/supabase/server'
import {
  EMAIL_PATTERN,
  MIN_PASSWORD_LENGTH,
  safeNextPath,
  type AuthFormState,
} from '@/lib/auth'

const UNEXPECTED = 'ລະບົບຂັດຂ້ອງຊົ່ວຄາວ ກະລຸນາລອງໃໝ່ອີກຄັ້ງ'
const RATE_LIMITED = 'ລອງຫຼາຍເກີນໄປ ກະລຸນາລໍຖ້າຈັກໜ່ອຍແລ້ວລອງໃໝ່'

function text(formData: FormData, key: string) {
  const value = formData.get(key)
  return typeof value === 'string' ? value.trim() : ''
}

function rawText(formData: FormData, key: string) {
  const value = formData.get(key)
  return typeof value === 'string' ? value : ''
}

async function callbackUrl(next: string) {
  const devRedirect = process.env.NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL
  let base: string
  if (devRedirect) {
    base = devRedirect
  } else {
    const h = await headers()
    const origin =
      h.get('origin') ??
      `${h.get('x-forwarded-proto') ?? 'https'}://${h.get('x-forwarded-host') ?? h.get('host')}`
    base = `${origin}/auth/callback`
  }
  const url = new URL(base)
  url.searchParams.set('next', next)
  return url.toString()
}

function isRateLimited(error: AuthError) {
  return error.status === 429 || error.code === 'over_request_rate_limit' || error.code === 'over_email_send_rate_limit'
}

function validatePassword(password: string) {
  if (password.length < MIN_PASSWORD_LENGTH) return `ລະຫັດຜ່ານຕ້ອງມີຢ່າງໜ້ອຍ ${MIN_PASSWORD_LENGTH} ຕົວອັກສອນ`
  if (password.length > 72) return 'ລະຫັດຜ່ານຍາວເກີນໄປ (ສູງສຸດ 72 ຕົວອັກສອນ)'
  return undefined
}

export async function signInWithPassword(_prev: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const email = text(formData, 'email').toLowerCase()
  const password = rawText(formData, 'password')
  const next = safeNextPath(formData.get('next'))

  const fieldErrors: AuthFormState['fieldErrors'] = {}
  if (!EMAIL_PATTERN.test(email)) fieldErrors.email = 'ກະລຸນາປ້ອນອີເມວໃຫ້ຖືກຕ້ອງ'
  if (!password) fieldErrors.password = 'ກະລຸນາປ້ອນລະຫັດຜ່ານ'
  if (Object.keys(fieldErrors).length) return { status: 'error', fieldErrors, email }

  const supabase = await createClient()
  const { error } = await supabase.auth.signInWithPassword({ email, password })

  if (error) {
    if (error.code === 'email_not_confirmed') {
      return { status: 'error', email, message: 'ກະລຸນາຢືນຢັນອີເມວຂອງທ່ານກ່ອນ — ກວດເບິ່ງກ່ອງຈົດໝາຍ (ລວມທັງ Spam)' }
    }
    if (isRateLimited(error)) return { status: 'error', email, message: RATE_LIMITED }
    if (error.code === 'invalid_credentials' || error.status === 400) {
      return { status: 'error', email, message: 'ອີເມວ ຫຼື ລະຫັດຜ່ານບໍ່ຖືກຕ້ອງ' }
    }
    console.error('[auth] sign-in failed:', error.code, error.status)
    return { status: 'error', email, message: UNEXPECTED }
  }

  revalidatePath('/', 'layout')
  redirect(next)
}

export async function signUp(_prev: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const fullName = text(formData, 'fullName')
  const email = text(formData, 'email').toLowerCase()
  const password = rawText(formData, 'password')
  const confirmPassword = rawText(formData, 'confirmPassword')

  const fieldErrors: AuthFormState['fieldErrors'] = {}
  if (fullName.length < 2 || fullName.length > 60) fieldErrors.fullName = 'ກະລຸນາປ້ອນຊື່ 2–60 ຕົວອັກສອນ'
  if (!EMAIL_PATTERN.test(email) || email.length > 254) fieldErrors.email = 'ກະລຸນາປ້ອນອີເມວໃຫ້ຖືກຕ້ອງ'
  const passwordError = validatePassword(password)
  if (passwordError) fieldErrors.password = passwordError
  if (password !== confirmPassword) fieldErrors.confirmPassword = 'ລະຫັດຜ່ານບໍ່ກົງກັນ'
  if (Object.keys(fieldErrors).length) return { status: 'error', fieldErrors, email }

  const supabase = await createClient()
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: await callbackUrl('/account'),
      data: { full_name: fullName },
    },
  })

  if (error) {
    if (isRateLimited(error)) return { status: 'error', email, message: RATE_LIMITED }
    if (error.code === 'weak_password') {
      return { status: 'error', email, fieldErrors: { password: 'ລະຫັດຜ່ານງ່າຍເກີນໄປ ກະລຸນາໃຊ້ຕົວອັກສອນ, ຕົວເລກ ແລະສັນຍາລັກປະສົມກັນ' } }
    }
    if (error.code === 'email_address_invalid') {
      return { status: 'error', email, fieldErrors: { email: 'ບໍ່ສາມາດໃຊ້ອີເມວນີ້ໄດ້ ກະລຸນາໃຊ້ອີເມວອື່ນ' } }
    }
    if (error.code === 'user_already_exists' || error.code === 'email_exists') {
      redirect('/auth/sign-up-success')
    }
    console.error('[auth] sign-up failed:', error.code, error.status)
    return { status: 'error', email, message: UNEXPECTED }
  }

  // Email confirmation disabled: the user is signed in immediately.
  if (data.session) {
    revalidatePath('/', 'layout')
    redirect('/account')
  }

  redirect('/auth/sign-up-success')
}

export async function signInWithGoogle(formData: FormData) {
  const next = safeNextPath(formData.get('next'))
  const supabase = await createClient()
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo: await callbackUrl(next) },
  })

  if (error || !data.url) {
    console.error('[auth] Google OAuth failed:', error?.code, error?.message)
    redirect('/auth/error?reason=google')
  }

  redirect(data.url)
}

export async function requestPasswordReset(_prev: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const email = text(formData, 'email').toLowerCase()
  if (!EMAIL_PATTERN.test(email)) {
    return { status: 'error', email, fieldErrors: { email: 'ກະລຸນາປ້ອນອີເມວໃຫ້ຖືກຕ້ອງ' } }
  }

  const supabase = await createClient()
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: await callbackUrl('/auth/update-password'),
  })

  if (error) {
    if (isRateLimited(error)) return { status: 'error', email, message: RATE_LIMITED }
    console.error('[auth] password reset failed:', error.code, error.status)
  }

  // Same response whether or not the account exists.
  return {
    status: 'success',
    email,
    message: 'ຖ້າມີບັນຊີທີ່ໃຊ້ອີເມວນີ້ ພວກເຮົາໄດ້ສົ່ງລິ້ງຕັ້ງລະຫັດຜ່ານໃໝ່ໄປໃຫ້ແລ້ວ ກະລຸນາກວດກ່ອງຈົດໝາຍ',
  }
}

export async function updatePassword(_prev: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const password = rawText(formData, 'password')
  const confirmPassword = rawText(formData, 'confirmPassword')

  const fieldErrors: AuthFormState['fieldErrors'] = {}
  const passwordError = validatePassword(password)
  if (passwordError) fieldErrors.password = passwordError
  if (password !== confirmPassword) fieldErrors.confirmPassword = 'ລະຫັດຜ່ານບໍ່ກົງກັນ'
  if (Object.keys(fieldErrors).length) return { status: 'error', fieldErrors }

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) {
    return { status: 'error', message: 'ລິ້ງໝົດອາຍຸແລ້ວ ກະລຸນາຂໍລິ້ງຕັ້ງລະຫັດຜ່ານໃໝ່ອີກຄັ້ງ' }
  }

  const { error } = await supabase.auth.updateUser({ password })
  if (error) {
    if (error.code === 'same_password') {
      return { status: 'error', fieldErrors: { password: 'ກະລຸນາໃຊ້ລະຫັດຜ່ານທີ່ຕ່າງຈາກເກົ່າ' } }
    }
    if (error.code === 'weak_password') {
      return { status: 'error', fieldErrors: { password: 'ລະຫັດຜ່ານງ່າຍເກີນໄປ' } }
    }
    if (isRateLimited(error)) return { status: 'error', message: RATE_LIMITED }
    console.error('[auth] update password failed:', error.code, error.status)
    return { status: 'error', message: UNEXPECTED }
  }

  revalidatePath('/', 'layout')
  redirect('/account?password=updated')
}

export async function signOut() {
  const supabase = await createClient()
  await supabase.auth.signOut()
  revalidatePath('/', 'layout')
  redirect('/')
}
