import Link from 'next/link'
import { formatLak } from '@/lib/shop'
import { GAMES, isGameKey } from '@/lib/games'

export type CustomerOrder = {
  order_code: string
  package_name: string
  game: string
  price_lak: number | string
  status: string
  created_at: string
}

const STATUS_LABELS: Record<string, string> = {
  pending: 'ລໍຖ້າຊຳລະ',
  paid: 'ຊຳລະແລ້ວ',
  processing: 'ກຳລັງດຳເນີນການ',
  completed: 'ສຳເລັດ',
  cancelled: 'ຍົກເລີກ',
}

export function OrderHistory({ orders, unavailable }: { orders: CustomerOrder[]; unavailable: boolean }) {
  return (
    <section className="panel" aria-labelledby="orders-heading">
      <div className="orders-head">
        <h2 id="orders-heading">ປະຫວັດອໍເດີ້ເຕີມເກມ</h2>
        <Link href="/#topup" className="auth-link">
          ເຕີມເກມໃໝ່ →
        </Link>
      </div>

      {unavailable ? (
        <p className="muted">ບໍ່ສາມາດໂຫຼດປະຫວັດອໍເດີ້ໄດ້ໃນຕອນນີ້ ກະລຸນາລອງໃໝ່ພາຍຫຼັງ.</p>
      ) : orders.length === 0 ? (
        <p className="muted">
          ຍັງບໍ່ມີອໍເດີ້. ອໍເດີ້ທີ່ສັ່ງຕອນເຂົ້າສູ່ລະບົບຈະສະແດງຢູ່ບ່ອນນີ້ໂດຍອັດຕະໂນມັດ.
        </p>
      ) : (
        <ul className="order-list">
          {orders.map((order) => (
            <li key={order.order_code} className="order-row">
              <div className="order-main">
                <span className="order-code">{order.order_code}</span>
                <span className="order-pkg">
                  {isGameKey(order.game) ? `${GAMES[order.game].name} · ` : ''}
                  {order.package_name}
                </span>
                <time className="muted" dateTime={order.created_at}>
                  {new Date(order.created_at).toLocaleString('lo-LA', { dateStyle: 'medium', timeStyle: 'short' })}
                </time>
              </div>
              <div className="order-side">
                <span className="order-price">{formatLak(Number(order.price_lak))}</span>
                <span className={`status-pill status-${order.status}`}>{STATUS_LABELS[order.status] ?? order.status}</span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
