import { useState } from 'react'
import { Button } from 'src/components/ui/button'
import { Input } from 'src/components/ui/input'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from 'src/components/ui/dialog'
import { useSavePlacement } from '../hooks'

const STATUSES = ['quoted', 'approved', 'booked', 'live', 'done', 'rejected']
const SELECT =
  'h-9 w-full rounded-md border border-border bg-card px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40'

export default function PlacementDialog({ p, onClose }) {
  const [status, setStatus] = useState(p.status)
  const [proof, setProof] = useState(Boolean(p.proofReceived))
  const [paidLabel, setPaidLabel] = useState(Boolean(p.labelledPaid))
  const [r, setR] = useState({ spend: p.spend ?? '', clicks: p.clicks ?? '', signups: p.signups ?? '', bookings: p.bookings ?? '' })
  const { submit, pending } = useSavePlacement(p, onClose)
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
          <Button disabled={pending} onClick={() => submit({ status, proof, paidLabel, r })}>Save</Button>
          <Button variant='outline' onClick={onClose}>Cancel</Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
