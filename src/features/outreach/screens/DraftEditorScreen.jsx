import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/router'
import { AdminLoadingState } from 'src/components/admin/AdminLoadingState'
import AdminEmptyState from 'src/components/admin/AdminEmptyState'
import { Button } from 'src/components/ui/button'
import { Input } from 'src/components/ui/input'
import OutreachShell from '../OutreachShell'
import { useOutreachUser } from '../OutreachGate'
import { outreachFetch, useOutreachMutation, useOutreachQuery } from '../outreachApi'
import { Chip, fmtDate, notify, notifyError } from '../ui'

const FIELD = 'mb-1 mt-3 block text-xs font-medium text-muted'
const AREA =
  'w-full rounded-md border border-border bg-card px-3 py-2 text-sm text-foreground placeholder:text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 disabled:opacity-60'

function Findings({ findings }) {
  if (!findings.length) return <div className='rounded-lg border border-success-border bg-success-bg px-3 py-2 text-sm text-success-fg'>No rule findings.</div>
  return (
    <div className='grid gap-2'>
      {findings.map((f, i) => (
        <div
          key={i}
          className={`rounded-lg border px-3 py-2 text-sm ${
            f.severity === 'block' ? 'border-danger-border bg-danger-bg text-danger-fg' : 'border-warning-border bg-warning-bg text-warning-fg'
          }`}
        >
          <b>{f.severity === 'block' ? 'Must fix: ' : 'Check: '}</b>
          {f.detail}
        </div>
      ))}
    </div>
  )
}

function Editor({ m }) {
  const { can } = useOutreachUser()
  const sent = m.status === 'sent'
  const isDm = m.template === 'J'
  const [subject, setSubject] = useState(m.subject || '')
  const [body, setBody] = useState(m.body || '')
  const [findings, setFindings] = useState(m.findings || [])
  const [busy, setBusy] = useState(false)
  const timer = useRef(null)
  const first = useRef(true)
  const mutation = useOutreachMutation()

  useEffect(() => {
    if (first.current) {
      first.current = false
      return undefined
    }
    clearTimeout(timer.current)
    timer.current = setTimeout(async () => {
      try {
        const r = await outreachFetch('POST', '/lint', { subject, body })
        setFindings(r.findings || [])
      } catch {}
    }, 350)
    return () => clearTimeout(timer.current)
  }, [subject, body])

  const changed = subject !== (m.subject || '') || body !== (m.body || '')
  const call = (method, path, payload) => mutation.mutateAsync({ method, path, body: payload })
  const save = async () => {
    if (changed) await call('PATCH', `/drafts/${m._id}`, { subject, body })
  }
  const act = async fn => {
    setBusy(true)
    try {
      await fn()
    } catch (e) {
      notifyError(e)
      if (e?.data?.findings) setFindings(e.data.findings)
    } finally {
      setBusy(false)
    }
  }
  const dis = busy || sent

  return (
    <>
      <p className='mb-3 text-sm'>
        <Link href='/apps/outreach/review' className='text-accent hover:underline'>← Review</Link>
        {m.outletId ? (
          <>
            {' · '}
            <Link href={`/apps/outreach/prospects/${m.outletId}`} className='text-accent hover:underline'>{m.outlet ? m.outlet.name : 'outlet'}</Link>
          </>
        ) : null}
      </p>
      <div className='mb-4 flex flex-wrap items-center gap-2'>
        <Chip status={m.status}>{m.status}</Chip>
        {m.aiGenerated ? <Chip tone='neutral'>{`AI draft${m.editedByHuman ? ', edited' : ''}`}</Chip> : null}
        {m.approvedBy ? <span className='text-xs text-muted'>Approved by {m.approvedBy} {fmtDate(m.approvedAt)}</span> : null}
      </div>
      <div className='grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]'>
        <div>
          <span className={FIELD}>To</span>
          <div className='text-sm'>
            {m.toEmail || <span className='text-muted'>{isDm ? 'Instagram DM: copy the text and send by hand' : 'no recipient'}</span>}
          </div>
          <label className={FIELD} htmlFor='draft-subject'>Subject</label>
          <Input id='draft-subject' value={subject} disabled={sent} onChange={e => setSubject(e.target.value)} />
          <label className={FIELD} htmlFor='draft-body'>Body</label>
          <textarea id='draft-body' rows={14} className={AREA} value={body} disabled={sent} onChange={e => setBody(e.target.value)} />
          <p className='mt-2 text-xs text-muted'>Personal line you supplied: {m.personalLine}</p>
          <p className='mt-1 break-all text-xs text-muted'>Tracked link: {m.trackedLink || 'none'}</p>
          <div className='mt-3 flex flex-wrap gap-2'>
            <Button variant='outline' disabled={dis} onClick={() => act(async () => { await save(); notify('Saved and re-checked.') })}>Save edits</Button>
            {can('approver') ? (
              <Button disabled={dis} onClick={() => act(async () => { await save(); await call('POST', `/drafts/${m._id}/approve`, {}); notify('Approved.') })}>Approve</Button>
            ) : null}
            {can('approver') && m.status === 'queued' ? (
              <Button variant='outline' disabled={dis} onClick={() => act(async () => { await call('POST', `/drafts/${m._id}/unqueue`, {}); notify('Removed from the queue.') })}>Remove from queue</Button>
            ) : null}
            {!isDm && can('approver') && m.status === 'approved' ? (
              <Button disabled={dis} onClick={() => act(async () => { await call('POST', `/drafts/${m._id}/queue`, {}); notify('Queued. It sends automatically inside the allowed window.') })}>Queue to send</Button>
            ) : null}
            {isDm ? (
              <Button variant='outline' disabled={dis} onClick={() => act(async () => { await navigator.clipboard.writeText(body); notify('Copied. Send it by hand, then log it on the prospect.') })}>Copy text</Button>
            ) : can('approver') ? (
              <Button
                variant='destructive'
                disabled={dis}
                onClick={() => act(async () => {
                  const r = await call('POST', `/drafts/${m._id}/send`)
                  notify(r.dryRun ? 'Dry-run: recorded as sent, nothing was emailed.' : 'Sent.')
                })}
              >
                Send
              </Button>
            ) : null}
          </div>
        </div>
        <div>
          <h3 className='mb-2 text-sm font-semibold'>Rule check</h3>
          <Findings findings={findings} />
          {(m.blockedReasons || []).length ? (
            <div className='mt-3 rounded-lg border border-danger-border bg-danger-bg px-3 py-2 text-sm text-danger-fg'>
              <b>Last send was refused:</b>
              {m.blockedReasons.map(r => (
                <div key={r}>- {r}</div>
              ))}
            </div>
          ) : null}
          <p className='mt-3 text-xs text-muted'>Rules run on every draft, whoever wrote it. A human must approve before anything can send.</p>
        </div>
      </div>
    </>
  )
}

function Loader() {
  const { id } = useRouter().query
  const q = useOutreachQuery(`/drafts/${id}`, { enabled: Boolean(id) })
  if (!id || q.isLoading) return <AdminLoadingState message='Opening the draft…' />
  if (q.error) return <AdminEmptyState title='Could not open this draft' description={q.error.message} actionLabel='Try again' onAction={() => q.refetch()} />
  // Remount when the saved version changes so the form starts from the server copy.
  return <Editor key={`${q.data._id}-${q.data.updatedAt}-${q.data.status}`} m={q.data} />
}

export default function DraftEditorScreen() {
  return (
    <OutreachShell title='Draft' subtitle='Edit, check the rules, then approve.'>
      <Loader />
    </OutreachShell>
  )
}
