'use client'

import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { useT } from '@/components/language-provider'
import { localName } from '@/lib/i18n'
import { createClient } from '@/lib/supabase/client'
import { SHOP, fileExt, formatLak, validImage, type CartLine, type Order } from '@/lib/shop'

export function CheckoutDialog({
  items,
  signedIn,
  onClose,
  onOrdersCreated,
}: {
  items: CartLine[] | null
  signedIn: boolean
  onClose: () => void
  onOrdersCreated?: () => void
}) {
  const { t, lang } = useT()
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [gameUid, setGameUid] = useState('')
  const [contact, setContact] = useState('')
  const [orders, setOrders] = useState<Order[]>([])
  const [file, setFile] = useState<File | null>(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [done, setDone] = useState(false)
  const [qrFailed, setQrFailed] = useState(false)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (items && !dialog.open) {
      setError('')
      setOrders([])
      setDone(false)
      setFile(null)
      dialog.showModal()
    } else if (!items && dialog.open) {
      dialog.close()
    }
  }, [items])

  const lines = items ?? []
  const needsUid = lines.some((l) => l.product.category === 'topup')
  const expected = lines.reduce((sum, l) => sum + l.product.price * l.qty, 0)
  const total = orders.length ? orders.reduce((sum, o) => sum + Number(o.price), 0) : expected
  const title =
    lines.length === 1
      ? `${localName(lines[0].product, lang)}${lines[0].qty > 1 ? ` x${lines[0].qty}` : ''}`
      : t('shop.cart')

  async function createOrders() {
    if (!contact.trim()) return setError(t('co.contact'))
    setBusy(true)
    setError('')
    const supabase = createClient()
    const created = [...orders]
    for (const line of lines.slice(created.length)) {
      const { data, error: err } = await supabase.rpc('create_order_qty', {
        p_product_id: line.product.id,
        p_qty: line.qty,
        p_game_uid: line.product.category === 'topup' ? gameUid : '',
        p_contact: contact,
      })
      if (err || !data) {
        setOrders(created)
        setBusy(false)
        return setError(t('common.error'))
      }
      created.push(data as Order)
    }
    setOrders(created)
    setBusy(false)
    onOrdersCreated?.()
  }

  async function submitSlip() {
    if (!orders.length) return
    if (!validImage(file)) return setError(t('co.chooseFile'))
    setBusy(true)
    setError('')
    const supabase = createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user) {
      setBusy(false)
      return setError(t('co.loginFirst'))
    }
    const path = `${user.id}/${orders[0].id}-${Date.now()}.${fileExt(file)}`
    const up = await supabase.storage.from('uploads').upload(path, file, { contentType: file.type })
    if (up.error) {
      setBusy(false)
      return setError(t('common.error'))
    }
    for (const order of orders) {
      const { error: err } = await supabase.rpc('attach_slip', { p_order_id: order.id, p_path: path })
      if (err) {
        setBusy(false)
        return setError(t('common.error'))
      }
    }
    setBusy(false)
    setDone(true)
  }

  return (
    <dialog ref={dialogRef} onClose={onClose} aria-labelledby="checkout-title">
      {items && (
        <div className="modal">
          <div className="modal-head">
            <div>
              <div className="eyebrow">{t('co.title')} · BCEL LAO QR</div>
              <h2 id="checkout-title">{title}</h2>
            </div>
            <button type="button" className="close" aria-label={t('co.close')} onClick={onClose}>
              ×
            </button>
          </div>
          <div className="amount">{formatLak(total)} LAK</div>

          {!signedIn ? (
            <>
              <p className="note">{t('co.loginFirst')}</p>
              <Link className="btn linkblock" href="/auth/login">
                {t('nav.login')}
              </Link>
              <Link className="btn secondary linkblock" href="/auth/sign-up">
                {t('nav.register')}
              </Link>
            </>
          ) : done ? (
            <>
              <p className="note">{t('co.done')}</p>
              <Link className="btn linkblock" href="/orders">
                {t('co.viewOrders')}
              </Link>
            </>
          ) : orders.length < lines.length ? (
            <>
              {needsUid && (
                <>
                  <label className="muted" htmlFor="gameuid">
                    {t('co.uid')}
                  </label>
                  <input
                    className="field"
                    id="gameuid"
                    value={gameUid}
                    maxLength={100}
                    onChange={(e) => setGameUid(e.target.value)}
                  />
                </>
              )}
              <label className="muted" htmlFor="contact">
                {t('co.contact')}
              </label>
              <input
                className="field"
                id="contact"
                value={contact}
                maxLength={200}
                onChange={(e) => setContact(e.target.value)}
              />
              {error && (
                <p className="error" role="alert">
                  {error}
                </p>
              )}
              <button type="button" className="btn" disabled={busy} onClick={createOrders}>
                {busy ? t('common.loading') : t('co.create')}
              </button>
            </>
          ) : (
            <>
              <p className="muted">
                {t('co.order')}: <strong>{orders.map((o) => o.code).join(', ')}</strong>
              </p>
              <p className="note">{t('co.scan')}</p>
              {qrFailed ? (
                <p className="note">{t('co.qrMissing')}</p>
              ) : (
                // eslint-disable-next-line @next/next/no-img-element -- QR must render at exact pixels without optimizer recompression
                <img
                  className="qr"
                  src={SHOP.paymentQrImage}
                  alt="BCEL Lao QR"
                  width={709}
                  height={1536}
                  decoding="async"
                  onError={() => setQrFailed(true)}
                />
              )}
              <label className="muted" htmlFor="slip">
                {t('co.slip')}
              </label>
              <input
                className="field"
                id="slip"
                type="file"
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
              <Link className="btn secondary linkblock" href="/orders">
                {t('co.later')}
              </Link>
            </>
          )}
        </div>
      )}
    </dialog>
  )
}
