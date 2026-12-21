import { formatMinor } from 'src/utils/format'
import { cn } from 'src/lib/cn'

const TONES = { in: 'text-success-fg', out: 'text-danger-fg', risk: 'text-warning-fg' }

/**
 * Money from the API (minor units) in tabular figures so columns of amounts line up.
 * `tone` colours direction only where it carries meaning (money in/out), never decoratively.
 */
export default function Money({ minor, currency = 'USD', compact = false, signed = false, tone, className }) {
  return <span className={cn('whitespace-nowrap tabular-nums', TONES[tone], className)}>{formatMinor(minor, { currency, compact, signed })}</span>
}
