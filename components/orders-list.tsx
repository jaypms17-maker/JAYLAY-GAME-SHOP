'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { useT } from '@/components/language-provider'
import { createClient } from '@/lib/supabase/client'
import { SHOP, fileExt, formatLak, validImage, type Order } from '@/lib/shop'

function OrderCard({ order }: { order: Order }) {
  const { t } = useT()
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [file, setFile] = useState<File | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const canPay = ['pending_payment', 'payment_submitted', 'rejected'].includes(order.status)

  async function submitSlip() {
    if (!validImage(file)) return setError(t('co.chooseFile'))
    setBusy(true)
    setError('')
    const supabase = createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user) return setError(t('co.loginFirst'))
    const path = `${user.id}/${order.id}-${Date.now()}.${fileExt(file)}`
    const up = await supabase.storage.from('uploads').upload(path, file, { contentType: file.type })
    if (up.error) {
      setBusy(false)
      return setError(t('common.error'))
    }
    const { error: err } = await supabase.rpc('attach_slip', { p_order_id: order.id, p_path: path })
    setBusy(false)
    if (err) return setError(t('common.error'))
    setOpen(false)
    setFile(null)
    router.refresh()
  }

  return (
    <article className="panel order">
      <div className="row">
        <strong>{order.code}</strong>
        <span className={`badge ${order.status}`}>{t(`status.${order.status}`)}</span>
      </div>
      <div>{order.product_name}</div>
      <div className="price small">{formatLak(order.price)} LAK</div>
      <div className="muted">{new Date(order.created_at).toLocaleString()}</div>
      {order.admin_note && (
        <p className="note">
          {t('orders.note')}: {order.admin_note}
        </p>
      )}
      {canPay && (
        <>
          <button type="button" className="btn secondary" onClick={() => setOpen((v) => !v)}>
            {t('orders.pay')}
          </button>
          {open && (
            <div>
              {/* eslint-disable-next-line @next/next/no-img-element -- fixed QR image */}
              <img className="qr" src={SHOP.paymentQrImage} alt="BCEL Lao QR" width={709} height={1536} />
              <input
                className="field"
                type="file"
                aria-label={t('co.slip')}
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) => setFile(e.target.files?.[0] ?? null)}
              />
              {error && (
                <p className="error" role="alert">
                  {error}
                </p>
              )}
              <button type="button" className="btn" disabled={busy} onClick={submitSlip}>
                {busy ? t('common.loading') : t('co.submitSlip')}
              </button>
            </div>
          )}
        </>
      )}
    </article>
  )
}

export function OrdersList({ orders }: { orders: Order[] }) {
  const { t } = useT()
  return (
    <main>
      <h1 className="h1">{t('orders.title')}</h1>
      {orders.length === 0 && <p className="muted">{t('orders.empty')}</p>}
      <div className="grid">
        {orders.map((o) => (
          <OrderCard key={o.id} order={o} />
        ))}
      </div>
    </main>
  )
}
