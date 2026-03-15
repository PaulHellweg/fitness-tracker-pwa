import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { db } from '@/lib/db'
import de from '@/locales/de.json'
import en from '@/locales/en.json'

type Locale = typeof de
type Language = 'de' | 'en'

const locales: Record<Language, Locale> = { de, en }

function getNestedValue(obj: Record<string, unknown>, key: string): string {
  const parts = key.split('.')
  let current: unknown = obj
  for (const part of parts) {
    if (typeof current !== 'object' || current === null) return key
    current = (current as Record<string, unknown>)[part]
  }
  return typeof current === 'string' ? current : key
}

interface I18nContextValue {
  t: (key: string) => string
  language: Language
  setLanguage: (lang: Language) => Promise<void>
}

const I18nContext = createContext<I18nContextValue | null>(null)

export function I18nProvider({ children }: { children: ReactNode }) {
  const [language, setLang] = useState<Language>('de')

  useEffect(() => {
    db.settings.get('settings').then((s) => {
      if (s?.language) setLang(s.language as Language)
    }).catch(() => {/* ignore */})
  }, [])

  const t = (key: string): string => {
    const locale = locales[language] as unknown as Record<string, unknown>
    return getNestedValue(locale, key)
  }

  const setLanguage = async (lang: Language) => {
    setLang(lang)
    await db.settings.update('settings', { language: lang })
  }

  return (
    <I18nContext.Provider value={{ t, language, setLanguage }}>
      {children}
    </I18nContext.Provider>
  )
}

export function useI18n(): I18nContextValue {
  const ctx = useContext(I18nContext)
  if (!ctx) throw new Error('useI18n must be used inside I18nProvider')
  return ctx
}
