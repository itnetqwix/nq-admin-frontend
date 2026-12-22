import { Chip } from 'src/features/outreach/components'
import { money } from 'src/features/outreach/lib'

/** Top quotes by cost per 1,000 reach (only ones with proof). `ranked` is already sorted. */
export default function BestValue({ ranked }) {
  return (
    <div className='mb-4 rounded-xl border border-border bg-card p-4'>
      <h3 className='mb-2 text-sm font-semibold'>Best value so far (cost per 1,000 reach, with proof)</h3>
      {ranked.slice(0, 5).map((p, i) => (
        <div key={p._id} className='flex items-center justify-between gap-2 border-b border-border py-2 last:border-0'>
          <div>
            <div className='text-sm font-medium'>{i + 1}. {p.outletName}</div>
            <div className='text-xs text-muted'>{money(p.quotedPrice)} for {Number(p.claimedReach).toLocaleString()} claimed reach</div>
          </div>
          <Chip tone='success'>{`${money(p.cpm)} per 1,000`}</Chip>
        </div>
      ))}
    </div>
  )
}
