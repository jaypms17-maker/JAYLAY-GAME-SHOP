'use client'

import { useEffect, useRef, useState } from 'react'
import { SHOP, buildWhatsAppOrderUrl, formatLak, type Product } from '@/lib/shop'

export function CheckoutDialog({
  selection,
  onClose,
}: {
  selection: { product: Product; orderCode: string } | null
  onClose: () => void
}) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [buyer, setBuyer] = useState('')
  const [contact, setContact] = useState('')
  const [error, setError] = useState('')
  const [qrFailed, setQrFailed] = useState(false)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (selection && !dialog.open) {
      setError('')
      dialog.showModal()
    } else if (!selection && dialog.open) {
      dialog.close()
    }
  }, [selection])

  function sendOrder() {
    if (!selection) return
    const trimmedBuyer = buyer.trim()
    const trimmedContact = contact.trim()
    if (!trimmedBuyer || !trimmedContact) {
      setError('ກະລຸນາປ້ອນຊື່ ແລະຂໍ້ມູນຕິດຕໍ່ / Game ID')
      return
    }
    setError('')
    const url = buildWhatsAppOrderUrl({
      code: selection.orderCode,
      productName: selection.product.name,
      price: selection.product.price,
      buyer: trimmedBuyer,
      contact: trimmedContact,
    })
    window.open(url, '_blank', 'noopener,noreferrer')
  }

  return (
    <dialog ref={dialogRef} onClose={onClose} aria-labelledby="checkout-title">
      {selection && (
        <div className="modal">
          <div className="modal-head">
            <div>
              <div className="eyebrow">CHECKOUT · BCEL LAO QR</div>
              <h2 id="checkout-title">
                {selection.product.name} · {selection.orderCode}
              </h2>
            </div>
            <button type="button" className="close" aria-label="ປິດ" onClick={onClose}>
              ×
            </button>
          </div>
          <div className="amount">{formatLak(selection.product.price)} LAK</div>
          <p className="note">ສະແກນ QR ດ້ວຍ BCEL One ແລ້ວປ້ອນຈຳນວນເງິນຕາມທີ່ສະແດງ.</p>
          {qrFailed ? (
            <p className="note">ບໍ່ພົບຮູບ QR: ກະລຸນາຕິດຕໍ່ຮ້ານຜ່ານ WhatsApp.</p>
          ) : (
            // eslint-disable-next-line @next/next/no-img-element -- QR must render at exact pixels without optimizer recompression
            <img
              className="qr"
              src={SHOP.paymentQrImage}
              alt="BCEL Lao QR ສຳລັບຊຳລະເງິນ"
              width={709}
              height={1536}
              decoding="async"
              onError={() => setQrFailed(true)}
            />
          )}
          <label className="muted" htmlFor="buyer">
            ຊື່ / ຊື່ຕິດຕໍ່
          </label>
          <input
            className="field"
            id="buyer"
            autoComplete="name"
            placeholder="ປ້ອນຊື່ຂອງເຈົ້າ"
            value={buyer}
            onChange={(e) => setBuyer(e.target.value)}
          />
          <label className="muted" htmlFor="gameid">
            ຂໍ້ມູນຕິດຕໍ່ ຫຼື Game ID ສຳລັບຈັດສົ່ງ
          </label>
          <input
            className="field"
            id="gameid"
            placeholder="ປ້ອນຂໍ້ມູນ"
            value={contact}
            onChange={(e) => setContact(e.target.value)}
          />
          <p className="note">
            ຫຼັງໂອນເງິນ ກົດປຸ່ມດ້ານລຸ່ມເພື່ອສົ່ງລາຍລະອຽດອໍເດີໄປ WhatsApp. ສົ່ງຮູບສະລິບໃນ WhatsApp ດ້ວຍ.
          </p>
          {error && (
            <p className="error" role="alert">
              {error}
            </p>
          )}
          <button type="button" className="btn" onClick={sendOrder}>
            ສົ່ງອໍເດີຫາ Admin ຜ່ານ WhatsApp
          </button>
          <button type="button" className="btn secondary" onClick={onClose}>
            ປິດ
          </button>
        </div>
      )}
    </dialog>
  )
}
