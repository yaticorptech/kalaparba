import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'

const LangContext = createContext(null)
const STORAGE_KEY = 'kalaparba-lang'

// A link can force a language with ?lang=kn or ?lang=en (handy for sharing).
const initialLang = () => {
  const fromUrl = new URLSearchParams(window.location.search).get('lang')
  if (fromUrl === 'en' || fromUrl === 'kn') return fromUrl
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved === 'en' || saved === 'kn') return saved
  } catch {
    // Storage can be unavailable (private mode); fall through to the default.
  }
  return 'en'
}

export function LangProvider({ children }) {
  const [lang, setLangState] = useState(initialLang)

  useEffect(() => {
    document.documentElement.lang = lang
  }, [lang])

  const setLang = useCallback((next) => {
    setLangState(next)
    try {
      localStorage.setItem(STORAGE_KEY, next)
    } catch {
      // Not being able to remember the choice is fine.
    }
  }, [])

  // t({ en, kn }) returns the entry for the current language.
  const value = useMemo(() => ({ lang, setLang, t: (entry) => entry?.[lang] ?? entry?.en }), [lang, setLang])

  return <LangContext.Provider value={value}>{children}</LangContext.Provider>
}

export const useLang = () => useContext(LangContext)
