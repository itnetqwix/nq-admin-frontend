import { cva } from 'class-variance-authority'
import { cn } from 'src/lib/cn'

const badgeVariants = cva(
  'inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-semibold',
  {
    variants: {
      variant: {
        default: 'border-border bg-white/5 text-body',
        accent: 'border-accent/40 bg-accent/15 text-accent',
        live: 'border-live/40 bg-live/15 text-live'
      }
    },
    defaultVariants: { variant: 'default' }
  }
)

export function Badge({ className, variant, ...props }) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />
}
