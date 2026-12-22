import { useState } from 'react'
import Link from 'next/link'
import { AdminLoadingState } from 'src/components/admin/AdminLoadingState'
import AdminEmptyState from 'src/components/admin/AdminEmptyState'
import { Button } from 'src/components/ui/button'
import { Input } from 'src/components/ui/input'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from 'src/components/ui/dialog'
import { cn } from 'src/lib/cn'
import OutreachShell from '../OutreachShell'
import { useOutreachUser } from '../OutreachGate'
import { useOutreachMutation, useOutreachQuery } from '../outreachApi'
import { Chip, Empty, money, notify, notifyError } from '../ui'

const STATUSES = ['quoted', 'approved', 'booked', 'live', 'done', 'rejected']
const SELECT =
  'h-9 w-full rounded-md border border-border bg-card px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40'
const num = v => (v === '' || v == null ? undefined : Number(v))

function PlacementDialog({ p, onClose }) {
  const [status, setStatus] = useState(p.status)
  const [proof, setProof] = useState(Boolean(p.proofReceived))
  const [paidLabel, setPaidLabel] = useState(Boolean(p.labelledPaid))
  const [r, setR] = useState({ spend: p.spend ?? '', clicks: p.clicks ?? '', signups: p.signups ?? '', bookings: p.bookings ?? '' })
  const save = useOutreachMutation({
    onSuccess: () => { notify('Saved.'); onClose() },
    onError: notifyError
  })
  const field = (k, label) => (
    <div>
      <label className='mb-1 block text-xs font-medium text-muted' htmlFor={`pl-${k}`}>{label}</label>
      <Input id={`pl-${k}`} type='number' value={r[k]} onChange={e => setR({ ...r, [k]: e.target.value })} />
    </div>
  )
  return (
    <Dialog open onOpenChange={o => !o && onClose()}>
      <DialogContent>
        <DialogTitle>{p.outletName}</DialogTitle>
        <DialogDescription>Only quotes with proof of reach and a paid label can be booked.</DialogDescription>
        <label className='mb-1 mt-3 block text-xs font-medium text-muted' htmlFor='pl-status'>Status</label>
        <select id='pl-status' className={SELECT} value={status} onChange={e => setStatus(e.target.value)}>
          {STATUSES.map(s => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
        <label className='mt-3 flex items-center gap-2 text-sm'>
          <input type='checkbox' checked={proof} onChange={e => setProof(e.target.checked)} /> Proof of reach received (screenshot or media kit figures)
        </label>
        <label className='mt-2 flex items-center gap-2 text-sm'>
          <input type='checkbox' checked={paidLabel} onChange={e => setPaidLabel(e.target.checked)} /> Confirmed the post is labelled paid (#ad or Paid partnership)
        </label>
        <h3 className='mb-2 mt-4 text-sm font-semibold'>Results</h3>
        <div className='grid grid-cols-2 gap-2'>
          {field('spend', 'Spend')}
          {field('clicks', 'Clicks')}
          {field('signups', 'Sign-ups')}
          {field('bookings', 'Bookings')}
        </div>
        <p className='mt-2 text-xs text-muted'>Use the tracked link so clicks can be counted.</p>
        <div className='mt-4 flex gap-2'>
          <Button
            disabled={save.isPending}
            onClick={() =>
              save.mutate({
                method: 'PATCH',
                path: `/placements/${p._id}`,
                body: { status, proofReceived: proof, labelledPaid: paidLabel, spend: num(r.spend), clicks: num(r.clicks), signups: num(r.signups), bookings: num(r.bookings) }
              })
            }
          >
            Save
          </Button>
          <Button variant='outline' onClick={onClose}>Cancel</Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}

function Paid() {
  const { can } = useOutreachUser()
  const [editing, setEditing] = useState(null)
  const q = useOutreachQuery('/placements')
  if (q.isLoading) return <AdminLoadingState message='Loading placements…' />
  if (q.error) return <AdminEmptyState title='Could not load placements' description={q.error.message} actionLabel='Try again' onAction={() => q.refetch()} />
  const rows = Array.isArray(q.data) ? q.data : []
  const ranked = rows.filter(p => p.cpm != null && p.proofReceived).sort((a, b) => a.cpm - b.cpm)
  return (
    <>
      <div className='mb-3 rounded-lg border border-warning-border bg-warning-bg px-3 py-2 text-sm text-warning-fg'>
        The test budget is not set yet. Phil sets it before anything is booked.
      </div>
      {ranked.length ? (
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
      ) : null}
      {rows.length ? (
        <div className='overflow-x-auto rounded-xl border border-border bg-card'>
          <table className='w-full text-left text-sm'>
            <thead className='border-b border-border text-xs text-muted'>
              <tr>
                {['Outlet', 'Kind', 'Quote', 'Reach', 'Per 1,000', 'Proof', 'Paid label', 'Status', ''].map(h => (
                  <th key={h} className={cn('px-3 py-2 font-medium')}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map(p => (
                <tr key={p._id} className='border-b border-border last:border-0'>
                  <td className='px-3 py-2'>{p.outletName}</td>
                  <td className='px-3 py-2'>{p.kind}</td>
                  <td className='px-3 py-2'>{money(p.quotedPrice)}</td>
                  <td className='px-3 py-2'>{p.claimedReach ? Number(p.claimedReach).toLocaleString() : ''}</td>
                  <td className='px-3 py-2'>{p.cpm != null ? money(p.cpm) : ''}</td>
                  <td className='px-3 py-2'><Chip tone={p.proofReceived ? 'success' : 'warning'}>{p.proofReceived ? 'seen' : 'not yet'}</Chip></td>
                  <td className='px-3 py-2'><Chip tone={p.labelledPaid ? 'success' : 'warning'}>{p.labelledPaid ? 'confirmed' : 'not yet'}</Chip></td>
                  <td className='px-3 py-2'><Chip status={p.status}>{p.status}</Chip></td>
                  <td className='px-3 py-2 text-right'>
                    {can('approver') ? <Button size='sm' variant='outline' onClick={() => setEditing(p)}>Update</Button> : null}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div>
          <Empty title='No quotes yet.' description='When an outlet sends a rate card, open the prospect and choose Save rate card.' />
          <div className='mt-2 text-center'>
            <Button variant='outline' asChild><Link href='/apps/outreach/prospects'>Go to Prospects</Link></Button>
          </div>
        </div>
      )}
      {editing ? <PlacementDialog key={editing._id} p={editing} onClose={() => setEditing(null)} /> : null}
    </>
  )
}

export default function PaidScreen() {
  return (
    <OutreachShell title='Paid placements' subtitle='Quotes, bookings and results. Only quotes with proof of reach and a paid label can be booked.'>
      <Paid />
    </OutreachShell>
  )
}
