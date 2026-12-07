import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'

// The paints a visitor can pick. The chosen one becomes the site's accent
// colour and the colour of the brush in the hero.
export const PALETTE = [
  { key: 'sun', hex: '#ffc61a', en: 'Turmeric yellow', kn: 'ಅರಿಶಿನ ಹಳದಿ' },
  { key: 'flame', hex: '#ff4a2e', en: 'Kumkum red', kn: 'ಕುಂಕುಮ ಕೆಂಪು' },
  { key: 'azure', hex: '#2f7bff', en: 'Sea blue', kn: 'ಕಡಲ ನೀಲಿ' },
  { key: 'leaf', hex: '#1fbf75', en: 'Paddy green', kn: 'ಪೈರು ಹಸಿರು' },
  { key: 'berry', hex: '#ff3d8b', en: 'Lotus pink', kn: 'ತಾವರೆ ಗುಲಾಬಿ' },
]

const AccentContext = createContext(null)
const STORAGE_KEY = 'kalaparba-accent'
const isPaint = (key) => PALETTE.some((p) => p.key === key)

const initialAccent = () => {
  const fromUrl = new URLSearchParams(window.location.search).get('accent')
  if (isPaint(fromUrl)) return fromUrl
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (isPaint(saved)) return saved
  } catch {
    // Storage can be unavailable (private mode); use the default paint.
  }
  return 'sun'
}

export function AccentProvider({ children }) {
  const [accent, setAccentState] = useState(initialAccent)
  const hex = PALETTE.find((p) => p.key === accent).hex

  useEffect(() => {
    document.documentElement.style.setProperty('--accent', hex)
  }, [hex])

  const setAccent = useCallback((next) => {
    setAccentState(next)
    try {
      localStorage.setItem(STORAGE_KEY, next)
    } catch {
      // Not being able to remember the choice is fine.
    }
  }, [])

  const value = useMemo(() => ({ accent, hex, setAccent }), [accent, hex, setAccent])
  return <AccentContext.Provider value={value}>{children}</AccentContext.Provider>
}

export const useAccent = () => useContext(AccentContext)
