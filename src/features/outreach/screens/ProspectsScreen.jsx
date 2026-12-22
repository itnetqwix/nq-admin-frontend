import { useMemo, useState } from 'react'
import { useRouter } from 'next/router'
import OutreachShell from '../OutreachShell'
import { useOutreachUser } from '../OutreachGate'
import { outreachDownload, useOutreachMutation, useOutreachQuery, outreachFetch } from '../outreachApi'
import { CHANNELS, CHANNEL_LABEL, Chip, Empty, HUMAN_STATUSES, MANUAL_CHANNELS, PIPELINE, ReadyCell, notify, notifyError, safeUrl, words } from '../ui'
import AdminLoadingState from 'src/components/admin/AdminLoadingState'
import { Button } from 'src/components/ui/button'
import { Input } from 'src/components/ui/input'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from 'src/components/ui/dialog'
import { Sheet, SheetContent } from 'src/components/ui/sheet'
import { cn } from 'src/lib/cn'

const selectCls = 'h-9 rounded-md border border-border bg-card px-2 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40'
const areaCls = 'w-full rounded-md border border-border bg-card px-3 py-2 text-sm text-foreground placeholder:text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40'
const Label = ({ children }) => <label className='mt-3 mb-1 block text-xs font-semibold text-muted'>{children}</label>

const SEQ = { earned: [['A', 0], ['D', 6], ['E', 14]], rate_card: [['G', 0], ['D', 6]], listing: [['M', 0]] }
const GOALS = [['earned', 'Earn a feature (pitch, then 2 follow-ups)'], ['rate_card', 'Ask for a rate card (then 1 follow-up)'], ['listing', 'Directory listing (one message)']]

function SequencePreview({ steps }) {
  return (
    <div className='flex flex-wrap items-center gap-2 text-xs'>
      {steps.map(([t, d], i) => (
        <span key={i} className='flex items-center gap-2'>
          {i ? <span className='text-muted'>then</span> : null}
          <span className='rounded-md border border-border bg-surface-soft px-2 py-1'>{`Template ${t}, day ${d}`}</span>
        </span>
      ))}
    </div>
  )
}

function AddProspectModal({ open, onClose }) {
  const router = useRouter()
  const m = useOutreachMutation()
  const [f, setF] = useState({ name: '', channel: 'instagram', handle: '', followers: '', url: '' })
  const set = k => e => setF(s => ({ ...s, [k]: e.target.value }))
  const submit = async () => {
    try {
      const o = await m.mutateAsync({
        method: 'POST',
        path: '/outlets',
        body: { name: f.name, channel: f.channel, handle: f.handle || undefined, followers: f.followers ? Number(f.followers) : undefined, advertiseUrl: f.url || undefined }
      })
      onClose()
      router.push(`/apps/outreach/prospects/${o._id}`)
    } catch (e) {
      notifyError(e)
    }
  }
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
          <Button onClick={submit} disabled={m.isPending}>Add</Button>
          <Button variant='outline' onClick={onClose}>Cancel</Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}

function CampaignModal({ ids, onClose, onDone }) {
  const router = useRouter()
  const m = useOutreachMutation()
  const [name, setName] = useState('')
  const [goal, setGoal] = useState('earned')
  const submit = async () => {
    try {
      const r = await m.mutateAsync({ method: 'POST', path: '/campaigns', body: { name, goal, outletIds: ids } })
      onDone()
      notify(`Campaign created${r.skippedDoNotContact ? ` (${r.skippedDoNotContact} do-not-contact skipped)` : ''}.`)
      router.push('/apps/outreach/campaigns')
    } catch (e) {
      notifyError(e)
    }
  }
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
          <Button onClick={submit} disabled={m.isPending}>Create</Button>
          <Button variant='outline' onClick={onClose}>Cancel</Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}

