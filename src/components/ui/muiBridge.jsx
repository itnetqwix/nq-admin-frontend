import { Children, Fragment, cloneElement, createContext, forwardRef, isValidElement, useContext, useEffect, useState } from 'react'
import NextLink from 'next/link'
import { DataGrid } from 'src/components/ui/data-grid'
import { useThemeMode } from 'src/design-system/theme/ThemeProvider'

const SPACE = new Set([
  'p', 'px', 'py', 'pt', 'pr', 'pb', 'pl', 'm', 'mx', 'my', 'mt', 'mr', 'mb', 'ml', 'gap',
  'rowGap', 'columnGap', 'top', 'right', 'bottom', 'left'
])

const COLOR = {
  'text.primary': 'var(--nq-ink)',
  'text.secondary': 'var(--nq-mute)',
  'text.disabled': 'var(--nq-mute)',
  'primary.main': 'var(--nq-accent)',
  'secondary.main': 'var(--nq-indigo, #6B8CFF)',
  'error.main': 'var(--nq-error)',
  'success.main': 'var(--nq-live)',
  'warning.main': 'var(--nq-warning)',
  'background.paper': 'var(--nq-canvas)',
  'background.default': 'var(--nq-page-tint)',
  divider: 'var(--nq-hairline)',
  inherit: 'inherit'
}

function useWidth() {
  const [w, setW] = useState(1200)
  useEffect(() => {
    const on = () => setW(window.innerWidth)
    on()
    window.addEventListener('resize', on)
    return () => window.removeEventListener('resize', on)
  }, [])
  return w
}

function pick(value, width) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return value
  const keys = ['xs', 'sm', 'md', 'lg', 'xl']
  if (!keys.some(k => Object.prototype.hasOwnProperty.call(value, k))) return value
  const order = width >= 1536 ? 'xl' : width >= 1200 ? 'lg' : width >= 900 ? 'md' : width >= 600 ? 'sm' : 'xs'
  let chosen = value.xs
  for (const k of keys) {
    if (k in value) chosen = value[k]
    if (k === order) break
  }
  return chosen
}

function space(n) {
  return typeof n === 'number' ? `${n * 8}px` : n
}

function paint(v) {
  if (typeof v !== 'string') return v
  return COLOR[v] || v
}

const BP = { xs: 0, sm: 600, md: 900, lg: 1200, xl: 1536 }
const SANS = '"Inter", "Source Sans 3", system-ui, -apple-system, sans-serif'

function tone(main, contrast = '#fff') {
  return { main, light: main, dark: main, contrastText: contrast }
}

/** Missing palette keys return another tone instead of throwing. Chart styles read grey[50], customColors, and contrastText. */
function safePalette(obj) {
  return new Proxy(obj, {
    get(target, prop) {
      if (typeof prop === 'symbol') return target[prop]
      if (prop in target) {
        const value = target[prop]
        return value && typeof value === 'object' ? safePalette(value) : value
      }
      return safePalette(tone('var(--nq-mute)'))
    }
  })
}

function spacing(...args) {
  return args.map(n => (typeof n === 'number' ? `${n * 8}px` : n)).join(' ')
}

function buildTheme(mode) {
  const dark = mode !== 'light'
  return {
    direction: 'ltr',
    palette: safePalette({
      mode: dark ? 'dark' : 'light',
      primary: tone(dark ? '#6B8CFF' : '#2B5FFF'),
      secondary: tone('#6B8CFF'),
      error: tone(dark ? '#F2555F' : '#E11D2E'),
      success: tone(dark ? '#10C97A' : '#00B86B', '#04140C'),
      warning: tone(dark ? '#E8814A' : '#C45C26', '#1A0E06'),
      info: tone('#6B8CFF'),
      grey: {
        50: '#F8FAFC', 100: '#F1F5F9', 200: '#E2E8F0', 300: '#CBD5E1', 400: '#94A3B8',
        500: '#64748B', 600: '#475569', 700: '#334155', 800: '#1E293B', 900: '#0F172A',
        A100: '#F1F5F9', A200: '#E2E8F0', A400: '#94A3B8', A700: '#334155'
      },
      text: { primary: 'var(--nq-ink)', secondary: 'var(--nq-mute)', disabled: 'var(--nq-mute)' },
      background: { paper: 'var(--nq-canvas)', default: 'var(--nq-page-tint)' },
      divider: 'var(--nq-hairline)',
      action: { hover: 'var(--nq-hover)', selected: 'var(--nq-selected)', disabled: 'var(--nq-mute)' },
      common: { white: '#fff', black: '#000' },
      customColors: { bodyBg: 'var(--nq-page-tint)', main: 'var(--nq-ink)', trackBg: 'var(--nq-hover)', tableHeaderBg: 'var(--nq-hover)' }
    }),
    typography: {
      fontFamily: SANS,
      fontWeightLight: 400,
      fontWeightRegular: 450,
      fontWeightMedium: 550,
      fontWeightBold: 650,
      h4: { fontSize: '1.375rem', fontFamily: SANS },
      h5: { fontSize: '1.125rem', fontFamily: SANS },
      h6: { fontSize: '1rem', fontFamily: SANS },
      body1: { fontSize: '0.9375rem', fontFamily: SANS },
      body2: { fontSize: '0.8125rem', fontFamily: SANS },
      subtitle1: { fontSize: '0.9375rem', fontFamily: SANS },
      subtitle2: { fontSize: '0.8125rem', fontFamily: SANS },
      caption: { fontSize: '0.75rem', fontFamily: SANS }
    },
    breakpoints: {
      values: BP,
      down: key => `(max-width: ${(BP[key] || 1200) - 0.05}px)`,
      up: key => `(min-width: ${BP[key] || 0}px)`,
      between: (a, b) => `(min-width: ${BP[a] || 0}px) and (max-width: ${(BP[b] || 1536) - 0.05}px)`,
      only: key => `(min-width: ${BP[key] || 0}px)`
    },
    mixins: { toolbar: { minHeight: 64 } },
    spacing,
    shape: { borderRadius: 8 },
    shadows: Array(25).fill('none'),
    transitions: { create: () => 'all .15s ease', duration: { short: 150, standard: 200 }, easing: { easeInOut: 'ease' } },
    zIndex: { modal: 1300, drawer: 1200, tooltip: 1500, appBar: 1100 }
  }
}

