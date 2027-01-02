import type { User } from '@supabase/supabase-js'

export function getDisplayName(user: User) {
  const meta = user.user_metadata ?? {}
  const name = typeof meta.full_name === 'string' ? meta.full_name : typeof meta.name === 'string' ? meta.name : ''
  return name.trim() || user.email?.split('@')[0] || 'ລູກຄ້າ'
}

export function getAuthProviderLabel(user: User) {
  const provider = user.app_metadata?.provider
  return provider === 'google' ? 'Google' : 'ອີເມວ'
}
