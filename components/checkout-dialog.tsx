'use client'

import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { useT } from '@/components/language-provider'
import { localName } from '@/lib/i18n'
import { createClient } from '@/lib/supabase/client'
import { SHOP, fileExt, formatLak, validImage, type Order, type Product } from '@/lib/shop'

export function CheckoutDialog({
  product,
  signedIn,
  onClose,
}: {
  product: Product | null
  signedIn: boolean
  onClose: () => void
}) {
  const { t, lang } = useT()
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [gameUid, setGameUid] = useState('')
  const [contact, setContact] = useState('')
  const [order, setOrder] = useState<Order | null>(null)
  const [file, setFile] = useState<File | null>(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [done, setDone] = useState(false)
  const [qrFailed, setQrFailed] = useState(false)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (product && !dialog.open) {
      setError('')
      setOrder(null)
      setDone(false)
      setFile(null)
      dialog.showModal()
    } else if (!product && dialog.open) {
      dialog.close()
    }
  }, [product])

  async function createOrder() {
    if (!product) return
    if (!contact.trim()) return setError(t('co.contact'))
    setBusy(true)
    setError('')
    const { data, error: err } = await createClient().rpc('create_order', {
      p_product_id: product.id,
      p_game_uid: product.category === 'topup' ? gameUid : '',
      p_contact: contact,
    })
    setBusy(false)
    if (err || !data) return setError(t('common.error'))
    setOrder(data as Order)
  }

  async function submitSlip() {
    if (!order) return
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
    const path = `${user.id}/${order.id}-${Date.now()}.${fileExt(file)}`
    const up = await supabase.storage.from('uploads').upload(path, file, { contentType: file.type })
    if (up.error) {
      setBusy(false)
      return setError(t('common.error'))
    }
    const { error: err } = await supabase.rpc('attach_slip', { p_order_id: order.id, p_path: path })
    setBusy(false)
    if (err) return setError(t('common.error'))
    setDone(true)
  }

  const name = product ? localName(product, lang) : ''

  return (
    <dialog ref={dialogRef} onClose={onClose} aria-labelledby="checkout-title">
      {product && (
        <div className="modal">
          <div className="modal-head">
            <div>
              <div className="eyebrow">{t('co.title')} · BCEL LAO QR</div>
              <h2 id="checkout-title">{name}</h2>
            </div>
            <button type="button" className="close" aria-label={t('co.close')} onClick={onClose}>
              ×
            </button>
          </div>
          <div className="amount">{formatLak(product.price)} LAK</div>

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
          ) : !order ? (
            <>
              {product.category === 'topup' && (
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
              <button type="button" className="btn" disabled={busy} onClick={createOrder}>
                {busy ? t('common.loading') : t('co.create')}
              </button>
            </>
          ) : (
            <>
              <p className="muted">
                {t('co.order')}: <strong>{order.code}</strong>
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
