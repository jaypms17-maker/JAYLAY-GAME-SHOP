import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { SiteHeader } from '@/components/site-header'
import { OrderHistory, type CustomerOrder } from '@/components/account/order-history'
import { createClient } from '@/lib/supabase/server'
import { signOut } from '@/app/auth/actions'
import { getAuthProviderLabel, getDisplayName } from '@/lib/profile'

export const metadata: Metadata = { title: 'ບັນຊີຂອງຂ້ອຍ | JAYLAY GAME SHOP' }

export default async function AccountPage({ searchParams }: { searchParams: Promise<{ password?: string }> }) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login?next=/account')

  const { password } = await searchParams

  const { data, error } = await supabase
    .from('topup_orders')
    .select('order_code, package_name, game, price_lak, status, created_at')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })
    .limit(50)

  if (error) console.error('[account] order history unavailable:', error.code, error.message)

  const name = getDisplayName(user)
  const joined = new Date(user.created_at).toLocaleDateString('lo-LA', { dateStyle: 'medium' })

  return (
    <>
      <SiteHeader />
      <main className="account-main">
        {password === 'updated' && (
          <p className="alert alert-success" role="status">
            ປ່ຽນລະຫັດຜ່ານສຳເລັດແລ້ວ
          </p>
        )}

        <section className="profile-card" aria-labelledby="profile-heading">
          <div className="profile-avatar" aria-hidden="true">
            {name.charAt(0).toUpperCase()}
          </div>
          <div className="profile-info">
            <div className="eyebrow">MY ACCOUNT</div>
            <h1 id="profile-heading" className="profile-name">
              {name}
            </h1>
            <dl className="profile-meta">
              <div>
                <dt>ອີເມວ</dt>
                <dd>{user.email}</dd>
              </div>
              <div>
                <dt>ເຂົ້າສູ່ລະບົບດ້ວຍ</dt>
                <dd>{getAuthProviderLabel(user)}</dd>
              </div>
              <div>
                <dt>ເປັນສະມາຊິກແຕ່</dt>
                <dd>{joined}</dd>
              </div>
            </dl>
          </div>
          <div className="profile-actions">
            <Link href="/auth/update-password" className="btn secondary btn-link">
              ປ່ຽນລະຫັດຜ່ານ
            </Link>
            <form action={signOut}>
              <button type="submit" className="btn secondary">
                ອອກຈາກລະບົບ
              </button>
            </form>
          </div>
        </section>

        <OrderHistory orders={(data ?? []) as CustomerOrder[]} unavailable={Boolean(error)} />
      </main>
      <footer>© JAYLAY GAME SHOP</footer>
    </>
  )
}
