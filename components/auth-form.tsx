'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { useT } from '@/components/language-provider'
import { createClient } from '@/lib/supabase/client'

export function AuthForm({ mode }: { mode: 'login' | 'register' }) {
  const { t } = useT()
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [fullName, setFullName] = useState('')
  const [phone, setPhone] = useState('')
  const [error, setError] = useState('')
  const [info, setInfo] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError('')
    setInfo('')
    const supabase = createClient()

    if (mode === 'login') {
      const { error: err } = await supabase.auth.signInWithPassword({ email, password })
      setBusy(false)
      if (err) {
        setError(
          /confirm/i.test(err.message)
            ? t('auth.notConfirmed')
            : err.status && err.status >= 500
              ? t('auth.failed')
              : t('auth.invalid'),
        )
        return
      }
      router.push('/')
      router.refresh()
      return
    }

    const { data, error: err } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo:
          process.env.NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL ?? `${window.location.origin}/auth/callback`,
        data: { full_name: fullName.trim(), phone: phone.trim() },
      },
    })
    setBusy(false)
    if (err) {
      setError(err.message.toLowerCase().includes('password') ? t('auth.password') : t('auth.failed'))
      return
    }
    if (data.session) {
      router.push('/')
      router.refresh()
    } else {
      setInfo(t('auth.checkEmail'))
    }
  }

  return (
    <main className="narrow">
      <form className="panel" onSubmit={submit}>
        <h1 className="h1">{t(mode === 'login' ? 'auth.loginTitle' : 'auth.registerTitle')}</h1>
        {mode === 'register' && (
          <>
            <label className="muted" htmlFor="fullName">
              {t('auth.fullName')}
            </label>
            <input
              className="field"
              id="fullName"
              required
              autoComplete="name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
            />
            <label className="muted" htmlFor="phone">
              {t('auth.phone')}
            </label>
            <input
              className="field"
              id="phone"
              required
              autoComplete="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </>
        )}
        <label className="muted" htmlFor="email">
          {t('auth.email')}
        </label>
        <input
          className="field"
          id="email"
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <label className="muted" htmlFor="password">
          {t('auth.password')}
        </label>
        <input
          className="field"
          id="password"
          type="password"
          required
          minLength={6}
          autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
        {info && (
          <p className="note" role="status">
            {info}
          </p>
        )}
        <button type="submit" className="btn" disabled={busy}>
          {busy ? t('common.loading') : t(mode === 'login' ? 'auth.loginTitle' : 'auth.registerTitle')}
        </button>
        <p className="note">
          <Link className="textlink" href={mode === 'login' ? '/auth/sign-up' : '/auth/login'}>
            {t(mode === 'login' ? 'auth.noAccount' : 'auth.haveAccount')}
          </Link>
        </p>
      </form>
    </main>
  )
}
