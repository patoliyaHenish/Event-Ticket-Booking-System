import { useEffect, useMemo, useState } from 'react'

import { darkPalette, lightPalette } from '../theme/palette'
import { SettingsContext } from './settings'

const getStoredValue = (key, fallback) => {
  try {
    return localStorage.getItem(key) ?? fallback
  } catch {
    return fallback
  }
}

export function SettingsProvider({ children }) {
  const [theme, setTheme] = useState(() =>
    getStoredValue('event-theme', 'light'),
  )
  const [showCustomCursor, setShowCustomCursor] = useState(
    () => getStoredValue('event-custom-cursor', 'true') === 'true',
  )

  useEffect(() => {
    localStorage.setItem('event-theme', theme)
    localStorage.setItem(
      'event-custom-cursor',
      String(showCustomCursor),
    )
    document.documentElement.dataset.theme = theme
    document.documentElement.dataset.customCursor =
      showCustomCursor ? 'true' : 'false'
  }, [theme, showCustomCursor])

  const value = useMemo(
    () => ({
      theme,
      setTheme,
      showCustomCursor,
      setShowCustomCursor,
      palette: theme === 'dark' ? darkPalette : lightPalette,
    }),
    [theme, showCustomCursor],
  )

  return (
    <SettingsContext.Provider value={value}>
      {children}
    </SettingsContext.Provider>
  )
}

