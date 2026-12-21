/** @type {import('tailwindcss').Config} */

// A token that works with opacity modifiers (`bg-accent/15`): plain use keeps the exact CSS value
// (so tokens with their own alpha, like the hairline, are untouched); a modifier uses the `-rgb` triplet.
// Variables are emitted by src/theme/tokens.js (themeStyleSheet) and injected in _document.
// Tailwind passes `var(--tw-*-opacity)` (not undefined) when no modifier was written, so treat that as "none".
const token = name => ({ opacityValue }) =>
  opacityValue === undefined || opacityValue === '1' || String(opacityValue).startsWith('var(--tw-')
    ? `var(--nq-${name})`
    : `rgb(var(--nq-${name}-rgb) / ${opacityValue})`

module.exports = {
  darkMode: ['class', '[data-theme="dark"]'],
  content: ['./src/**/*.{js,jsx}', './styles/**/*.css'],
  theme: {
    extend: {
      colors: {
        background: token('page-tint'),
        foreground: token('ink'),
        card: token('canvas'),
        surface: token('canvas'),
        'surface-soft': token('canvas-soft'),
        'surface-strong': token('canvas-soft-2'),
        muted: token('mute'),
        body: token('body'),
        border: token('hairline'),
        accent: token('accent'),
        'on-accent': token('on-accent'),
        live: token('live'),
        link: token('link'),
        sidebar: token('sidebar-bg'),
        'sidebar-fg': token('sidebar-fg'),
        'sidebar-fg-strong': token('sidebar-fg-strong'),
        'sidebar-fg-muted': token('sidebar-fg-muted'),
        'sidebar-border': token('sidebar-border'),
        'sidebar-hover': token('sidebar-hover'),
        'sidebar-active': token('sidebar-active'),
        topbar: token('topbar-bg'),
        hover: token('hover'),
        pressed: token('pressed'),
        selected: token('selected'),
        overlay: token('overlay'),
        skeleton: token('skeleton'),
        // Status families: bg / fg / border
        success: { bg: token('success-bg'), fg: token('success-fg'), border: token('success-border') },
        warning: { bg: token('warning-bg'), fg: token('warning-fg'), border: token('warning-border') },
        danger: { DEFAULT: token('error'), bg: token('danger-bg'), fg: token('danger-fg'), border: token('danger-border') },
        info: { bg: token('info-bg'), fg: token('info-fg'), border: token('info-border') },
        neutral: { bg: token('neutral-bg'), fg: token('neutral-fg'), border: token('neutral-border') }
      },
      ringColor: { focus: token('focus-ring') },
      fontFamily: {
        sans: ['Inter', 'Source Sans 3', 'system-ui', 'sans-serif'],
        mono: ['IBM Plex Mono', 'ui-monospace', 'Menlo', 'monospace']
      },
      boxShadow: {
        card: 'var(--nq-shadow-card)',
        drawer: 'var(--nq-shadow-drawer)'
      }
    }
  },
  plugins: []
}
