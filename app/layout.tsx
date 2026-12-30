import type { Metadata, Viewport } from 'next'
import { cookies } from 'next/headers'
import { Noto_Sans_Lao, Noto_Sans_Thai } from 'next/font/google'
import './globals.css'
import { LanguageProvider } from '@/components/language-provider'
import { SiteHeader } from '@/components/site-header'
import { parseLang } from '@/lib/i18n'

const notoSansLao = Noto_Sans_Lao({
  subsets: ['lao'],
  weight: ['400', '700', '900'],
  variable: '--font-lao',
  display: 'swap',
})
const notoSansThai = Noto_Sans_Thai({
  subsets: ['thai'],
  weight: ['400', '700', '900'],
  variable: '--font-thai',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'JAYLAY GAME SHOP',
  description: 'Game top-up and game accounts - Mobile Legends, Free Fire. Pay with BCEL Lao QR.',
}

export const viewport: Viewport = {
  themeColor: '#070d1b',
  width: 'device-width',
  initialScale: 1,
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const lang = parseLang((await cookies()).get('lang')?.value)
  return (
    <html lang={lang} className={`${notoSansLao.variable} ${notoSansThai.variable}`}>
      <body>
        <LanguageProvider initialLang={lang}>
          <SiteHeader />
          {children}
        </LanguageProvider>
      </body>
    </html>
  )
}