export function useTheme() {
  // Subscribes to ThemeProvider so components re-render on a mode change.
  const { resolved } = useThemeMode()
  return buildTheme(resolved)
}

export function useMediaQuery(query) {
  const theme = useTheme()
  const q = typeof query === 'function' ? query(theme) : query
  const [match, setMatch] = useState(false)
  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function' || !q) return undefined
    const mq = window.matchMedia(q)
    const on = () => setMatch(mq.matches)
    on()
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [q])
  return match
}

export function alpha(color, a = 1) {
  if (typeof color === 'string' && /^#([0-9a-f]{6})$/i.test(color)) {
    const n = parseInt(color.slice(1), 16)
    return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`
  }
  if (typeof color === 'string' && color.startsWith('var(')) {
    // CSS variables cannot be parsed into channels; let the browser mix the alpha in.
    return `color-mix(in srgb, ${color} ${Math.round(Math.max(0, Math.min(1, a)) * 100)}%, transparent)`
  }
  const rgb = typeof color === 'string' && /^rgba?\(\s*(\d+)[\s,]+(\d+)[\s,]+(\d+)/.exec(color)
  if (rgb) return `rgba(${rgb[1]}, ${rgb[2]}, ${rgb[3]}, ${a})`
  return color
}
const mixWith = (target, amount) => c =>
  typeof c === 'string' && c ? `color-mix(in srgb, ${c} ${Math.round((1 - amount) * 100)}%, ${target})` : c
export const darken = (c, amount = 0.2) => mixWith('black', amount)(c)
export const lighten = (c, amount = 0.2) => mixWith('white', amount)(c)
export const emphasize = (c, amount = 0.15) => mixWith('black', amount)(c)

export function createTheme(options = {}) {
  const theme = buildTheme(options.palette?.mode === 'light' ? 'light' : 'dark')
  return { ...theme, ...options, palette: { ...theme.palette, ...(options.palette || {}) } }
}
export const responsiveFontSizes = t => t
export function ThemeProvider({ children }) {
  return children
}
export function CssBaseline() {
  return null
}
export function GlobalStyles() {
  return null
}
export function deepmerge(a = {}, b = {}) {
  return { ...a, ...b }
}

function toStyle(sx, theme, width) {
  if (!sx) return {}
  if (Array.isArray(sx)) return Object.assign({}, ...sx.map(s => toStyle(s, theme, width)))
  if (typeof sx === 'function') return toStyle(sx(theme), theme, width)
  const out = {}
  Object.entries(sx).forEach(([key, raw]) => {
    if (key.startsWith('&') || key.startsWith('@') || key.includes('Mui') || key.includes('.')) return
    let val = typeof raw === 'function' ? raw(theme) : raw
    val = pick(val, width)
    if (val && typeof val === 'object') return
    if (SPACE.has(key)) val = space(val)
    if (key === 'fontSize' && typeof val === 'number') val = `${val}px`
    if (key === 'borderRadius' && typeof val === 'number') val = `${val}px`
    if (key === 'color' || key === 'bgcolor' || key === 'backgroundColor' || key === 'borderColor') val = paint(val)
    const map = {
      p: ['padding'],
      px: ['paddingLeft', 'paddingRight'],
      py: ['paddingTop', 'paddingBottom'],
      pt: ['paddingTop'],
      pr: ['paddingRight'],
      pb: ['paddingBottom'],
      pl: ['paddingLeft'],
      m: ['margin'],
      mx: ['marginLeft', 'marginRight'],
      my: ['marginTop', 'marginBottom'],
      mt: ['marginTop'],
      mr: ['marginRight'],
      mb: ['marginBottom'],
      ml: ['marginLeft'],
      gap: ['gap'],
      bgcolor: ['backgroundColor'],
      borderRadius: ['borderRadius']
    }
    const cssKeys = map[key] || [key]
    cssKeys.forEach(k => {
      out[k] = val
    })
  })
  return out
}

// ---- Nested selectors ------------------------------------------------------------------------
// MUI `sx` / styled() allow `'&:hover'`, `'& .child'` and `'@media …'` keys. Inline styles cannot express
// those, so they are compiled to real CSS under a generated class and injected once into <head>.
const UNITLESS = new Set(['opacity', 'zIndex', 'fontWeight', 'lineHeight', 'flex', 'flexGrow', 'flexShrink', 'order', 'zoom'])
const STATE_SELECTOR = /:(hover|focus|focus-visible|focus-within|active|disabled)|\[aria-/
const injectedSx = new Set()

const kebab = k => k.replace(/[A-Z]/g, c => `-${c.toLowerCase()}`)

function hashString(str) {
  let h = 5381
  for (let i = 0; i < str.length; i += 1) h = ((h << 5) + h + str.charCodeAt(i)) | 0
  return (h >>> 0).toString(36)
}

function isSelectorKey(key) {
  return key.startsWith('&') || key.startsWith('@') || /[.\s:>[]/.test(key)
}

function declarations(obj, theme, width, important) {
  const style = toStyle(obj, theme, width)
  return Object.entries(style)
    .map(([k, v]) => {
      if (v == null || v === '') return ''
      const val = typeof v === 'number' && v !== 0 && !UNITLESS.has(k) ? `${v}px` : v
      return `${kebab(k)}:${val}${important && !/!important/.test(String(val)) ? ' !important' : ''};`
    })
    .join('')
}

function collectNested(sx, theme, width, selector, out) {
  if (!sx) return
  if (Array.isArray(sx)) return sx.forEach(item => collectNested(item, theme, width, selector, out))
  if (typeof sx === 'function') return collectNested(sx(theme), theme, width, selector, out)
  if (typeof sx !== 'object') return
  Object.entries(sx).forEach(([key, raw]) => {
    const val = typeof raw === 'function' ? raw(theme) : raw
    if (!val || typeof val !== 'object' || Array.isArray(val) || !isSelectorKey(key)) return
    if (key.includes('Mui')) return // MUI-internal class names do not exist in this DOM
    if (key.startsWith('@')) {
      const inner = []
      collectNested(val, theme, width, selector, inner)
      const own = declarations(val, theme, width, false)
      const body = (own ? `${selector}{${own}}` : '') + inner.join('')
      if (body) out.push(`${key}{${body}}`)
      return
    }
    const full = key.includes('&') ? key.replace(/&/g, selector) : `${selector} ${key}`
    const decl = declarations(val, theme, width, STATE_SELECTOR.test(key)) // state rules must beat inline styles
    if (decl) out.push(`${full}{${decl}}`)
    collectNested(val, theme, width, full, out)
  })
}

/** Inline style for plain keys + a generated className for nested selectors. */
function useSxProps(sx) {
  const theme = useTheme()
  const width = useWidth()
  const style = toStyle(sx, theme, width)
  const rules = []
  try {
    collectNested(sx, theme, width, '.__sx', rules)
  } catch {
    return { style, className: undefined }
  }
  if (!rules.length) return { style, className: undefined }
  const css = rules.join('')
  const className = `nqsx-${hashString(css)}`
  if (typeof document !== 'undefined' && !injectedSx.has(className)) {
    injectedSx.add(className)
    let el = document.getElementById('nq-sx')
    if (!el) {
      el = document.createElement('style')
      el.id = 'nq-sx'
      document.head.appendChild(el)
    }
    el.appendChild(document.createTextNode(css.split('.__sx').join(`.${className}`)))
  }
  return { style, className }
}

function useNestedClass(sx) {
  const theme = useTheme()
  const width = useWidth()
  const rules = []
  try {
    collectNested(sx, theme, width, '.__sx', rules)
  } catch {
    return undefined
  }
  if (!rules.length) return undefined
  const css = rules.join('')
  const className = `nqsx-${hashString(css)}`
  if (typeof document !== 'undefined' && !injectedSx.has(className)) {
    injectedSx.add(className)
    let el = document.getElementById('nq-sx')
    if (!el) {
      el = document.createElement('style')
      el.id = 'nq-sx'
      document.head.appendChild(el)
    }
    el.appendChild(document.createTextNode(css.split('.__sx').join(`.${className}`)))
  }
  return className
}

const joinClass = (...parts) => parts.filter(Boolean).join(' ') || undefined

function useSx(sx) {
  const theme = useTheme()
  const width = useWidth()
  return toStyle(sx, theme, width)
}

const DROP = new Set([
  'sx', 'ownerState', 'classes', 'disableElevation', 'disableRipple', 'focusRipple', 'centerRipple',
  'TouchRippleProps', 'InputProps', 'inputProps', 'PaperProps', 'slotProps', 'slots', 'noWrap',
  'gutterBottom', 'paragraph', 'severity', 'overlap', 'anchorOrigin', 'invisible', 'fullScreen',
  'TransitionComponent', 'keepMounted', 'hideBackdrop', 'ModalProps', 'elevation', 'square',
  'disableUnderline', 'InputLabelProps', 'FormHelperTextProps', 'notched', 'shrink', 'displayEmpty',
  'renderValue', 'MenuProps', 'IconComponent', 'disablePortal', 'PopperProps', 'followCursor',
  'enterDelay', 'leaveDelay', 'TransitionProps', 'unmountOnExit', 'textColor', 'indicatorColor',
  'scrollButtons', 'allowScrollButtonsMobile', 'selectionFollowsFocus', 'iconPosition', 'wrapped',
  'disableGutters', 'dense', 'inset', 'disablePadding', 'stickyHeader', 'clickable', 'startIcon',
  'endIcon', 'badgeContent', 'container', 'item', 'xs', 'sm', 'md', 'lg', 'xl', 'spacing',
  'select', 'helperText', 'edge', 'fullWidth', 'align', 'component', 'direction', 'alignItems',
  'justifyContent', 'flexWrap', 'maxWidth', 'anchorEl', 'anchor', 'icon', 'onDelete', 'label',
  'variant', 'color', 'size', 'multiline', 'rows', 'error', 'primary', 'secondary'
])

function clean(props) {
  const out = {}
  Object.entries(props).forEach(([k, v]) => {
    if (DROP.has(k)) return
    if (k.startsWith('on') || k.startsWith('aria-') || k.startsWith('data-')) out[k] = v
    else if (['children', 'className', 'style', 'id', 'name', 'type', 'value', 'defaultValue', 'checked', 'disabled', 'placeholder', 'href', 'target', 'rel', 'role', 'tabIndex', 'title', 'alt', 'src', 'htmlFor', 'colSpan', 'rowSpan', 'open', 'readOnly', 'autoFocus', 'autoComplete', 'min', 'max', 'step', 'multiple', 'accept', 'ref'].includes(k)) out[k] = v
  })
  return out
}

function BoxBase({ component = 'div', sx, style, children, boxRef, ...rest }) {
  const Comp = component
  const sxp = useSxProps(sx)
  const cleaned = clean(rest)
  return (
    <Comp ref={boxRef} {...cleaned} className={joinClass(cleaned.className, sxp.className)} style={{ ...sxp.style, ...style }}>
      {children}
    </Comp>
  )
}

export const Box = forwardRef(function Box(props, ref) {
  return <BoxBase {...props} boxRef={ref} />
})

export function styled(Base) {
  return styleArg =>
    function Styled(props) {
      const theme = useTheme()
      const width = useWidth()
      const Comp = Base || 'div'
      let extra = {}
      let styleSource = null
      try {
        styleSource = typeof styleArg === 'function' ? styleArg({ theme, ...props }) : styleArg
        extra = toStyle(styleSource, theme, width)
      } catch {
        extra = {}
      }
      const nested = useNestedClass(styleSource)
      return <Comp {...props} className={joinClass(props.className, nested)} style={{ ...extra, ...props.style }} />
    }
}

export function Stack({ direction = 'column', spacing = 0, alignItems, justifyContent, flexWrap, sx, children, ...rest }) {
  const width = useWidth()
  const sxp = useSxProps(sx)
  const cleaned = clean(rest)
  return (
    <div
      {...cleaned}
      className={joinClass(cleaned.className, sxp.className)}
      style={{
        display: 'flex',
        flexDirection: pick(direction, width) || 'column',
        gap: space(spacing),
        alignItems: pick(alignItems, width),
        justifyContent: pick(justifyContent, width),
        flexWrap: pick(flexWrap, width),
        ...sxp.style
      }}
    >
      {children}
    </div>
  )
}

const TYPE = {
  h1: { fontSize: 32, fontWeight: 650, lineHeight: 1.15, letterSpacing: '-0.03em' },
  h2: { fontSize: 26, fontWeight: 650, lineHeight: 1.2, letterSpacing: '-0.025em' },
  h3: { fontSize: 22, fontWeight: 640, lineHeight: 1.25, letterSpacing: '-0.02em' },
  h4: { fontSize: 18, fontWeight: 620, lineHeight: 1.3, letterSpacing: '-0.018em' },
  h5: { fontSize: 16, fontWeight: 600, lineHeight: 1.35, letterSpacing: '-0.014em' },
  h6: { fontSize: 15, fontWeight: 600, lineHeight: 1.4, letterSpacing: '-0.011em' },
  subtitle1: { fontSize: 15, fontWeight: 600, lineHeight: 1.4, letterSpacing: '-0.011em' },
  subtitle2: { fontSize: 13, fontWeight: 600, lineHeight: 1.45, letterSpacing: '-0.006em' },
  body1: { fontSize: 15, fontWeight: 450, lineHeight: 1.55, letterSpacing: '-0.011em' },
  body2: { fontSize: 13, fontWeight: 450, lineHeight: 1.5, letterSpacing: '-0.006em' },
  caption: { fontSize: 12, fontWeight: 500, lineHeight: 1.45, letterSpacing: '0' },
  button: { fontSize: 14, fontWeight: 600, lineHeight: 1.2, letterSpacing: '-0.011em' },
  overline: { fontSize: 11, fontWeight: 600, lineHeight: 1.4, letterSpacing: '0.08em' }
}

export function Typography({ variant, component, sx, children, noWrap, align, color, ...rest }) {
  const tag = component || (variant === 'h1' || variant === 'h2' || variant === 'h3' || variant === 'h4' || variant === 'h5' || variant === 'h6' ? variant : 'p')
  const look = TYPE[variant] || TYPE.body1
  return (
    <BoxBase
      component={tag}
      sx={{
        margin: 0,
        fontFamily: SANS,
        ...look,
        color: color || 'text.primary',
        textAlign: align,
        whiteSpace: noWrap ? 'nowrap' : undefined,
        overflow: noWrap ? 'hidden' : undefined,
        textOverflow: noWrap ? 'ellipsis' : undefined,
        ...sx
      }}
      {...rest}
    >
      {children}
    </BoxBase>
  )
}

// Inline styles beat the browser's own disabled look, so it has to be set here.
const disabledLook = disabled => (disabled ? { opacity: 0.5, cursor: 'not-allowed' } : null)

export function Button({ variant = 'contained', startIcon, endIcon, href, sx, children, fullWidth, size, ...rest }) {
  const look =
    variant === 'outlined'
      ? { border: '1px solid var(--nq-hairline)', background: 'transparent', color: 'var(--nq-ink)' }
      : variant === 'text'
        ? { background: 'transparent', color: 'var(--nq-ink)' }
        : { background: 'var(--nq-accent)', color: '#fff' }
  const Comp = href ? 'a' : 'button'
  const sxp = useSxProps(sx)
  const cleanedRest = clean(rest)
  // An ink-filled button must keep readable text in both modes ("white on near-white" in dark otherwise).
  const fill = String(sxp.style.backgroundColor || '')
  const onFill = fill.includes('--nq-emphasis') ? { color: 'var(--nq-on-emphasis)' } : null
  return (
    <Comp
      type={href ? undefined : 'button'}
      href={href}
      {...cleanedRest}
      className={joinClass(cleanedRest.className, sxp.className)}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        borderRadius: 8,
        minHeight: size === 'small' ? 32 : size === 'large' ? 44 : 36,
        padding: size === 'small' ? '6px 12px' : size === 'large' ? '10px 16px' : '8px 14px',
        fontFamily: SANS,
        fontSize: size === 'small' ? 13 : 14,
        fontWeight: 600,
        letterSpacing: '-0.011em',
        lineHeight: 1.2,
        width: fullWidth ? '100%' : undefined,
        textDecoration: 'none',
        cursor: 'pointer',
        border: 'none',
        ...look,
        ...sxp.style,
        ...onFill,
        ...disabledLook(rest.disabled)
      }}
    >
      {startIcon}
      {children}
      {endIcon}
    </Comp>
  )
}

export function IconButton({ sx, children, size, ...rest }) {
  // A caller that sets its own padding wants a compact, borderless glyph button (MUI semantics),
  // not the 32/38px outlined square used for toolbar actions.
  const compact = sx && typeof sx === 'object' && ('p' in sx || 'padding' in sx)
  const dim = size === 'small' ? 32 : 38
  return (
    <button
      type='button'
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: compact ? 'auto' : dim,
        height: compact ? 'auto' : dim,
        borderRadius: compact ? 6 : 8,
        border: compact ? 'none' : '1px solid var(--nq-hairline)',
        background: 'transparent',
        color: 'inherit',
        cursor: 'pointer',
        ...useSx(sx),
        ...disabledLook(rest.disabled)
      }}
      {...clean(rest)}
    >
      {children}
    </button>
  )
}

// What a FormControl hands down to the field inside it.
const FormControlContext = createContext({})

// Options can arrive nested in arrays and fragments.
function collectOptions(children, out = []) {
  Children.forEach(children, child => {
    if (!isValidElement(child)) return
    if (child.type === Fragment) collectOptions(child.props.children, out)
    else if (child.props.value !== undefined) out.push(child)
  })
  return out
}

// A native option can only hold text.
function textOf(node) {
  if (typeof node === 'string' || typeof node === 'number') return String(node)
  if (Array.isArray(node)) return node.map(textOf).join('')
  if (isValidElement(node)) return textOf(node.props.primary ?? node.props.children)
  return ''
}

const NO_CHOICE = '__nq_no_choice__'
const optionStyle = { color: 'var(--nq-ink)', background: 'var(--nq-canvas)', fontWeight: 400 }

// A real <select>: it stays on one line inside a table row, so it can never cover the row below.
function NativeSelect({ children, value, onChange, name, disabled, ...rest }) {
  const options = collectOptions(children)
  const match = options.find(o => String(o.props.value) === String(value ?? ''))
  return (
    <select
      {...rest}
      name={name}
      disabled={disabled}
      value={match ? String(match.props.value) : NO_CHOICE}
      onChange={e => {
        const picked = options.find(o => String(o.props.value) === e.target.value)
        if (picked) onChange?.({ target: { value: picked.props.value, name } })
      }}
    >
      {/* Never show the first option as if it were the current value. */}
      {match ? null : (
        <option value={NO_CHOICE} disabled style={optionStyle}>
          {value ? String(value) : 'Select…'}
        </option>
      )}
      {options.map(o => (
        <option key={String(o.props.value)} value={String(o.props.value)} disabled={o.props.disabled} style={optionStyle}>
          {textOf(o.props.children)}
        </option>
      ))}
    </select>
  )
}

function CheckboxSelect({ children, value, onChange, name, disabled, ...rest }) {
  const chosen = Array.isArray(value) ? value : []
  return (
    <div {...rest} role='group' style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
      {collectOptions(children).map(o => {
        const v = o.props.value
        return (
          <label key={String(v)} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 14 }}>
            <input
              type='checkbox'
              checked={chosen.includes(v)}
              disabled={disabled || o.props.disabled}
              onChange={e =>
                onChange?.({ target: { value: e.target.checked ? [...chosen, v] : chosen.filter(x => x !== v), name } })
              }
            />
            {textOf(o.props.children)}
          </label>
        )
      })}
    </div>
  )
}

// On a select these style the control itself; the rest of `sx` lays out its wrapper.
const SELECT_LOOK = ['color', 'backgroundColor', 'fontSize', 'fontWeight', 'height']
export function TextField({ label, helperText, error, select, children, sx, fullWidth, InputProps, inputProps, multiline, rows, size, ...rest }) {
  const fieldStyle = {
    width: '100%',
    minWidth: 0,
    flex: 1,
    border: `1px solid ${error ? 'var(--nq-error)' : 'var(--nq-hairline)'}`,
    background: 'var(--nq-canvas)',
    color: 'var(--nq-ink)',
    borderRadius: 8,
    padding: size === 'small' ? '8px 10px' : '10px 12px',
    fontFamily: SANS,
    fontSize: 14,
    lineHeight: 1.45,
    color: 'var(--nq-ink)'
  }
  const shellStyle = useSx(sx)
  const control = useContext(FormControlContext)
  const disabled = Boolean(rest.disabled || control.disabled)
  let choice = null
  if (select) {
    const { value, onChange, name, style, multiple, ...other } = rest
    const look = {}
    SELECT_LOOK.forEach(key => {
      if (shellStyle[key] === undefined) return
      look[key] = shellStyle[key]
      delete shellStyle[key]
    })
    Object.assign(look, style)
    if (look.backgroundColor || look.background) look.border = '1px solid transparent'
    if (look.height) Object.assign(look, { paddingTop: 0, paddingBottom: 0 })
    const shared = {
      value,
      onChange,
      name,
      disabled,
      'aria-label': typeof label === 'string' ? label : undefined,
      ...inputProps,
      ...clean(other)
    }
    choice = multiple ? (
      <CheckboxSelect {...shared}>{children}</CheckboxSelect>
    ) : (
      <NativeSelect {...shared} style={{ ...fieldStyle, cursor: disabled ? 'not-allowed' : 'pointer', opacity: disabled ? 0.6 : 1, ...look }}>
        {children}
      </NativeSelect>
    )
  }
  // An icon or button inside the field should sit inside one bordered box, not beside it.
  const framed = !select && !multiline && !!(InputProps?.startAdornment || InputProps?.endAdornment)
  const framedStyle = {
    border: fieldStyle.border,
    background: fieldStyle.background,
    borderRadius: fieldStyle.borderRadius,
    padding: size === 'small' ? '0 10px' : '0 12px'
  }
  if (framed) Object.assign(fieldStyle, { border: 0, background: 'transparent', padding: size === 'small' ? '8px 0' : '10px 0', outline: 'none' })
  const Shell = select ? 'div' : 'label'
  return (
    <Shell style={{ display: 'flex', flexDirection: 'column', gap: 4, width: fullWidth ? '100%' : undefined, ...shellStyle }}>
      {label ? (
        <span aria-hidden={select ? true : undefined} style={{ fontSize: 12, color: 'var(--nq-mute)' }}>
          {label}
        </span>
      ) : null}
      <span
        className={framed ? 'focus-within:ring-2 focus-within:ring-accent/40' : undefined}
        style={{ display: 'flex', alignItems: 'center', gap: 6, width: '100%', ...(framed ? framedStyle : null) }}
      >
        {InputProps?.startAdornment}
        {select ? (
          choice
        ) : multiline ? (
          <textarea rows={rows || 3} style={fieldStyle} {...inputProps} {...clean(rest)} disabled={disabled} />
        ) : (
          <input style={fieldStyle} {...inputProps} {...clean(rest)} disabled={disabled || inputProps?.disabled} />
        )}
        {InputProps?.endAdornment}
      </span>
      {helperText ? <span style={{ fontSize: 12, color: error ? 'var(--nq-error)' : 'var(--nq-mute)' }}>{helperText}</span> : null}
    </Shell>
  )
}

export function MenuItem({ value, children, style, ...rest }) {
  return (
    <button type='button' role='menuitem' style={style} {...clean(rest)}>
      {children}
    </button>
  )
}

export function Select(props) {
  return <TextField select {...props} />
}
export function InputLabel({ children }) {
  return <span style={{ fontSize: 12, color: 'var(--nq-mute)' }}>{children}</span>
}
export function FormControl({ children, sx, fullWidth, disabled, error, required, ...rest }) {
  return (
    <FormControlContext.Provider value={{ disabled }}>
      <div {...clean(rest)} style={{ display: 'flex', flexDirection: 'column', gap: 4, width: fullWidth ? '100%' : undefined, ...useSx(sx) }}>
        {children}
      </div>
    </FormControlContext.Provider>
  )
}
export function FormHelperText({ children, error }) {
  return <span style={{ fontSize: 12, color: error ? 'var(--nq-error)' : 'var(--nq-mute)' }}>{children}</span>
}
export function OutlinedInput({ inputProps, sx, startAdornment, endAdornment, ...props }) {
  const sxStyle = useSx(sx)
  // With an icon or button inside, the border goes on a wrapper so both sit in one box.
  const framed = !!(startAdornment || endAdornment)
  const box = { width: '100%', border: '1px solid var(--nq-hairline)', borderRadius: 8, padding: 8, background: 'transparent', color: 'inherit' }
  const bare = { flex: 1, minWidth: 0, border: 0, outline: 'none', padding: 0, background: 'transparent', color: 'inherit' }
  const input = <input style={framed ? bare : { ...box, ...sxStyle }} {...clean(props)} {...inputProps} />
  if (!framed) return input
  return (
    <span className='focus-within:ring-2 focus-within:ring-accent/40' style={{ display: 'flex', alignItems: 'center', gap: 6, ...box, padding: '2px 8px', minHeight: 40, ...sxStyle }}>
      {startAdornment}
      {input}
      {endAdornment}
    </span>
  )
}
export function InputBase(props) {
  return <OutlinedInput {...props} />
}
export function InputAdornment({ children }) {
  return <span>{children}</span>
}

export function Chip({ label, children, onDelete, icon, sx, clickable, ...rest }) {
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 4,
        borderRadius: 999,
        border: '1px solid var(--nq-hairline)',
        padding: '2px 8px',
        fontSize: 12,
        whiteSpace: 'nowrap',
        flexShrink: 0,
        cursor: clickable || rest.onClick ? 'pointer' : 'default',
        ...useSx(sx)
      }}
      {...clean(rest)}
    >
      {icon}
      {label || children}
      {onDelete ? (
        <button type='button' onClick={onDelete} aria-label='Remove' style={{ border: 0, background: 'transparent', color: 'inherit', cursor: 'pointer' }}>
          ×
        </button>
      ) : null}
    </span>
  )
}

export function Alert({ severity = 'info', children, onClose, sx }) {
  const bg = severity === 'error' ? 'var(--nq-danger-bg)' : severity === 'warning' ? 'var(--nq-warning-bg)' : severity === 'success' ? 'var(--nq-success-bg)' : 'var(--nq-info-bg)'
  return (
    <div role='alert' style={{ borderRadius: 10, padding: '10px 12px', background: bg, color: 'var(--nq-ink)', fontSize: 14, ...useSx(sx) }}>
      {children}
      {onClose ? (
        <button type='button' onClick={onClose} style={{ marginLeft: 8 }}>
          Close
        </button>
      ) : null}
    </div>
  )
}
export function AlertTitle({ children }) {
  return <div style={{ fontWeight: 700, marginBottom: 4 }}>{children}</div>
}

export function Grid({ container, item, spacing = 2, xs = 12, sm, md, lg, xl, sx, children, ...rest }) {
  const viewport = useWidth()
  const spec = { xs: xs ?? 12 }
  if (sm != null) spec.sm = sm
  if (md != null) spec.md = md
  if (lg != null) spec.lg = lg
  if (xl != null) spec.xl = xl
  if (container) {
    return (
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: space(spacing), '--nq-grid-gap': space(spacing), ...useSx(sx) }} {...clean(rest)}>
        {children}
      </div>
    )
  }
  const chosen = pick(spec, viewport)
  const span = chosen === true || chosen == null ? 12 : Number(chosen) || 12
  const share = span / 12
  const width = `calc(${share * 100}% - var(--nq-grid-gap, 16px) * ${(1 - share).toFixed(4)})`
  return (
    <div style={{ width, maxWidth: width, minWidth: 0, boxSizing: 'border-box', ...useSx(sx) }} {...clean(rest)}>
      {children}
    </div>
  )
}

export function Paper({ sx, children, ...rest }) {
  return (
    <div style={{ background: 'var(--nq-canvas)', color: 'var(--nq-ink)', border: '1px solid var(--nq-hairline)', borderRadius: 12, ...useSx(sx) }} {...clean(rest)}>
      {children}
    </div>
  )
}
export function Card(props) {
  return <Paper {...props} />
}
export function CardContent({ children, sx }) {
  return <div style={{ padding: 16, ...useSx(sx) }}>{children}</div>
}
export function Divider({ sx }) {
  return <hr style={{ border: 0, borderTop: '1px solid var(--nq-hairline)', margin: '8px 0', ...useSx(sx) }} />
}

export function Dialog({ open, onClose, children }) {
  if (!open) return null
  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 1300, background: 'rgba(0,0,0,.55)', display: 'flex', alignItems: 'flex-start', justifyContent: 'center', padding: 24, boxSizing: 'border-box' }} onClick={onClose}>
      <div onClick={e => e.stopPropagation()} style={{ width: 'min(560px, 100%)', maxHeight: '100%', overflowY: 'auto', background: 'var(--nq-canvas)', color: 'var(--nq-ink)', borderRadius: 12, border: '1px solid var(--nq-hairline)' }}>
        {children}
      </div>
    </div>
  )
}
export function DialogTitle({ children, sx }) {
  return <div style={{ padding: '16px 16px 8px', fontWeight: 700, ...useSx(sx) }}>{children}</div>
}
export function DialogContent({ children, sx }) {
  return <div style={{ padding: 16, overflowY: 'auto', ...useSx(sx) }}>{children}</div>
}
export function DialogContentText({ children }) {
  return <p style={{ color: 'var(--nq-mute)', fontSize: 14 }}>{children}</p>
}
export function DialogActions({ children, sx }) {
  return <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, padding: 16, ...useSx(sx) }}>{children}</div>
}

// Only layout is taken from PaperProps; drawer colours stay the app's own.
const DRAWER_LAYOUT = ['width', 'maxWidth', 'minWidth', 'padding', 'paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft', 'paddingInline', 'display', 'flexDirection']

export function Drawer({ open, onClose, children, anchor = 'right', PaperProps }) {
  const sxStyle = useSx(PaperProps?.sx)
  if (!open) return null
  const side = anchor === 'left' ? { left: 0 } : { right: 0 }
  const layout = Object.fromEntries(Object.entries(sxStyle).filter(([key]) => DRAWER_LAYOUT.includes(key)))
  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 1200, background: 'rgba(0,0,0,.45)' }} onClick={onClose}>
      <div
        onClick={e => e.stopPropagation()}
        style={{
          position: 'absolute',
          top: 0,
          bottom: 0,
          width: 'min(420px, 100%)',
          maxWidth: '100%',
          boxSizing: 'border-box',
          overflowY: 'auto',
          overscrollBehavior: 'contain',
          background: 'var(--nq-canvas)',
          ...side,
          ...layout
        }}
      >
        {children}
      </div>
    </div>
  )
}
export function SwipeableDrawer(props) {
  return <Drawer {...props} />
}

export function Menu({ open, onClose, children }) {
  if (!open) return null
  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 1400 }} onClick={onClose}>
      <div onClick={e => e.stopPropagation()} style={{ position: 'absolute', right: 16, top: 56, minWidth: 220, background: 'var(--nq-canvas)', border: '1px solid var(--nq-hairline)', borderRadius: 12, padding: 6 }}>
        {children}
      </div>
    </div>
  )
}

export function Tooltip({ title, children }) {
  return <span title={typeof title === 'string' ? title : undefined}>{children}</span>
}

export function Tabs({ value, onChange, children, sx }) {
  // As in MUI, a tab with no `value` of its own is known by its position among the rendered tabs.
  let position = 0
  return (
    <div role='tablist' style={{ display: 'flex', gap: 8, overflowX: 'auto', borderBottom: '1px solid var(--nq-hairline)', ...useSx(sx) }}>
      {Children.map(children, child => {
        if (!isValidElement(child)) return child
        const own = child.props.value === undefined ? position : child.props.value
        position += 1
        return cloneElement(child, { value: own, selected: own === value, onPick: onChange })
      })}
    </div>
  )
}
export function Tab({ label, value, icon, selected, onPick, onClick }) {
  return (
    <button
      type='button'
      role='tab'
      aria-selected={!!selected}
      onClick={e => {
        onClick?.(e)
        onPick?.({}, value)
      }}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 6,
        border: 0,
        borderBottom: selected ? '2px solid var(--nq-ink)' : '2px solid transparent',
        background: 'transparent',
        color: selected ? 'var(--nq-ink)' : 'var(--nq-mute)',
        padding: '8px 12px',
        whiteSpace: 'nowrap',
        flexShrink: 0,
        cursor: 'pointer',
        fontWeight: selected ? 650 : 500
      }}
    >
      {icon}
      {label}
    </button>
  )
}

export function Switch({ checked, onChange, ...rest }) {
  return <input type='checkbox' checked={!!checked} onChange={onChange} {...clean(rest)} />
}
export function Checkbox(props) {
  return <Switch {...props} />
}
export function Radio(props) {
  return <input type='radio' {...clean(props)} />
}
export function RadioGroup({ children, ...rest }) {
  return <div {...clean(rest)}>{children}</div>
}
export function FormControlLabel({ control, label }) {
  return (
    <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: 14 }}>
      {control}
      {label}
    </label>
  )
}
export function ToggleButton({ value, selected, onClick, children }) {
  return (
    <button
      type='button'
      onClick={onClick}
      aria-pressed={selected}
      style={{
        border: `1px solid ${selected ? 'var(--nq-accent)' : 'var(--nq-hairline)'}`,
        background: selected ? 'var(--nq-selected)' : 'transparent',
        color: selected ? 'var(--nq-ink)' : 'var(--nq-body)',
        fontWeight: selected ? 600 : 450,
        borderRadius: 8,
        padding: '6px 10px',
        cursor: 'pointer'
      }}
    >
      {children || value}
    </button>
  )
}
export function ToggleButtonGroup({ children, value, onChange, ...rest }) {
  return (
    <div style={{ display: 'inline-flex', gap: 4 }} {...clean(rest)}>
      {Children.map(children, child =>
        child && child.props
          ? cloneElement(child, {
              selected: child.props.value === value,
              onClick: () => onChange?.({}, child.props.value)
            })
          : child
      )}
    </div>
  )
}

export function CircularProgress({ size = 18 }) {
  return <span style={{ display: 'inline-block', width: size, height: size, borderRadius: '50%', border: '2px solid var(--nq-hairline)', borderTopColor: 'var(--nq-accent)' }} />
}
export function LinearProgress() {
  return <div style={{ height: 3, background: 'var(--nq-accent)', width: '100%' }} />
}
export function Skeleton({ width = '100%', height = 16, sx }) {
  return <div style={{ width, height, borderRadius: 6, background: 'var(--nq-skeleton)', ...useSx(sx) }} />
}
export function Avatar({ src, alt, children, sx }) {
  return src ? (
    <img src={src} alt={alt || ''} style={{ width: 36, height: 36, borderRadius: '50%', objectFit: 'cover', ...useSx(sx) }} />
  ) : (
    <span style={{ width: 36, height: 36, borderRadius: '50%', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', background: 'var(--nq-selected)', ...useSx(sx) }}>{children}</span>
  )
}
export function Badge({ badgeContent, children, sx }) {
  return (
    <span style={{ position: 'relative', display: 'inline-flex', ...useSx(sx) }}>
      {children}
      {badgeContent ? <span style={{ position: 'absolute', top: -4, right: -4 }}>{badgeContent}</span> : null}
    </span>
  )
}

export function Table({ children, sx, ...rest }) {
  return (
    <table style={{ width: '100%', borderCollapse: 'collapse', ...useSx(sx) }} {...clean(rest)}>
      {children}
    </table>
  )
}
export function TableHead({ children }) {
  return <thead>{children}</thead>
}
export function TableBody({ children }) {
  return <tbody>{children}</tbody>
}
export function TableRow({ children, ...rest }) {
  return <tr {...clean(rest)}>{children}</tr>
}
export function TableCell({ children, sx, ...rest }) {
  return (
    <td style={{ padding: '10px 12px', borderBottom: '1px solid var(--nq-hairline)', fontSize: 13, lineHeight: 1.45, color: 'var(--nq-ink)', ...useSx(sx) }} {...clean(rest)}>
      {children}
    </td>
  )
}
export function Pagination({ count = 1, page = 1, onChange }) {
  return (
    <div style={{ display: 'flex', gap: 6 }}>
      {Array.from({ length: count }, (_, i) => (
        <button key={i} type='button' onClick={() => onChange?.(null, i + 1)} style={{ fontWeight: page === i + 1 ? 700 : 400 }}>
          {i + 1}
        </button>
      ))}
    </div>
  )
}

export function Collapse({ in: open, children }) {
  return open ? <div>{children}</div> : null
}
export function Fade({ children, in: open = true }) {
  return open ? children : null
}
export function Zoom(props) {
  return <Fade {...props} />
}
export function Backdrop({ open, children }) {
  return open ? <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,.4)' }}>{children}</div> : null
}
export function ClickAwayListener({ children, onClickAway }) {
  return <div onBlur={onClickAway}>{children}</div>
}

export function ListItem({ children, sx }) {
  return <div style={{ display: 'flex', alignItems: 'center', gap: 8, ...useSx(sx) }}>{children}</div>
}
export function ListItemButton({ children, selected, sx, ...rest }) {
  return (
    <button type='button' style={{ display: 'flex', width: '100%', textAlign: 'left', background: selected ? 'var(--nq-hover)' : 'transparent', color: 'inherit', border: 0, ...useSx(sx) }} {...clean(rest)}>
      {children}
    </button>
  )
}
export function ListItemIcon({ children }) {
  return <span style={{ display: 'inline-flex' }}>{children}</span>
}
export function ListItemText({ primary, secondary, children }) {
  return (
    <span>
      <span>{primary || children}</span>
      {secondary ? <span style={{ display: 'block', color: 'var(--nq-mute)', fontSize: 12 }}>{secondary}</span> : null}
    </span>
  )
}
export function ListSubheader({ children }) {
  return <div style={{ fontSize: 11, color: 'var(--nq-mute)', textTransform: 'uppercase' }}>{children}</div>
}
export function Link({ href, children, ...rest }) {
  if (href && href.startsWith('/')) return <NextLink href={href}>{children}</NextLink>
  return (
    <a href={href} {...clean(rest)}>
      {children}
    </a>
  )
}
export function Slider({ value, onChange, min = 0, max = 100 }) {
  return <input type='range' min={min} max={max} value={value} onChange={e => onChange?.(e, Number(e.target.value))} />
}
export function Fab({ children, ...rest }) {
  return (
    <button type='button' style={{ borderRadius: 999, padding: 12 }} {...clean(rest)}>
      {children}
    </button>
  )
}
export function useScrollTrigger() {
  return false
}
export const TimelineDot = () => <span style={{ width: 10, height: 10, borderRadius: '50%', background: 'var(--nq-accent)', display: 'inline-block' }} />

export { DataGrid }

export function passthrough(tag = 'div') {
  return function Passthrough({ sx, children, component, ...rest }) {
    const Comp = component || tag
    const sxp = useSxProps(sx)
    const cleaned = clean(rest)
    return (
      <Comp {...cleaned} className={joinClass(cleaned.className, sxp.className)} style={sxp.style}>
        {children}
      </Comp>
    )
  }
}


export const Accordion = passthrough('div')
export const AccordionDetails = passthrough('div')
export const AccordionSummary = passthrough('div')
export const AppBar = passthrough('div')
export const Breadcrumbs = passthrough('div')
export const Container = passthrough('div')
export const FormGroup = passthrough('div')
export const List = passthrough('div')
export const MuiTimelineDot = passthrough('div')
export const Step = passthrough('div')
export const StepLabel = passthrough('div')
export const Stepper = passthrough('div')
export const TableContainer = passthrough('div')
export function TablePagination({
  count = 0,
  page = 0,
  rowsPerPage = 25,
  rowsPerPageOptions = [25, 50, 100],
  onPageChange,
  onRowsPerPageChange
}) {
  const from = count === 0 ? 0 : page * rowsPerPage + 1
  const to = Math.min(count, (page + 1) * rowsPerPage)
  const last = Math.max(0, Math.ceil(count / rowsPerPage) - 1)
  const btn =
    'rounded-md border border-border px-2.5 py-1 text-sm text-foreground hover:bg-hover disabled:cursor-not-allowed disabled:opacity-40'
  return (
    <div className='flex flex-wrap items-center justify-end gap-x-4 gap-y-2 border-t border-border px-3 py-2 text-sm text-muted'>
      {rowsPerPageOptions?.length > 1 && onRowsPerPageChange ? (
        <label className='flex items-center gap-2'>
          Rows per page
          <select
            value={rowsPerPage}
            onChange={onRowsPerPageChange}
            className='rounded-md border border-border bg-card px-2 py-1 text-foreground'
          >
            {rowsPerPageOptions.map(o => (
              <option key={o} value={o}>
                {o}
              </option>
            ))}
          </select>
        </label>
      ) : null}
      <span className='tabular-nums'>
        {from}–{to} of {count}
      </span>
      <span className='flex gap-1'>
        <button type='button' className={btn} disabled={page <= 0} onClick={e => onPageChange?.(e, page - 1)} aria-label='Previous page'>
          Prev
        </button>
        <button type='button' className={btn} disabled={page >= last} onClick={e => onPageChange?.(e, page + 1)} aria-label='Next page'>
          Next
        </button>
      </span>
    </div>
  )
}
export const Toolbar = passthrough('div')
