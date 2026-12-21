import { Spinner } from 'src/components/ui/spinner'
import { cn } from 'src/lib/cn'

/** Shared admin button: sentence case, flat. `variant` is 'outlined' (default) or 'contained'. */
export default function AdminButton({ variant = 'outlined', loading = false, children, disabled, startIcon, className, type = 'button', ...props }) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={cn(
        'inline-flex min-h-8 items-center justify-center gap-1.5 whitespace-nowrap rounded-md border px-3 py-1 text-[13px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus disabled:pointer-events-none disabled:opacity-50',
        variant === 'contained'
          ? 'border-accent bg-accent text-on-accent hover:brightness-110'
          : 'border-border bg-surface text-foreground hover:border-muted hover:bg-surface-soft',
        className
      )}
      {...props}
    >
      {loading ? <Spinner size={14} /> : startIcon}
      {children}
    </button>
  )
}
