import { cn } from 'src/lib/cn'

/** Indeterminate loading ring. Inherits its colour from the text colour unless a class overrides it. */
export function Spinner({ size = 18, className, label }) {
  return (
    <span
      role={label ? 'status' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={cn('inline-block shrink-0 animate-spin rounded-full border-2 border-current border-t-transparent motion-reduce:animate-none', className)}
      style={{ width: size, height: size }}
    />
  )
}
