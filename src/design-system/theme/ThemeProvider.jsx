import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { THEME_STORAGE_KEY, normalizePreference, readStoredPreference, resolveTheme } from './themeMode'

const DARK_QUERY = '(prefers-color-scheme: dark)'

const ThemeModeContext = createContext(null)

function applyToDocument(resolved) {
  const root = document.documentElement
  root.dataset.theme = resolved
  root.classList.toggle('dark', resolved === 'dark')
  root.style.colorScheme = resolved
}

/**
 * Owns the Light / Dark / System preference. The CSS variables themselves come from the stylesheet
 * injected by _document, so this only flips `data-theme` and keeps React consumers in sync.
 */
export function ThemeProvider({ children }) {
  // Start from the DOM the boot script already set so hydration does not flash.
  const [preference, setPreferenceState] = useState('system')
  const [systemDark, setSystemDark] = useState(false)

  useEffect(() => {
    setPreferenceState(readStoredPreference(window.localStorage))
    const mq = window.matchMedia(DARK_QUERY)
    setSystemDark(mq.matches)
    const onChange = e => setSystemDark(e.matches)
    mq.addEventListener('change', onChange)
    const onStorage = e => {
      if (e.key === THEME_STORAGE_KEY) setPreferenceState(normalizePreference(e.newValue) || 'system')
    }
    window.addEventListener('storage', onStorage)
    return () => {
      mq.removeEventListener('change', onChange)
      window.removeEventListener('storage', onStorage)
    }
  }, [])

  const resolved = resolveTheme(preference, systemDark)

  useEffect(() => {
    applyToDocument(resolved)
  }, [resolved])

  const setPreference = useCallback(next => {
    const value = normalizePreference(next) || 'system'
    setPreferenceState(value)
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, value)
    } catch {
      // Private mode / storage disabled: the in-memory choice still applies for this session.
    }
  }, [])

  const value = useMemo(() => ({ preference, resolved, setPreference }), [preference, resolved, setPreference])
  return <ThemeModeContext.Provider value={value}>{children}</ThemeModeContext.Provider>
}

/** { preference: 'light'|'dark'|'system', resolved: 'light'|'dark', setPreference } */
export function useThemeMode() {
  const ctx = useContext(ThemeModeContext)
  if (ctx) return ctx
  // Outside the provider (error boundary, tests): read the DOM, setPreference is a no-op.
  const resolved =
    typeof document !== 'undefined' && document.documentElement.dataset.theme === 'light' ? 'light' : 'dark'
  return { preference: resolved, resolved, setPreference: () => {} }
}
