export const SHOP = {
  name: 'JAYLAY GAME SHOP',
  whatsappNumber: '8562056423823',
  facebookUrl: 'https://www.facebook.com/share/1AKFCxDppQ/?mibextid=wwXIfr',
  paymentQrImage: '/images/bcel-lao-qr.png',
} as const

export type Product = {
  id: string
  name: string
  category: string
  price: number
  image: string
  imageAlt: string
}

export const PRODUCTS: Product[] = [
  {
    id: 'mobile-legends-id',
    name: 'Mobile Legends ID',
    category: 'GAME ACCOUNT',
    price: 550000,
    image: '/images/mobile-legends.jpg',
    imageAlt: 'Mobile Legends account preview',
  },
  {
    id: 'free-fire-id',
    name: 'Free Fire ID',
    category: 'GAME ACCOUNT',
    price: 750000,
    image: '/images/free-fire.webp',
    imageAlt: 'Free Fire account preview',
  },
]

export function formatLak(amount: number) {
  return amount.toLocaleString('en-US')
}

export function buildTopupWhatsAppUrl(order: {
  code: string
  gameName: string
  packageName: string
  priceLak: number
  playerId: string
  serverId: string | null
  contact: string
}) {
  const account = order.serverId ? `${order.playerId} (${order.serverId})` : order.playerId
  const message = [
    `ອໍເດີເຕີມເກມ ${order.code}`,
    `ເກມ: ${order.gameName}`,
    `ແພັກເກັດ: ${order.packageName}`,
    `Player ID: ${account}`,
    `ຍອດຊຳລະ: ${formatLak(order.priceLak)} LAK`,
    `ເບີຕິດຕໍ່: ${order.contact}`,
    'ຂ້ອຍໄດ້ໂອນເງິນແລ້ວ. ຈະສົ່ງສະລິບໃຫ້ກວດ.',
  ].join('\n')
  return `https://wa.me/${SHOP.whatsappNumber}?text=${encodeURIComponent(message)}`
}

export function createOrderCode() {
  return 'JAY-' + Date.now().toString().slice(-8)
}

export function buildWhatsAppOrderUrl(order: {
  code: string
  productName: string
  price: number
  buyer: string
  contact: string
}) {
  const message = [
    `ອໍເດີ ${order.code}`,
    `ສິນຄ້າ: ${order.productName}`,
    `ລາຄາ: ${formatLak(order.price)} LAK`,
    `ຊື່: ${order.buyer}`,
    `ຂໍ້ມູນ: ${order.contact}`,
    'ຂ້ອຍໄດ້ໂອນເງິນແລ້ວ. ຈະສົ່ງສະລິບໃຫ້ກວດ.',
  ].join('\n')
  return `https://wa.me/${SHOP.whatsappNumber}?text=${encodeURIComponent(message)}`
}
