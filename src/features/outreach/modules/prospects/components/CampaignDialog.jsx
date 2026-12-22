import { useState } from 'react'
import { Button } from 'src/components/ui/button'
import { Input } from 'src/components/ui/input'
import { Dialog, DialogContent, DialogTitle } from 'src/components/ui/dialog'
import { cn } from 'src/lib/cn'
import { selectCls } from 'src/features/outreach/components'
import { useCreateCampaign } from '../hooks'
import { Label } from './FormBits'
import SequencePreview from './SequencePreview'

const SEQ = { earned: [['A', 0], ['D', 6], ['E', 14]], rate_card: [['G', 0], ['D', 6]], listing: [['M', 0]] }
const GOALS = [['earned', 'Earn a feature (pitch, then 2 follow-ups)'], ['rate_card', 'Ask for a rate card (then 1 follow-up)'], ['listing', 'Directory listing (one message)']]

/** Open whenever `ids` is non-empty. */
export default function CampaignDialog({ ids, onClose, onDone }) {
  const { submit, pending } = useCreateCampaign(ids, onDone)
  const [name, setName] = useState('')
  const [goal, setGoal] = useState('earned')
  return (
    <Dialog open={ids.length > 0} onOpenChange={o => !o && onClose()}>
      <DialogContent>
        <DialogTitle>{`New campaign from ${ids.length} prospects`}</DialogTitle>
        <Label>Name</Label>
        <Input value={name} onChange={e => setName(e.target.value)} placeholder='e.g. Golf magazines, wave 1' />
        <Label>Goal</Label>
        <select className={cn(selectCls, 'w-full')} value={goal} onChange={e => setGoal(e.target.value)}>
          {GOALS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
        <Label>Sequence</Label>
        <SequencePreview steps={SEQ[goal]} />
        <p className='mt-3 text-xs text-muted'>A campaign groups prospects and tracks the funnel. Every email is still drafted, checked by the rules and approved by a person. A reply stops the sequence.</p>
        <div className='mt-4 flex gap-2'>
          <Button onClick={() => submit({ name, goal })} disabled={pending}>Create</Button>
          <Button variant='outline' onClick={onClose}>Cancel</Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
