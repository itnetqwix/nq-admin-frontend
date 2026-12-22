import Link from 'next/link'
import { Button } from 'src/components/ui/button'
import { Card } from 'src/components/ui/card'
import OutreachShell from '../OutreachShell'
import { useOutreachQuery } from '../outreachApi'
import { Chip, Empty } from '../ui'

/** Server links look like '#/outlet/ID'; turn them into admin routes. */
export const toAdminHref = href => {
  const h = String(href || '')
  if (h.startsWith('#/outlet/')) return `/apps/outreach/prospects/${encodeURIComponent(h.slice(9))}`
  if (h.startsWith('#/draft/')) return `/apps/outreach/review/${encodeURIComponent(h.slice(8))}`
  if (h.startsWith('#/inbox')) return '/apps/outreach/inbox'
  if (h.startsWith('#/')) return `/apps/outreach/${h.slice(2).split('/')[0]}`
  return null
}

export default function TodayScreen() {
  const today = useOutreachQuery('/today')
  const cfg = useOutreachQuery('/config')
  const stats = useOutreachQuery('/stats')
  const t = today.data
  const c = cfg.data
  const s = stats.data
  const sub = t ? `${t.date}${t.planDay >= 1 ? ` · run plan day ${t.planDay}` : t.nextPlanDay ? ` · run plan starts ${t.nextPlanDay.date}` : ''}` : 'What needs a person today'

  return (
    <OutreachShell
      title='Today'
      subtitle={sub}
      actions={
        <Button variant='outline' size='sm' asChild>
          <Link href='/apps/outreach/playbook'>Open the plan</Link>
        </Button>
      }
    >
      {today.isError || cfg.isError || stats.isError ? <p className='text-sm text-danger-fg'>{(today.error || cfg.error || stats.error).message}</p> : null}
      {t && c && s ? <Body t={t} c={c} s={s} /> : <p className='text-sm text-muted'>Loading…</p>}
    </OutreachShell>
  )
}

function Body({ t, c, s }) {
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
        {cards.map(([l, v]) => (
          <Card key={l} className='p-4'>
            <div className='text-2xl font-semibold'>{v}</div>
            <div className='text-xs text-muted'>{l}</div>
          </Card>
        ))}
        <Card className='p-4'>
          <div className='text-xs text-muted'>Daily pitch limit</div>
          <div className='mt-3 h-2 overflow-hidden rounded-full bg-surface-soft'>
            <div className='h-full bg-primary' style={{ width: `${pct}%` }} />
          </div>
        </Card>
      </div>
      {total === 0 ? <Empty title='Nothing needs you right now.' description='Add prospects, or open the plan to see what is next.' /> : null}
      {t.groups
        .filter(g => g.items.length || g.key === 'plan')
        .map(g => (
          <Card key={g.key || g.title} className='p-4'>
            <div className='mb-2 flex flex-wrap items-baseline justify-between gap-2'>
              <h3 className='text-sm font-semibold'>
                {g.title} <span className='text-muted'>{g.items.length}</span>
              </h3>
              <span className='text-xs text-muted'>{g.hint}</span>
            </div>
            {g.items.length ? (
              g.items.map((i, idx) => {
                const href = toAdminHref(i.href)
                const missing = i.missing || []
                return (
                  <div key={`${i.name}-${idx}`} className='flex items-center justify-between gap-3 border-t border-border py-2'>
                    <div className='flex min-w-0 flex-wrap items-center gap-2'>
                      <b className='text-sm'>{i.name}</b>
                      <span className='text-sm text-muted'>{i.detail || ''}</span>
                      {i.tag ? <Chip status={i.tag}>{i.tag}</Chip> : null}
                      {missing.map(m => <Chip key={m} tone='warning'>{`needs ${m}`}</Chip>)}
                    </div>
                    {href ? (
                      <Button size='sm' variant='outline' asChild>
                        <Link href={href}>{missing.length ? 'Fix' : 'Open'}</Link>
                      </Button>
                    ) : null}
                  </div>
                )
              })
            ) : (
              <p className='text-sm text-muted'>Nothing here.</p>
            )}
          </Card>
        ))}
    </div>
  )
}

const Banner = ({ children }) => <div className='rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-sm text-amber-300'>{children}</div>
