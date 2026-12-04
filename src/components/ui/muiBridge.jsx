import { Children, cloneElement, forwardRef, useEffect, useState } from 'react'
import NextLink from 'next/link'
import { DataGrid } from 'src/components/ui/data-grid'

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

export function useTheme() {
  const mode = typeof document !== 'undefined' && document.documentElement.dataset.theme === 'light' ? 'light' : 'dark'
  return {
    palette: {
      mode,
      primary: { main: 'var(--nq-accent)' },
      secondary: { main: '#6B8CFF' },
      error: { main: 'var(--nq-error)' },
      success: { main: 'var(--nq-live)' },
      warning: { main: 'var(--nq-warning)' },
      text: { primary: 'var(--nq-ink)', secondary: 'var(--nq-mute)', disabled: 'var(--nq-mute)' },
      background: { paper: 'var(--nq-canvas)', default: 'var(--nq-page-tint)' },
      divider: 'var(--nq-hairline)',
      action: { hover: 'rgba(255,255,255,0.06)', selected: 'rgba(255,255,255,0.08)' },
      common: { white: '#fff', black: '#000' }
    },
    breakpoints: {
      down: key => `(max-width: ${{ xs: 0, sm: 600, md: 900, lg: 1200, xl: 1536 }[key] || 1200}px)`,
      up: key => `(min-width: ${{ xs: 0, sm: 600, md: 900, lg: 1200, xl: 1536 }[key] || 0}px)`,
      values: { xs: 0, sm: 600, md: 900, lg: 1200, xl: 1536 }
    },
    spacing: n => n * 8,
    shape: { borderRadius: 8 },
    shadows: Array(25).fill('none'),
    transitions: { create: () => 'all .15s ease', duration: { short: 150 } },
    zIndex: { modal: 1300, drawer: 1200, tooltip: 1500 }
  }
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
  return color
}
export const darken = c => c
export const lighten = c => c
export const emphasize = c => c

export function createTheme(options = {}) {
  const palette = {
    mode: 'dark',
    primary: { main: '#6B8CFF' },
    text: { primary: '#F8FAFC', secondary: '#94A3B8' },
    background: { paper: '#121826', default: '#0B0F19' },
    divider: 'rgba(255,255,255,0.08)',
    ...(options.palette || {})
  }
  return {
    ...options,
    palette,
    spacing: n => (typeof n === 'number' ? n * 8 : n),
    breakpoints: { values: { xs: 0, sm: 600, md: 900, lg: 1200, xl: 1536 }, down: () => '(max-width:1200px)', up: () => '(min-width:0px)' },
    shape: { borderRadius: 8 },
    shadows: Array(25).fill('none')
  }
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
  return (
    <Comp ref={boxRef} style={{ ...useSx(sx), ...style }} {...clean(rest)}>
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
      const extra = toStyle(typeof styleArg === 'function' ? styleArg({ theme, ...props }) : styleArg, theme, width)
      return <Comp {...props} style={{ ...extra, ...props.style }} />
    }
}

export function Stack({ direction = 'column', spacing = 0, alignItems, justifyContent, sx, children, ...rest }) {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: typeof direction === 'object' ? 'column' : direction,
        gap: space(spacing),
        alignItems,
        justifyContent,
        ...useSx(sx)
      }}
      {...clean(rest)}
    >
      {children}
    </div>
  )
}

export function Typography({ variant, component, sx, children, noWrap, align, color, ...rest }) {
  const tag = component || (variant === 'h1' || variant === 'h2' || variant === 'h3' || variant === 'h4' || variant === 'h5' || variant === 'h6' ? variant : 'p')
  const sizes = { h1: 32, h2: 28, h3: 24, h4: 20, h5: 18, h6: 16, body1: 14, body2: 13, caption: 12, subtitle1: 15, subtitle2: 13 }
  return (
    <BoxBase
      component={tag}
      sx={{ fontSize: sizes[variant] || 14, color: color || 'text.primary', textAlign: align, whiteSpace: noWrap ? 'nowrap' : undefined, overflow: noWrap ? 'hidden' : undefined, textOverflow: noWrap ? 'ellipsis' : undefined, ...sx }}
      {...rest}
    >
      {children}
    </BoxBase>
  )
}

