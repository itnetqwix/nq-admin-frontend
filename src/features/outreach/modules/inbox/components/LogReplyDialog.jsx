import { useState } from 'react'
import { Button } from 'src/components/ui/button'
import { Input } from 'src/components/ui/input'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from 'src/components/ui/dialog'
import { cn } from 'src/lib/cn'
import { useOutreachQuery } from 'src/features/outreach/api'
import { areaCls } from 'src/features/outreach/components'
import { useLogReply } from '../hooks'

export default function LogReplyDialog({ open, onClose }) {
  const outlets = useOutreachQuery('/outlets', { enabled: open })
  const [outletId, setOutletId] = useState('')
  const [from, setFrom] = useState('')
  const [text, setText] = useState('')
  const log = useLogReply(() => {
    setText('')
    onClose()
  })
  const list = Array.isArray(outlets.data) ? outlets.data : []
  const chosen = outletId || list[0]?._id || ''
  return (
    <Dialog open={open} onOpenChange={o => !o && onClose()}>
      <DialogContent>
        <DialogTitle>Log a reply</DialogTitle>
        <DialogDescription>Until Gmail is connected (Phase 1b), paste replies here, from email or from Instagram.</DialogDescription>
        <label className='mb-1 mt-3 block text-xs font-medium text-muted' htmlFor='lr-prospect'>Prospect</label>
        <select id='lr-prospect' className={cn(areaCls, 'h-9 py-0')} value={chosen} onChange={e => setOutletId(e.target.value)}>
          {list.map(o => (
            <option key={o._id} value={o._id}>{o.name}</option>
          ))}
        </select>
        <label className='mb-1 mt-3 block text-xs font-medium text-muted' htmlFor='lr-from'>From</label>
        <Input id='lr-from' placeholder='From (name <email> or @handle)' value={from} onChange={e => setFrom(e.target.value)} />
        <label className='mb-1 mt-3 block text-xs font-medium text-muted' htmlFor='lr-text'>Reply</label>
        <textarea id='lr-text' rows={6} className={areaCls} placeholder='Paste the reply here' value={text} onChange={e => setText(e.target.value)} />
        <div className='mt-4 flex gap-2'>
          <Button disabled={log.isPending || !chosen} onClick={() => log.mutate({ method: 'POST', path: '/replies', body: { outletId: chosen, from, text } })}>
            Triage reply
          </Button>
          <Button variant='outline' onClick={onClose}>Cancel</Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
