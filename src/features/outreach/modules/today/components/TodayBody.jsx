import { Card } from 'src/components/ui/card'
import { Empty, ProgressBar, StatCard } from 'src/features/outreach/components'
import Banner from './Banner'
import TodayGroup from './TodayGroup'

/** Banners, headline numbers and the groups of work. `t` today, `c` config, `s` stats. */
export default function TodayBody({ t, c, s }) {
  const open = c.gates.quotes && c.gates.safety && c.gates.refund
  const total = t.groups.reduce((n, x) => n + x.items.length, 0)
  const pct = Math.min(100, Math.round((s.sentToday / Math.max(1, s.maxPerDay)) * 100))
  const cards = [
    ['New pitches today', `${s.sentToday} / ${s.maxPerDay}`],
    ['To review', s.drafts.awaiting + s.drafts.blocked],
    ['Replies waiting', s.openReplies],
    ['Prospects', s.total]
  ]
  return (
    <div className='grid gap-4'>
      {!open ? <Banner>Sending is locked until Phil approves quotes, safety wording and refund wording. You can still research, draft and review.</Banner> : null}
      {c.emailDriver === 'dry-run' ? <Banner>Email is in dry-run: nothing is really sent yet.</Banner> : null}
      <div className='grid grid-cols-2 gap-3 lg:grid-cols-5'>
        {cards.map(([label, value]) => <StatCard key={label} label={label} value={value} />)}
        <Card className='p-4'>
          <div className='text-xs text-muted'>Daily pitch limit</div>
          <ProgressBar className='mt-3' pct={pct} />
        </Card>
      </div>
      {total === 0 ? <Empty title='Nothing needs you right now.' description='Add prospects, or open the plan to see what is next.' /> : null}
      {t.groups
        .filter(g => g.items.length || g.key === 'plan')
        .map(g => <TodayGroup key={g.key || g.title} group={g} />)}
    </div>
  )
}