export function Button({ variant = 'contained', startIcon, endIcon, href, sx, children, fullWidth, size, ...rest }) {
  const look =
    variant === 'outlined'
      ? { border: '1px solid var(--nq-hairline)', background: 'transparent', color: 'var(--nq-ink)' }
      : variant === 'text'
        ? { background: 'transparent', color: 'var(--nq-ink)' }
        : { background: 'var(--nq-accent)', color: '#fff' }
  const Comp = href ? 'a' : 'button'
  return (
    <Comp
      type={href ? undefined : 'button'}
      href={href}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        borderRadius: 8,
        padding: size === 'small' ? '4px 10px' : '8px 14px',
        fontSize: 13,
        fontWeight: 600,
        width: fullWidth ? '100%' : undefined,
        textDecoration: 'none',
        cursor: 'pointer',
        border: 'none',
        ...look,
        ...useSx(sx)
      }}
      {...clean(rest)}
    >
      {startIcon}
      {children}
      {endIcon}
    </Comp>
  )
}

export function IconButton({ sx, children, size, ...rest }) {
  return (
    <button
      type='button'
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: size === 'small' ? 32 : 38,
        height: size === 'small' ? 32 : 38,
        borderRadius: 8,
        border: '1px solid var(--nq-hairline)',
        background: 'transparent',
        color: 'inherit',
        cursor: 'pointer',
        ...useSx(sx)
      }}
      {...clean(rest)}
    >
      {children}
    </button>
  )
}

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
    fontSize: 14
  }
  const Shell = select ? 'div' : 'label'
  return (
    <Shell style={{ display: 'flex', flexDirection: 'column', gap: 4, width: fullWidth ? '100%' : undefined, ...useSx(sx) }}>
      {label ? (
        <span aria-hidden={select ? true : undefined} style={{ fontSize: 12, color: 'var(--nq-mute)' }}>
          {label}
        </span>
      ) : null}
      <span style={{ display: 'flex', alignItems: 'center', gap: 6, width: '100%' }}>
        {InputProps?.startAdornment}
        {select ? (
          <div role='listbox' aria-label={typeof label === 'string' ? label : undefined} style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {Children.map(children, child =>
              child && child.props
                ? cloneElement(child, {
                    selected: rest.value === child.props.value,
                    onPick: () => rest.onChange?.({ target: { value: child.props.value } })
                  })
                : child
            )}
          </div>
        ) : multiline ? (
          <textarea rows={rows || 3} style={fieldStyle} {...inputProps} {...clean(rest)} />
        ) : (
          <input style={fieldStyle} {...inputProps} {...clean(rest)} />
        )}
        {InputProps?.endAdornment}
      </span>
      {helperText ? <span style={{ fontSize: 12, color: error ? 'var(--nq-error)' : 'var(--nq-mute)' }}>{helperText}</span> : null}
    </Shell>
  )
}

