'use client'

import { useT } from '@/components/language-provider'

export function SiteFooter() {
  const { t } = useT()
  return <footer>{t('footer')}</footer>
}
