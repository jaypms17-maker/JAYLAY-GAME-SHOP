export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
export const MIN_PASSWORD_LENGTH = 8

/** Only allow same-site relative paths as post-auth destinations (prevents open redirects). */
export function safeNextPath(value: unknown, fallback = '/account') {
  if (typeof value !== 'string') return fallback
  if (!value.startsWith('/') || value.startsWith('//') || value.startsWith('/\\')) return fallback
  return value
}

export type AuthFormState = {
  status: 'idle' | 'error' | 'success'
  message?: string
  fieldErrors?: Partial<Record<'email' | 'password' | 'confirmPassword' | 'fullName', string>>
  email?: string
}

export const IDLE_AUTH_STATE: AuthFormState = { status: 'idle' }
