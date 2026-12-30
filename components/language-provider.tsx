'use client'

import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import { DICT, type DictKey, type Lang } from '@/lib/i18n'

type Ctx = { lang: Lang; setLang: (l: Lang) => void; t: (key: DictKey) => string }
const LanguageContext = createContext<Ctx | null>(null)

export function LanguageProvider({ initialLang, children }: { initialLang: Lang; children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>(initialLang)

  const setLang = useCallback((l: Lang) => {
    document.cookie = `lang=${l}; path=/; max-age=31536000; samesite=lax`
    document.documentElement.lang = l
    setLangState(l)
  }, [])

  const value = useMemo<Ctx>(
    () => ({ lang, setLang, t: (key) => DICT[lang][key] ?? key }),
    [lang, setLang],
  )
  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
}

export function useT() {
  const ctx = useContext(LanguageContext)
  if (!ctx) throw new Error('useT must be used inside LanguageProvider')
  return ctx
}