export function MenuItem({ value, children, onPick, selected, ...rest }) {
  return (
    <button type='button' role='option' aria-selected={!!selected} onClick={onPick} {...clean(rest)}>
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
export function FormControl({ children, sx, fullWidth }) {
  return <div style={{ display: 'flex', flexDirection: 'column', gap: 4, width: fullWidth ? '100%' : undefined, ...useSx(sx) }}>{children}</div>
}
export function FormHelperText({ children, error }) {
  return <span style={{ fontSize: 12, color: error ? 'var(--nq-error)' : 'var(--nq-mute)' }}>{children}</span>
}
export function OutlinedInput({ inputProps, sx, ...props }) {
  return (
    <input
      style={{ width: '100%', border: '1px solid var(--nq-hairline)', borderRadius: 8, padding: 8, background: 'transparent', color: 'inherit', ...useSx(sx) }}
      {...clean(props)}
      {...inputProps}
    />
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
  if (container) {
    return (
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: space(spacing), ...useSx(sx) }} {...clean(rest)}>
        {children}
      </div>
    )
  }
  const span = xl || lg || md || sm || xs || 12
  const width = `${(Number(span) / 12) * 100}%`
  return (
    <div style={{ width, maxWidth: width, boxSizing: 'border-box', ...useSx(sx) }} {...clean(rest)}>
      {children}
    </div>
  )
}

export function Paper({ sx, children, ...rest }) {
  return (
    <div style={{ background: 'var(--nq-canvas)', border: '1px solid var(--nq-hairline)', borderRadius: 12, ...useSx(sx) }} {...clean(rest)}>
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
    <div style={{ position: 'fixed', inset: 0, zIndex: 1300, background: 'rgba(0,0,0,.55)', display: 'flex', alignItems: 'flex-start', justifyContent: 'center', padding: 24 }} onClick={onClose}>
      <div onClick={e => e.stopPropagation()} style={{ width: 'min(560px, 100%)', background: 'var(--nq-canvas)', color: 'var(--nq-ink)', borderRadius: 12, border: '1px solid var(--nq-hairline)' }}>
        {children}
      </div>
    </div>
  )
}
export function DialogTitle({ children, sx }) {
  return <div style={{ padding: '16px 16px 8px', fontWeight: 700, ...useSx(sx) }}>{children}</div>
}
export function DialogContent({ children, sx }) {
  return <div style={{ padding: 16, ...useSx(sx) }}>{children}</div>
}
export function DialogContentText({ children }) {
  return <p style={{ color: 'var(--nq-mute)', fontSize: 14 }}>{children}</p>
}
export function DialogActions({ children, sx }) {
  return <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, padding: 16, ...useSx(sx) }}>{children}</div>
}

export function Drawer({ open, onClose, children, anchor = 'right' }) {
  if (!open) return null
  const side = anchor === 'left' ? { left: 0 } : { right: 0 }
  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 1200, background: 'rgba(0,0,0,.45)' }} onClick={onClose}>
      <div onClick={e => e.stopPropagation()} style={{ position: 'absolute', top: 0, bottom: 0, width: 'min(420px, 100%)', background: 'var(--nq-canvas)', ...side }}>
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
  return (
    <div role='tablist' style={{ display: 'flex', gap: 8, overflowX: 'auto', borderBottom: '1px solid var(--nq-hairline)', ...useSx(sx) }}>
      {Children.map(children, child =>
        child && child.props ? cloneElement(child, { selected: child.props.value === value, onPick: onChange }) : child
      )}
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
    <button type='button' onClick={onClick} aria-pressed={selected} style={{ border: '1px solid var(--nq-hairline)', background: selected ? 'rgba(107,140,255,.2)' : 'transparent', color: 'inherit', borderRadius: 8, padding: '6px 10px' }}>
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
  return <div style={{ width, height, borderRadius: 6, background: 'rgba(255,255,255,.08)', ...useSx(sx) }} />
}
export function Avatar({ src, alt, children, sx }) {
  return src ? (
    <img src={src} alt={alt || ''} style={{ width: 36, height: 36, borderRadius: '50%', objectFit: 'cover', ...useSx(sx) }} />
  ) : (
    <span style={{ width: 36, height: 36, borderRadius: '50%', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(107,140,255,.2)', ...useSx(sx) }}>{children}</span>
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
    <td style={{ padding: '8px 10px', borderBottom: '1px solid var(--nq-hairline)', fontSize: 13, ...useSx(sx) }} {...clean(rest)}>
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
    <button type='button' style={{ display: 'flex', width: '100%', textAlign: 'left', background: selected ? 'rgba(255,255,255,.06)' : 'transparent', color: 'inherit', border: 0, ...useSx(sx) }} {...clean(rest)}>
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
    return (
      <Comp style={useSx(sx)} {...clean(rest)}>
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
export const TablePagination = passthrough('div')
export const Toolbar = passthrough('div')
