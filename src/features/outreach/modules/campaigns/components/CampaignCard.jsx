import { Chip } from 'src/features/outreach/components'
import { fmtDate, words } from 'src/features/outreach/lib'

const FUNNEL = [['enrolled', 'Enrolled'], ['contacted', 'Contacted'], ['replied', 'Replied'], ['rateCard', 'Rate card'], ['won', 'Booked or live']]

/** One campaign: its sequence and a five-step funnel. */
export default function CampaignCard({ c }) {
  return (
    <div className='rounded-lg border border-border bg-card p-4'>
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
  )
}
