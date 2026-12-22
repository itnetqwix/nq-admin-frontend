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
import { Chip, Empty, fmtDate, notify, notifyError } from '../ui'

const OPT_OUT = ['unsubscribe', 'scam_or_fee_request']
const INTERESTED = ['interested', 'send_kit', 'interview_request', 'photo_request', 'pricing_question', 'safety_question']
const FILTERS = {
  action: r => !r.handledAt,
  interested: r => INTERESTED.includes(r.category),
  rate_card: r => r.category === 'rate_card',
  declined: r => r.category === 'declined',
  optout: r => OPT_OUT.includes(r.category),
  all: () => true
}
const LABELS = { action: 'Needs action', interested: 'Interested', rate_card: 'Rate card', declined: 'Declined', optout: 'Opt-out and scam', all: 'All' }
const AREA =
  'w-full rounded-md border border-border bg-card px-3 py-2 text-sm text-foreground placeholder:text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40'
const catTone = c => (OPT_OUT.includes(c) ? 'danger' : 'neutral')

function LogReplyDialog({ open, onClose }) {
  const outlets = useOutreachQuery('/outlets', { enabled: open })
  const [outletId, setOutletId] = useState('')
  const [from, setFrom] = useState('')
  const [text, setText] = useState('')
  const log = useOutreachMutation({
    onSuccess: r => {
      notify(`Labelled: ${String(r.category).replace(/_/g, ' ')}`)
      setText('')
      onClose()
    },
    onError: notifyError
  })
  const list = Array.isArray(outlets.data) ? outlets.data : []
  const chosen = outletId || list[0]?._id || ''
  return (
    <Dialog open={open} onOpenChange={o => !o && onClose()}>
      <DialogContent>
        <DialogTitle>Log a reply</DialogTitle>
        <DialogDescription>Until Gmail is connected (Phase 1b), paste replies here, from email or from Instagram.</DialogDescription>
        <label className='mb-1 mt-3 block text-xs font-medium text-muted' htmlFor='lr-prospect'>Prospect</label>
        <select id='lr-prospect' className={cn(AREA, 'h-9 py-0')} value={chosen} onChange={e => setOutletId(e.target.value)}>
          {list.map(o => (
            <option key={o._id} value={o._id}>{o.name}</option>
          ))}
        </select>
        <label className='mb-1 mt-3 block text-xs font-medium text-muted' htmlFor='lr-from'>From</label>
        <Input id='lr-from' placeholder='From (name <email> or @handle)' value={from} onChange={e => setFrom(e.target.value)} />
        <label className='mb-1 mt-3 block text-xs font-medium text-muted' htmlFor='lr-text'>Reply</label>
        <textarea id='lr-text' rows={6} className={AREA} placeholder='Paste the reply here' value={text} onChange={e => setText(e.target.value)} />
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

function Inbox() {
  const [tab, setTab] = useState('action')
  const [selId, setSelId] = useState(null)
  const [logOpen, setLogOpen] = useState(false)
  const q = useOutreachQuery('/replies')
  const handled = useOutreachMutation({ onError: notifyError })

  if (q.isLoading) return <AdminLoadingState message='Loading replies…' />
  if (q.error) return <AdminEmptyState title='Could not load the inbox' description={q.error.message} actionLabel='Try again' onAction={() => q.refetch()} />
  const rows = Array.isArray(q.data) ? q.data : []
  const shown = rows.filter(FILTERS[tab])
  const cur = shown.find(r => r._id === selId) || shown[0]

  return (
    <>
      <div className='mb-3 flex flex-wrap items-center justify-between gap-2'>
        <div className='flex flex-wrap gap-1 rounded-lg bg-hover p-1'>
          {Object.entries(LABELS).map(([k, l]) => (
            <button
              key={k}
              type='button'
              onClick={() => { setTab(k); setSelId(null) }}
              className={cn('rounded-md px-3 py-1.5 text-sm', tab === k ? 'bg-card font-medium text-foreground shadow-card' : 'text-muted hover:text-foreground')}
            >
              {l} <span className='ml-1 text-xs text-muted'>{rows.filter(FILTERS[k]).length}</span>
            </button>
          ))}
        </div>
        <Button onClick={() => setLogOpen(true)}>Log a reply</Button>
      </div>
      <p className='mb-3 text-xs text-muted'>
        Every reply from every channel, labelled by the AI and by rule. Opt-outs are caught by rule and suppressed at once.
      </p>
      <div className='grid gap-3 lg:grid-cols-[280px_minmax(0,1fr)_280px]'>
        <div className='max-h-[70vh] overflow-y-auto rounded-xl border border-border bg-card'>
          {shown.length ? (
            shown.map(r => (
              <button
                key={r._id}
                type='button'
                onClick={() => setSelId(r._id)}
                className={cn('block w-full border-b border-border px-3 py-2 text-left last:border-0 hover:bg-hover', cur?._id === r._id && 'bg-hover')}
              >
                <div className={cn('text-sm', r.handledAt ? 'font-normal' : 'font-semibold')}>{r.outletName || 'outlet'}</div>
                <div className='mb-1 line-clamp-2 text-xs text-muted'>{r.summary || r.category}</div>
                <Chip tone={catTone(r.category)}>{r.category}</Chip>
              </button>
            ))
          ) : (
            <p className='p-3 text-sm text-muted'>No replies in this view.</p>
          )}
        </div>
        <div className='min-h-[200px] rounded-xl border border-border bg-card p-4'>
          {cur ? (
            <>
              <h3 className='text-sm font-semibold'>{cur.outletName || 'outlet'}</h3>
              <p className='text-xs text-muted'>{fmtDate(cur.receivedAt)} · from {cur.from}</p>
              <div className='mt-3 whitespace-pre-wrap break-words text-sm'>{cur.text}</div>
            </>
          ) : (
            <p className='text-sm text-muted'>Select a reply.</p>
          )}
        </div>
        <div className='rounded-xl border border-border bg-card p-4'>
          {cur ? (
            <>
              <h3 className='mb-2 text-sm font-semibold'>AI read of this reply</h3>
              <div className='flex flex-wrap gap-1'>
                <Chip tone={catTone(cur.category)}>{cur.category}</Chip>
                {cur.viaRule ? <Chip tone='neutral'>by rule</Chip> : null}
              </div>
              <p className='mt-3 break-words text-sm'>{cur.summary}</p>
              <p className='mt-2 break-words text-sm'><b>Suggested: </b>{cur.suggestedAction}</p>
              <p className='mt-2 text-xs text-muted'>A person writes and sends the answer.</p>
              <div className='mt-3 flex flex-wrap items-center gap-2'>
                {cur.outletId ? (
                  <Button size='sm' variant='outline' asChild>
                    <Link href={`/apps/outreach/prospects/${cur.outletId}`}>Open prospect</Link>
                  </Button>
                ) : null}
                {cur.handledAt ? (
                  <span className='text-xs text-muted'>Handled by {cur.handledBy}</span>
                ) : (
                  <Button
                    size='sm'
                    disabled={handled.isPending}
                    onClick={() => handled.mutate({ method: 'POST', path: `/replies/${cur._id}/handled`, body: {} })}
                  >
                    Mark handled
                  </Button>
                )}
              </div>
            </>
          ) : (
            <Empty title='Nothing selected' description='Pick a reply on the left.' />
          )}
        </div>
      </div>
      <LogReplyDialog open={logOpen} onClose={() => setLogOpen(false)} />
    </>
  )
}

export default function InboxScreen() {
  return (
    <OutreachShell title='Inbox' subtitle='Replies from every channel, labelled and ready for a person to answer.'>
      <Inbox />
    </OutreachShell>
  )
}
