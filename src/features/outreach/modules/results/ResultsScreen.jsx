import { useOutreachQuery } from 'src/features/outreach/api'
import { StatCard } from 'src/features/outreach/components'
import { OutreachShell } from 'src/features/outreach/shell'
import ChannelBreakdown from './components/ChannelBreakdown'

export default function ResultsScreen() {
  const res = useOutreachQuery('/results')
  const camps = useOutreachQuery('/campaigns')
  const pl = useOutreachQuery('/placements')
  const err = res.error || camps.error || pl.error
  const r = res.data
  const placements = pl.data || []
  const spend = placements.reduce((n, p) => n + (p.spend || 0), 0)
  const cards = [
    ['Campaigns', (camps.data || []).length],
    ['Quotes in', placements.length],
    ['Booked or live', placements.filter(p => ['booked', 'live', 'done'].includes(p.status)).length],
    ['Spend so far', `$${spend.toLocaleString()}`]
  ]
  return (
    <OutreachShell title='Results' subtitle='What is working, by channel. Small numbers early are normal; do not read too much into them.'>
      {err ? <p className='text-sm text-danger-fg'>{err.message}</p> : null}
      {!r ? <p className='text-sm text-muted'>Loading…</p> : (
        <div className='grid gap-4'>
          <div className='grid grid-cols-2 gap-3 lg:grid-cols-4'>
            {cards.map(([label, value]) => <StatCard key={label} label={label} value={value} />)}
          </div>
          <ChannelBreakdown byChannel={r.byChannel} />
        </div>
      )}
    </OutreachShell>
  )
}
