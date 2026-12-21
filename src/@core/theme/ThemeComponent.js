import Direction from 'src/layouts/components/Direction'

/** Theme variables come from the stylesheet in _document and ThemeProvider flips data-theme. */
const ThemeComponent = ({ settings, children }) => {
  return <Direction direction={settings?.direction || 'ltr'}>{children}</Direction>
}

export default ThemeComponent
