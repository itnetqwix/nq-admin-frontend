import { useRouter } from 'next/router'
import OutreachShell from '../OutreachShell'
import { useOutreachQuery } from '../outreachApi'
import { Chip, Empty, fmtDate, words } from '../ui'
import AdminLoadingState from 'src/components/admin/AdminLoadingState'
import { Button } from 'src/components/ui/button'

const FUNNEL = [['enrolled', 'Enrolled'], ['contacted', 'Contacted'], ['replied', 'Replied'], ['rateCard', 'Rate card'], ['won', 'Booked or live']]

export default function CampaignsScreen() {
  const router = useRouter()
  const goProspects = () => router.push('/apps/outreach/prospects')
  return (
    <OutreachShell
      title='Campaigns'
      subtitle='Groups of prospects that follow the same sequence. Select prospects, then Add to campaign.'
      actions={<Button onClick={goProspects}>Pick prospects</Button>}
    >
      <Body onGo={goProspects} />
    </OutreachShell>
  )
}

function Body({ onGo }) {
  const q = useOutreachQuery('/campaigns')
  if (q.isLoading) return <AdminLoadingState message='Loading campaigns…' />
  if (q.error) return <Empty title='Could not load campaigns' description={q.error.message} actionLabel='Try again' onAction={() => q.refetch()} />
  const cs = Array.isArray(q.data) ? q.data : []
  if (!cs.length) return <Empty title='No campaigns yet.' description='Go to Prospects, tick the outlets you want, then choose Add to campaign.' actionLabel='Go to Prospects' onAction={onGo} />
  return (
    <div className='space-y-3'>
      {cs.map(c => (
        <div key={c._id} className='rounded-lg border border-border bg-card p-4'>
          <div className='flex flex-wrap items-center justify-between gap-2'>
            <h3 className='flex items-center gap-2 text-base font-semibold'>{c.name} <Chip tone='neutral'>{words(c.goal)}</Chip></h3>
            <span className='text-xs text-muted'>{`by ${c.createdBy} · ${fmtDate(c.createdAt)}`}</span>
          </div>
          <div className='mt-3 flex flex-wrap items-center gap-2 text-xs'>
            {(c.steps || []).map((s, i) => (
              <span key={i} className='flex items-center gap-2'>
                {i ? <span className='text-muted'>then</span> : null}
                <span className='rounded-md border border-border bg-surface-soft px-2 py-1'>{`Template ${s.template}, day ${s.afterDays}`}</span>
              </span>
            ))}
          </div>
          <div className='mt-4 grid grid-cols-2 gap-3 sm:grid-cols-5'>
            {FUNNEL.map(([k, l]) => (
              <div key={k} className='rounded-md bg-surface-soft p-3'>
                <div className='text-lg font-semibold'>{c.funnel?.[k] ?? 0}</div>
                <div className='text-xs text-muted'>{l}</div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}
