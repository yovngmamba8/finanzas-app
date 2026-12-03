import { useCallback, useEffect, useState } from 'react'

const STORAGE_KEY = 'finanzas-theme'

function getSystemPrefersDark() {
  if (typeof window === 'undefined' || !window.matchMedia) return true
  return window.matchMedia('(prefers-color-scheme: dark)').matches
}

function getSavedTheme() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved === 'dark' || saved === 'light') return saved
  } catch {
    // Ignorar errores de almacenamiento en modo privado
  }
  return null
}

function applyThemeToDOM(theme) {
  const isDark = theme === 'dark'
  document.documentElement.classList.toggle('dark', isDark)
  const metaTheme = document.querySelector('meta[name="theme-color"]')
  if (metaTheme) {
    metaTheme.setAttribute('content', isDark ? '#090d0b' : '#f4f7f5')
  }
}

export function useTheme() {
  const [manualTheme, setManualTheme] = useState(() => getSavedTheme())
  const [systemTheme, setSystemTheme] = useState(() =>
    getSystemPrefersDark() ? 'dark' : 'light'
  )

  const theme = manualTheme ?? systemTheme
  const isDark = theme === 'dark'

  useEffect(() => {
    applyThemeToDOM(theme)
  }, [theme])

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')

    const handleChange = (event) => {
      setSystemTheme(event.matches ? 'dark' : 'light')
    }

    mediaQuery.addEventListener('change', handleChange)
    return () => mediaQuery.removeEventListener('change', handleChange)
  }, [])

  const toggleTheme = useCallback(() => {
    const next = theme === 'dark' ? 'light' : 'dark'
    setManualTheme(next)
    try {
      localStorage.setItem(STORAGE_KEY, next)
    } catch {
      // Ignorar errores de almacenamiento
    }
  }, [theme])

  const resetToSystem = useCallback(() => {
    setManualTheme(null)
    try {
      localStorage.removeItem(STORAGE_KEY)
    } catch {
      // Ignorar errores de almacenamiento
    }
  }, [])

  return {
    theme,
    isDark,
    isManual: manualTheme !== null,
    toggleTheme,
    resetToSystem,
  }
}
