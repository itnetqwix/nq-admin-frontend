/** Quiet grid used on the login panel and the sidebar brand. Not applied to data rows. */
export function GridBg({ className = '' }) {
  return (
    <div
      aria-hidden
      className={`pointer-events-none absolute inset-0 ${className}`}
      style={{
        backgroundImage:
          'linear-gradient(to right, color-mix(in srgb, var(--nq-sidebar-fg-strong) 7%, transparent) 1px, transparent 1px), linear-gradient(to bottom, color-mix(in srgb, var(--nq-sidebar-fg-strong) 7%, transparent) 1px, transparent 1px)',
        backgroundSize: '28px 28px',
        maskImage: 'radial-gradient(ellipse at top, black, transparent 70%)'
      }}
    />
  )
}
