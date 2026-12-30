import type { Metadata, Viewport } from 'next'
import { Noto_Sans_Lao } from 'next/font/google'
import './globals.css'

const notoSansLao = Noto_Sans_Lao({
  subsets: ['lao'],
  weight: ['400', '700', '900'],
  variable: '--font-lao',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'JAYLAY GAME SHOP',
  description: 'ບັນຊີເກມຄຸນນະພາບ ໃນລາຄາຄຸ້ມຄ່າ - Mobile Legends, Free Fire. ຊຳລະຜ່ານ BCEL Lao QR.',
}

export const viewport: Viewport = {
  themeColor: '#070d1b',
  width: 'device-width',
  initialScale: 1,
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="lo" className={notoSansLao.variable}>
      <body>{children}</body>
    </html>
  )
}
