import Link from 'next/link'
import { getCurrentUser } from '@/lib/supabase/server'
import { signOut } from '@/app/auth/actions'
import { getDisplayName } from '@/lib/profile'

export async function SiteHeader() {
  const user = await getCurrentUser()

  return (
    <header>
      <div>
        <Link href="/" className="brand">
          JAYLAY <span>GAME SHOP</span>
        </Link>
        <div className="tag">TOP-UP · GAME ACCOUNTS</div>
      </div>
      <nav className="header-nav" aria-label="ບັນຊີລູກຄ້າ">
        {user ? (
          <>
            <Link href="/account" className="header-user">
              <span className="avatar" aria-hidden="true">
                {getDisplayName(user).charAt(0).toUpperCase()}
              </span>
              <span className="header-user-name">{getDisplayName(user)}</span>
            </Link>
            <form action={signOut}>
              <button type="submit" className="header-btn ghost">
                ອອກຈາກລະບົບ
              </button>
            </form>
          </>
        ) : (
          <>
            <Link href="/auth/login" className="header-btn ghost">
              ເຂົ້າສູ່ລະບົບ
            </Link>
            <Link href="/auth/sign-up" className="header-btn">
              ສະໝັກ
            </Link>
          </>
        )}
      </nav>
    </header>
  )
}
