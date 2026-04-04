import { useState, useEffect } from 'react'

const STORAGE_KEY = 'jobtrackr_theme'

function applyTheme(mode) {
  const dark =
    mode === 'dark' ||
    (mode === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches)
  document.documentElement.classList.toggle('dark', dark)
  return dark ? 'dark' : 'light'
}

export function useTheme() {
  const [theme, setThemeState] = useState(
    () => localStorage.getItem(STORAGE_KEY) || 'system'
  )
  const [resolvedTheme, setResolvedTheme] = useState(() => applyTheme(localStorage.getItem(STORAGE_KEY) || 'system'))

  useEffect(() => {
    const resolved = applyTheme(theme)
    setResolvedTheme(resolved)

    if (theme === 'system') {
      const mq = window.matchMedia('(prefers-color-scheme: dark)')
      const handler = (e) => {
        document.documentElement.classList.toggle('dark', e.matches)
        setResolvedTheme(e.matches ? 'dark' : 'light')
      }
      mq.addEventListener('change', handler)
      return () => mq.removeEventListener('change', handler)
    }
  }, [theme])

  const setTheme = (mode) => {
    localStorage.setItem(STORAGE_KEY, mode)
    setThemeState(mode)
  }

  return { theme, setTheme, resolvedTheme }
}
