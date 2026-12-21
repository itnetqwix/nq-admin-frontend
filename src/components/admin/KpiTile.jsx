import NextLink from 'next/link'
import { ops } from 'src/styles/opsSurface'
import { deltaTone } from 'src/utils/format'
import MiniSparkline from 'src/components/admin/MiniSparkline'
import { Skeleton } from 'src/components/ui/skeleton'
import { cn } from 'src/lib/cn'

const DELTA_CLASS = { success: 'text-success-fg', danger: 'text-danger-fg', neutral: 'text-muted' }

/**
 * Headline number with a change-vs-previous-period line, an optional sparkline and an optional
 * drill-down link. `deltaLabel` is pre-formatted by the caller (percent for amounts, points for
 * rates); `delta` is the raw ratio used only to colour it.
 */
export default function KpiTile({ label, value, deltaLabel, delta, higherIsBetter = true, hint, series, href, loading = false, tone }) {
  const colorKey = deltaTone(delta, { higherIsBetter })
  const body = (
    <div
      className={cn(
        'h-full rounded-xl border border-border bg-surface p-4 shadow-card transition',
        href && 'hover:-translate-y-px hover:bg-surface-soft'
      )}
    >
      <p className='m-0 font-mono text-[11px] uppercase tracking-[0.06em] text-muted'>{label}</p>
      {loading ? (
        <Skeleton className='mt-1 h-11 w-3/5' />
      ) : (
        <p
          className={cn('m-0 mt-1 text-[28px] font-semibold leading-[1.05] tracking-[-0.4px] tabular-nums md:text-[34px]', tone === 'danger' ? 'text-danger' : 'text-foreground')}
          style={{ fontFamily: ops.scoreboard }}
        >
          {value}
        </p>
      )}
      <div className='mt-2 flex min-h-[22px] items-center justify-between gap-2'>
        <p className={cn('m-0 text-xs', deltaLabel ? cn('font-semibold', DELTA_CLASS[colorKey]) : 'text-muted')}>
          {deltaLabel ? `${deltaLabel} vs previous` : hint || ''}
        </p>
        {series?.length > 1 ? <MiniSparkline values={series} color={ops.accent} /> : null}
      </div>
    </div>
  )
  return href ? (
    <NextLink href={href} className='block h-full text-inherit no-underline'>
      {body}
    </NextLink>
  ) : (
    body
  )
}
