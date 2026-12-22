import { Card } from 'src/components/ui/card'
import OutreachShell from '../OutreachShell'
import { useOutreachQuery } from '../outreachApi'
import { CHANNEL_LABEL } from '../ui'

const th = 'px-3 py-2 text-left text-xs font-medium text-muted'
const td = 'px-3 py-2 text-sm'

export default function ResultsScreen() {
  const res = useOutreachQuery('/results')
  const camps = useOutreachQuery('/campaigns')
  const pl = useOutreachQuery('/placements')
  const err = res.error || camps.error || pl.error
  const r = res.data
  const placements = pl.data || []
  const max = r ? Math.max(1, ...r.byChannel.map(x => x.outlets)) : 1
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
            {cards.map(([l, v]) => (
              <Card key={l} className='p-4'>
                <div className='text-2xl font-semibold'>{v}</div>
                <div className='text-xs text-muted'>{l}</div>
              </Card>
            ))}
          </div>
          <Card className='p-4'>
            <h3 className='mb-2 text-sm font-semibold'>By channel</h3>
            {r.byChannel.length ? (
              <div className='overflow-x-auto'>
                <table className='w-full'>
                  <thead><tr>{['Channel', 'Prospects', 'Contacted', 'Replied', 'Booked or live', ''].map(h => <th key={h} className={th}>{h}</th>)}</tr></thead>
                  <tbody>
                    {r.byChannel.map(x => (
                      <tr key={x.channel} className='border-t border-border'>
                        <td className={td}>{CHANNEL_LABEL[x.channel] || x.channel}</td>
                        <td className={td}>{x.outlets}</td>
                        <td className={td}>{x.contacted}</td>
                        <td className={td}>{x.replied}</td>
                        <td className={td}>{x.won}</td>
                        <td className={`${td} w-[30%]`}>
                          <div className='h-2 overflow-hidden rounded-full bg-surface-soft'>
                            <div className='h-full bg-primary' style={{ width: `${Math.round((x.contacted / max) * 100)}%` }} />
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : <span className='text-sm text-muted'>No data.</span>}
          </Card>
        </div>
      )}
    </OutreachShell>
  )
}
