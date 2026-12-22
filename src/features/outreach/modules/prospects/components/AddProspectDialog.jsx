import { useState } from 'react'
import { Button } from 'src/components/ui/button'
import { Input } from 'src/components/ui/input'
import { Dialog, DialogContent, DialogTitle } from 'src/components/ui/dialog'
import { cn } from 'src/lib/cn'
import { selectCls } from 'src/features/outreach/components'
import { CHANNELS, CHANNEL_LABEL } from 'src/features/outreach/lib'
import { useAddProspect } from '../hooks'
import { Label } from './FormBits'

export default function AddProspectDialog({ open, onClose }) {
  const { submit, pending } = useAddProspect(onClose)
  const [f, setF] = useState({ name: '', channel: 'instagram', handle: '', followers: '', url: '' })
  const set = k => e => setF(s => ({ ...s, [k]: e.target.value }))
  return (
    <Dialog open={open} onOpenChange={o => !o && onClose()}>
      <DialogContent>
        <DialogTitle>Add a prospect</DialogTitle>
        <Label>Name</Label>
        <Input value={f.name} onChange={set('name')} placeholder='Name' />
        <Label>Channel</Label>
        <select className={cn(selectCls, 'w-full')} value={f.channel} onChange={set('channel')}>
          {CHANNELS.map(c => <option key={c} value={c}>{CHANNEL_LABEL[c]}</option>)}
        </select>
        <Label>Handle</Label>
        <Input value={f.handle} onChange={set('handle')} placeholder='@handle (Instagram or creator)' />
        <Label>Followers</Label>
        <Input type='number' value={f.followers} onChange={set('followers')} placeholder='Followers (from their public profile)' />
        <Label>Page</Label>
        <Input value={f.url} onChange={set('url')} placeholder='Advertise or contact page URL (optional)' />
        <p className='mt-3 text-xs text-muted'>Instagram pages and creators are contacted by a person, never by automation. Add an email contact later only if it is printed on their own site.</p>
        <div className='mt-4 flex gap-2'>
          <Button onClick={() => submit(f)} disabled={pending}>Add</Button>
          <Button variant='outline' onClick={onClose}>Cancel</Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