function ImportModal({ open, onClose }) {
  const [csv, setCsv] = useState('')
  const [out, setOut] = useState(null)
  const [busy, setBusy] = useState(false)
  const run = async dryRun => {
    setBusy(true)
    try {
      const r = await outreachFetch('POST', '/import/contacts', { csv, dryRun })
      setOut({ dryRun, ...r })
      if (!dryRun && r.added) notify('Contacts added.')
    } catch (e) {
      notifyError(e)
    } finally {
      setBusy(false)
    }
  }
  return (
    <Dialog open={open} onOpenChange={o => !o && onClose()}>
      <DialogContent className='w-[min(640px,calc(100vw-2rem))]'>
        <DialogTitle>Import sourced contacts</DialogTitle>
        <DialogDescription>Paste CSV with the columns outlet, email, role, sourceUrl. sourceUrl is the web page where the address is printed. Rows without it are rejected.</DialogDescription>
        <textarea className={cn(areaCls, 'mt-3 font-mono')} rows={8} value={csv} onChange={e => setCsv(e.target.value)} placeholder={'outlet,email,role,sourceUrl\nMyGolfSpy,editor@example.com,Editor,https://example.com/contact'} />
        {out ? (
          <div className='mt-3 space-y-1 text-sm'>
            <div className={out.rejected ? 'text-warning-fg' : 'text-success-fg'}>{`${out.dryRun ? 'Would add ' : 'Added '}${out.added}, rejected ${out.rejected}.`}</div>
            {(out.results || []).filter(x => x.status === 'rejected').map((x, i) => (
              <div key={i} className='text-xs text-muted'>{`Row ${x.row} (${x.outlet || 'no name'}): ${x.reason}`}</div>
            ))}
          </div>
        ) : null}
        <div className='mt-4 flex gap-2'>
          <Button variant='outline' disabled={busy} onClick={() => run(true)}>Check first</Button>
          <Button disabled={busy} onClick={() => run(false)}>Import</Button>
          <Button variant='outline' onClick={onClose}>Close</Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}

function QuickView({ o, onClose }) {
  const router = useRouter()
  return (
    <Sheet open={Boolean(o)} onOpenChange={x => !x && onClose()}>
      <SheetContent side='right' className='w-[min(420px,100vw)] overflow-y-auto border-l border-border bg-card p-5 text-foreground'>
        {o ? (
          <div className='space-y-3'>
            <h3 className='text-base font-semibold'>{o.name}</h3>
            <div className='flex flex-wrap gap-1.5'>
              <Chip tone='neutral'>{o.channel || 'other'}</Chip>
              <Chip status={o.status}>{o.status}</Chip>
              <ReadyCell missing={o.missing} />
            </div>
            {o.whyFit ? <p className='text-sm'><b>Why it fits: </b>{o.whyFit}</p> : null}
            {o.pitchAngle ? <p className='text-sm'><b>Angle: </b>{o.pitchAngle}</p> : null}
            {o.caution ? <div className='rounded-md border border-warning-border bg-warning-bg p-2 text-sm text-warning-fg'>{o.caution}</div> : null}
            <div className='flex gap-3 text-sm'>
              {safeUrl(o.advertiseUrl) ? <a className='text-accent underline' href={o.advertiseUrl} target='_blank' rel='noopener noreferrer'>Advertise page</a> : null}
              {safeUrl(o.contactUrl) ? <a className='text-accent underline' href={o.contactUrl} target='_blank' rel='noopener noreferrer'>Contact page</a> : null}
            </div>
            <div className='flex gap-2'>
              <Button onClick={() => router.push(`/apps/outreach/prospects/${o._id}`)}>Open full record</Button>
              <Button variant='outline' onClick={onClose}>Close</Button>
            </div>
          </div>
        ) : null}
      </SheetContent>
    </Sheet>
  )
}

export default function ProspectsScreen() {
  return (
    <OutreachShell title='Prospects' subtitle='Outlets, newsletters, Instagram pages and creators'>
      <ProspectsBody />
    </OutreachShell>
  )
}

function ProspectsBody() {
  const { can } = useOutreachUser()
  const q = useOutreachQuery('/outlets')
  const move = useOutreachMutation()
  const [f, setF] = useState({ channel: '', view: 'table', q: '', status: '', priority: '' })
  const [sel, setSel] = useState(() => new Set())
  const [quick, setQuick] = useState(null)
  const [modal, setModal] = useState('') // add | import
  const [campIds, setCampIds] = useState([])
  const [overCol, setOverCol] = useState('')
  const all = useMemo(() => (Array.isArray(q.data) ? q.data : []), [q.data])
  const counts = useMemo(() => Object.fromEntries(CHANNELS.map(c => [c, all.filter(o => o.channel === c).length])), [all])
  const rows = useMemo(
    () => all.filter(o => (!f.channel || o.channel === f.channel) && (!f.status || o.status === f.status) && (!f.priority || o.priority === f.priority) && (!f.q || o.name.toLowerCase().includes(f.q.toLowerCase()))),
    [all, f]
  )
  const set = (k, v) => setF(s => ({ ...s, [k]: v }))
  const toggle = (id, on) => setSel(s => { const n = new Set(s); if (on) n.add(id); else n.delete(id); return n })
  const allOn = rows.length > 0 && rows.every(o => sel.has(o._id))
  const toggleAll = on => setSel(s => { const n = new Set(s); rows.forEach(o => (on ? n.add(o._id) : n.delete(o._id))); return n })

  const exportCsv = async () => {
    try { await outreachDownload('/export/prospects.csv', 'netqwix-prospects.csv') } catch (e) { notifyError(e) }
  }
  const drop = async (e, st) => {
    e.preventDefault()
    setOverCol('')
    const id = e.dataTransfer.getData('text/plain')
    if (!id) return
    try {
      await move.mutateAsync({ method: 'PATCH', path: `/outlets/${id}`, body: { status: st, doNotContact: st === 'do_not_contact' ? true : undefined } })
      notify(`Moved to ${words(st)}`)
    } catch (x) { notifyError(x) }
  }

  if (q.isLoading) return <AdminLoadingState message='Loading prospects…' />
  if (q.error) return <Empty title='Could not load prospects' description={q.error.message} actionLabel='Try again' onAction={() => q.refetch()} />

  return (
    <div className='space-y-3'>
      <div className='flex flex-wrap items-center justify-between gap-2'>
        <div className='text-sm text-muted'>{`${all.length} outlets, newsletters, Instagram pages and creators`}</div>
        <div className='flex gap-2'>
          <Button variant='outline' onClick={exportCsv}>Export CSV</Button>
          {can('marketer') ? <Button variant='outline' onClick={() => setModal('import')}>Import contacts</Button> : null}
          {can('marketer') ? <Button onClick={() => setModal('add')}>Add prospect</Button> : null}
        </div>
      </div>

      <div className='flex flex-wrap gap-1 border-b border-border'>
        {[['', 'All', all.length], ...CHANNELS.filter(c => counts[c]).map(c => [c, CHANNEL_LABEL[c], counts[c]])].map(([c, l, n]) => (
          <button key={c} type='button' onClick={() => set('channel', c)} className={cn('-mb-px border-b-2 px-3 py-2 text-sm', f.channel === c ? 'border-accent font-semibold text-foreground' : 'border-transparent text-muted hover:text-foreground')}>
            {l} <span className='ml-1 text-xs text-muted'>{n}</span>
          </button>
        ))}
      </div>

      <div className='flex flex-wrap items-center gap-2'>
        <Input className='w-56' placeholder='Search by name' value={f.q} onChange={e => set('q', e.target.value)} />
        <select className={selectCls} value={f.priority} onChange={e => set('priority', e.target.value)}>
          <option value=''>Any priority</option>
          {['A', 'B', 'C'].map(p => <option key={p} value={p}>{p}</option>)}
        </select>
        <select className={selectCls} value={f.status} onChange={e => set('status', e.target.value)}>
          <option value=''>Any status</option>
          {PIPELINE.map(s => <option key={s} value={s}>{words(s)}</option>)}
        </select>
        <div className='flex overflow-hidden rounded-md border border-border'>
          {[['table', 'Table'], ['board', 'Board']].map(([v, l]) => (
            <button key={v} type='button' onClick={() => set('view', v)} className={cn('px-3 py-1.5 text-sm', f.view === v ? 'bg-hover font-semibold' : 'text-muted')}>{l}</button>
          ))}
        </div>
        <span className='text-sm text-muted'>{`${rows.length} shown`}</span>
      </div>

      {sel.size ? (
        <div className='flex items-center gap-2 rounded-md border border-border bg-surface-soft px-3 py-2 text-sm'>
          {`${sel.size} selected`}
          {can('marketer') ? <Button size='sm' onClick={() => setCampIds([...sel])}>Add to campaign</Button> : null}
          <Button size='sm' variant='outline' onClick={() => setSel(new Set())}>Clear</Button>
        </div>
      ) : null}

      {f.view === 'board' ? (
        <div>
          <p className='mb-2 text-xs text-muted'>Drag a card to record what happened (reply, rate card, booked, declined). Early stages are set by sending, so they cannot be dragged.</p>
          <div className='flex gap-3 overflow-x-auto pb-2'>
            {PIPELINE.map(st => {
              const items = rows.filter(o => o.status === st)
              const droppable = HUMAN_STATUSES.includes(st) && can('marketer')
              return (
                <div
                  key={st}
                  className={cn('w-56 shrink-0 rounded-lg border border-border bg-surface-soft p-2', overCol === st && 'ring-2 ring-accent/50')}
                  onDragOver={droppable ? e => { e.preventDefault(); setOverCol(st) } : undefined}
                  onDragLeave={droppable ? () => setOverCol('') : undefined}
                  onDrop={droppable ? e => drop(e, st) : undefined}
                >
                  <h4 className='mb-2 flex justify-between text-xs font-semibold uppercase text-muted'>{words(st)}<span>{items.length}</span></h4>
                  <div className='space-y-2'>
                    {items.map(o => {
                      const drag = droppable && !o.doNotContact
                      return (
                        <div key={o._id} draggable={drag} onDragStart={e => e.dataTransfer.setData('text/plain', o._id)} onClick={() => setQuick(o)} className={cn('rounded-md border border-border bg-card p-2 text-sm', drag ? 'cursor-grab' : 'cursor-pointer')}>
                          <div className='font-semibold'>{o.name}</div>
                          <div className='text-xs text-muted'>{`${o.sector || ''} · ${o.channel || ''}`}</div>
                        </div>
                      )
                    })}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      ) : rows.length ? (
        <div className='overflow-x-auto rounded-lg border border-border'>
          <table className='w-full text-sm'>
            <thead className='bg-surface-soft text-left text-xs text-muted'>
              <tr>
                <th className='w-8 p-2'><input type='checkbox' checked={allOn} onChange={e => toggleAll(e.target.checked)} aria-label='Select all' /></th>
                {['Prospect', 'Channel', 'Sector', 'Prio', 'Status', 'Ready to contact?', 'Touches'].map(h => <th key={h} className='p-2 font-semibold'>{h}</th>)}
              </tr>
            </thead>
            <tbody>
              {rows.map(o => (
                <tr key={o._id} onClick={() => setQuick(o)} className={cn('cursor-pointer border-t border-border hover:bg-hover', sel.has(o._id) && 'bg-surface-soft')}>
                  <td className='p-2' onClick={e => e.stopPropagation()}><input type='checkbox' checked={sel.has(o._id)} onChange={e => toggle(o._id, e.target.checked)} aria-label={`Select ${o.name}`} /></td>
                  <td className='p-2'>
                    <div className='font-semibold'>{o.name}</div>
                    {o.handle || (MANUAL_CHANNELS.includes(o.channel) && o.instagram) ? <div className='text-xs text-muted'>{o.handle || o.instagram}</div> : null}
                  </td>
                  <td className='p-2'><Chip tone='neutral'>{o.channel || 'other'}</Chip></td>
                  <td className='p-2'>{o.sector}</td>
                  <td className='p-2'>{o.priority}</td>
                  <td className='p-2'><Chip status={o.status}>{o.status}</Chip></td>
                  <td className='p-2'><ReadyCell missing={o.missing} /></td>
                  <td className='p-2'>{o.touches || 0}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <Empty title='No prospects match.' description='Change the filters, or add one by hand.' />
      )}

      <QuickView o={quick} onClose={() => setQuick(null)} />
      {modal === 'add' ? <AddProspectModal open onClose={() => setModal('')} /> : null}
      {modal === 'import' ? <ImportModal open onClose={() => setModal('')} /> : null}
      {campIds.length ? <CampaignModal ids={campIds} onClose={() => setCampIds([])} onDone={() => { setSel(new Set()); setCampIds([]) }} /> : null}
    </div>
  )
}
