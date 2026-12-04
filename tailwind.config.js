/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: ['./src/**/*.{js,jsx}', './styles/**/*.css'],
  theme: {
    extend: {
      colors: {
        background: 'var(--nq-page-tint, #0B0F19)',
        foreground: 'var(--nq-ink, #F8FAFC)',
        card: 'var(--nq-canvas, #121826)',
        muted: 'var(--nq-mute, #94A3B8)',
        body: 'var(--nq-body, #CBD5E1)',
        border: 'var(--nq-hairline, rgba(255,255,255,0.08))',
        accent: 'var(--nq-accent, #6B8CFF)',
        live: 'var(--nq-live, #10C97A)'
      },
      fontFamily: {
        sans: ['Inter', 'Source Sans 3', 'system-ui', 'sans-serif'],
        mono: ['IBM Plex Mono', 'ui-monospace', 'Menlo', 'monospace']
      },
      boxShadow: {
        card: '0 1px 3px 0 rgba(0, 0, 0, 0.35), 0 1px 2px -1px rgba(0, 0, 0, 0.25)'
      }
    }
  },
  plugins: []
}
