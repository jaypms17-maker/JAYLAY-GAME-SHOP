export const SHOP = {
  name: 'JAYLAY GAME SHOP',
  whatsappNumber: '8562056423823',
  facebookUrl: 'https://www.facebook.com/share/1AKFCxDppQ/?mibextid=wwXIfr',
  paymentQrImage: '/images/bcel-lao-qr.png',
} as const

export type Product = {
  id: string
  category: 'topup' | 'account'
  game: string
  name_lo: string
  name_th: string
  name_en: string
  description_lo: string | null
  description_th: string | null
  description_en: string | null
  price: number
  image_url: string | null
  active: boolean
}

export type CartLine = { product: Product; qty: number }

export type OrderStatus =
  | 'pending_payment'
  | 'payment_submitted'
  | 'paid'
  | 'delivered'
  | 'rejected'
  | 'cancelled'

export type Order = {
  id: string
  code: string
  user_id: string
  product_name: string
  price: number
  game_uid: string | null
  contact: string
  status: OrderStatus
  slip_path: string | null
  admin_note: string | null
  created_at: string
}

export type Profile = {
  id: string
  email: string | null
  full_name: string | null
  phone: string | null
  role: 'customer' | 'admin'
  created_at: string
}

export type SellRequest = {
  id: string
  user_id: string
  game: string
  title: string
  description: string | null
  asking_price: number
  contact: string
  image_path: string | null
  status: 'pending' | 'approved' | 'rejected'
  admin_note: string | null
  created_at: string
}

export function formatLak(amount: number) {
  return Number(amount).toLocaleString('en-US')
}

export const SLIP_MAX_BYTES = 5 * 1024 * 1024
export const SLIP_TYPES = ['image/jpeg', 'image/png', 'image/webp']

export function validImage(file: File | null | undefined): file is File {
  return !!file && SLIP_TYPES.includes(file.type) && file.size <= SLIP_MAX_BYTES
}

export function fileExt(file: File) {
  return file.type === 'image/png' ? 'png' : file.type === 'image/webp' ? 'webp' : 'jpg'
}
