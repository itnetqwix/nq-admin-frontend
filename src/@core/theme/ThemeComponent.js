import { useEffect } from 'react'
import Direction from 'src/layouts/components/Direction'
import { tokenCssVars } from 'src/theme/tokens'

function contentMode(mode) {
  return mode === 'dark' ? 'dark' : 'light'
}

const ThemeComponent = ({ settings, children }) => {
  const mode = contentMode(settings?.mode)

  useEffect(() => {
    const root = document.documentElement
    root.dataset.theme = mode
    root.classList.toggle('dark', mode === 'dark')
    root.style.colorScheme = mode
    const vars = tokenCssVars(mode)
    Object.entries(vars).forEach(([key, value]) => {
      root.style.setProperty(key, value)
    })
  }, [mode])

  return <Direction direction={settings?.direction || 'ltr'}>{children}</Direction>
}

export default ThemeComponent
