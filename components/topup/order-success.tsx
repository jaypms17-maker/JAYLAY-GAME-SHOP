'use client'

import { useEffect, useRef, useState } from 'react'
import type { TopupOrder } from '@/app/topup/actions'
import { GAMES } from '@/lib/games'
import { SHOP, buildTopupWhatsAppUrl, formatLak } from '@/lib/shop'

export function OrderSuccess({ order, onNewOrder }: { order: TopupOrder; onNewOrder: () => void }) {
  const headingRef = useRef<HTMLHeadingElement>(null)
  const [qrFailed, setQrFailed] = useState(false)
  const game = GAMES[order.game]

  useEffect(() => {
    headingRef.current?.focus()
  }, [])

  const whatsappUrl = buildTopupWhatsAppUrl({
    code: order.orderCode,
    gameName: game.name,
    packageName: order.packageName,
    priceLak: order.priceLak,
    playerId: order.playerId,
    serverId: order.serverId,
    contact: order.contact,
  })

  return (
    <section className="success" aria-labelledby="success-title">
      <p className="alert alert-success" role="status">
        ສ້າງອໍເດີສຳເລັດ! ກະລຸນາຊຳລະເງິນ ແລ້ວແຈ້ງ Admin.
      </p>
      <div className="eyebrow">ORDER CODE</div>
      <h2 id="success-title" className="order-code" tabIndex={-1} ref={headingRef}>
        {order.orderCode}
      </h2>

      <dl className="order-details">
        <div>
          <dt>ເກມ</dt>
          <dd>{game.name}</dd>
        </div>
        <div>
          <dt>ແພັກເກັດ</dt>
          <dd>{order.packageName}</dd>
        </div>
        <div>
          <dt>{order.serverId ? 'Player ID (Server)' : 'Player ID'}</dt>
          <dd>{order.serverId ? `${order.playerId} (${order.serverId})` : order.playerId}</dd>
        </div>
        <div>
          <dt>ຍອດຊຳລະ</dt>
          <dd className="amount">{formatLak(order.priceLak)} LAK</dd>
        </div>
      </dl>

      <p className="note">ສະແກນ QR ດ້ວຍ BCEL One ແລະປ້ອນຍອດໃຫ້ກົງກັບລາຄາ. ໃສ່ລະຫັດອໍເດີໃນໝາຍເຫດການໂອນ.</p>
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

      <a className="btn btn-link" href={whatsappUrl} target="_blank" rel="noopener noreferrer">
        ແຈ້ງໂອນເງິນຫາ Admin ຜ່ານ WhatsApp
      </a>
      <button type="button" className="btn secondary" onClick={onNewOrder}>
        ເຕີມເກມອີກ
      </button>
      <p className="note">Admin ຈະກວດສະລິບ ແລະເຕີມເຂົ້າບັນຊີເກມຂອງທ່ານ. ຢ່າສົ່ງ PIN ຫຼື OTP ໃຫ້ໃຜ.</p>
    </section>
  )
}
