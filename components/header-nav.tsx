'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useT } from '@/components/language-provider'
import { LANGS, LANG_LABELS, type Lang } from '@/lib/i18n'
import { createClient } from '@/lib/supabase/client'

export function HeaderNav({ signedIn, isAdmin }: { signedIn: boolean; isAdmin: boolean }) {
  const { t, lang, setLang } = useT()
  const router = useRouter()

  async function logout() {
    await createClient().auth.signOut()
    router.push('/')
    router.refresh()
  }

  return (
    <header>
      <Link href="/" className="brand">
        JAYLAY <span>GAME SHOP</span>
      </Link>
      <nav className="nav" aria-label="Main">
        <Link href="/shop">{t('nav.shop')}</Link>
        {signedIn && <Link href="/orders">{t('nav.orders')}</Link>}
        {signedIn && <Link href="/sell">{t('nav.sell')}</Link>}
        {isAdmin && <Link href="/admin">{t('nav.admin')}</Link>}
        {signedIn ? (
          <button type="button" className="linkbtn" onClick={logout}>
            {t('nav.logout')}
          </button>
        ) : (
          <>
            <Link href="/auth/login">{t('nav.login')}</Link>
            <Link href="/auth/sign-up">{t('nav.register')}</Link>
          </>
        )}
        <select
          className="lang"
          aria-label="Language"
          value={lang}
          onChange={(e) => setLang(e.target.value as Lang)}
        >
          {LANGS.map((l) => (
            <option key={l} value={l}>
              {LANG_LABELS[l]}
            </option>
          ))}
        </select>
      </nav>
    </header>
  )
}
