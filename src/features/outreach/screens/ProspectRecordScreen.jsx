import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/router'
import OutreachShell from '../OutreachShell'
import { useOutreachUser } from '../OutreachGate'
import { useOutreachMutation, useOutreachQuery } from '../outreachApi'
import { Chip, Empty, MANUAL_CHANNELS, ReadyCell, fmtDate, notify, notifyError, safeUrl } from '../ui'
import AdminLoadingState from 'src/components/admin/AdminLoadingState'
import { Button } from 'src/components/ui/button'
import { Input } from 'src/components/ui/input'
import { cn } from 'src/lib/cn'

const selectCls = 'h-9 w-full rounded-md border border-border bg-card px-2 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40'
const areaCls = 'w-full rounded-md border border-border bg-card px-3 py-2 text-sm text-foreground placeholder:text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40'
const Label = ({ children }) => <label className='mt-3 mb-1 block text-xs font-semibold text-muted'>{children}</label>
const Hint = ({ children }) => <p className='mt-2 text-xs text-muted'>{children}</p>
const Panel = ({ title, children }) => (
  <section className='rounded-lg border border-border bg-card p-4'>
    <h3 className='mb-2 text-sm font-semibold'>{title}</h3>
    {children}
  </section>
)
const Ext = ({ href, children }) => (safeUrl(href) ? <a className='text-accent underline' href={href} target='_blank' rel='noopener noreferrer'>{children}</a> : null)

const TEMPLATES = [['A', 'A Main pitch'], ['B', 'B Expert spotlight'], ['D', 'D Follow-up 1'], ['E', 'E Follow-up 2 (final)'], ['F', 'F Ad enquiry'], ['G', 'G Newsletter rate card'], ['J', 'J Instagram DM text'], ['M', 'M Directory listing'], ['N', 'N Source-service answer']]

export default function ProspectRecordScreen() {
  const { query } = useRouter()
  return (
    <OutreachShell title='Prospect' subtitle='Full record'>
      {query.id ? <Body id={String(query.id)} /> : <AdminLoadingState message='Loading…' />}
    </OutreachShell>
  )
}

function Body({ id }) {
  const q = useOutreachQuery(`/outlets/${id}`)
  if (q.isLoading) return <AdminLoadingState message='Loading prospect…' />
  if (q.error) return <Empty title='Could not load this prospect' description={q.error.message} actionLabel='Try again' onAction={() => q.refetch()} />
  return <Record id={id} data={q.data} />
}

function Record({ id, data }) {
  const { outlet: o, messages = [], replies = [] } = data
  const { can } = useOutreachUser()
  const router = useRouter()
  const m = useOutreachMutation()
  const write = can('marketer')
  const manual = MANUAL_CHANNELS.includes(o.channel)
  const call = async (method, path, body, ok) => {
    try {
      const r = await m.mutateAsync({ method, path, body })
      if (ok) notify(ok)
      return r
    } catch (e) {
      notifyError(e)
      return null
    }
  }

  const [contact, setContact] = useState({ email: '', role: '', sourceUrl: '' })
  const [prof, setProf] = useState({ tz: o.timezone || '', handle: o.handle || o.instagram || '', followers: o.followers || '' })
  const [tpl, setTpl] = useState('A')
  const [to, setTo] = useState('')
  const [pl, setPl] = useState('')
  const [drafting, setDrafting] = useState(false)
  const [note, setNote] = useState('')
  const [rate, setRate] = useState({ amount: '', reach: '', proof: false })
  const contacts = useMemo(() => o.contacts || [], [o.contacts])
  useEffect(() => { if (!to && contacts[0]) setTo(contacts[0].email) }, [contacts, to])

  const addContact = async () => {
    const r = await call('POST', `/outlets/${id}/contacts`, { email: contact.email, sourceUrl: contact.sourceUrl, role: contact.role || undefined }, 'Contact added.')
    if (r) setContact({ email: '', role: '', sourceUrl: '' })
  }
  const saveProfile = async () => {
    const a = await call('PATCH', `/outlets/${id}`, { timezone: prof.tz })
    if (!a) return
    await call('PATCH', `/outlets/${id}/profile`, { handle: prof.handle || undefined, followers: prof.followers ? Number(prof.followers) : undefined }, 'Saved.')
  }
  const draft = async () => {
    setDrafting(true)
    try {
      const d = await m.mutateAsync({ method: 'POST', path: '/drafts', body: { outletId: id, template: manual ? 'J' : tpl, toEmail: to || undefined, personalLine: pl } })
      router.push(`/apps/outreach/review/${d._id}`)
    } catch (e) {
      notifyError(e)
    } finally {
      setDrafting(false)
    }
  }
  const logTouch = async () => {
    const r = await call('POST', `/outlets/${id}/touch`, { channel: manual ? 'instagram_dm' : 'contact_form', note: note || undefined }, 'Logged. Follow-up clock started.')
    if (r) setNote('')
  }
  const saveRate = () =>
    call('POST', `/outlets/${id}/rate-card`, { amount: Number(rate.amount), claimedReach: rate.reach ? Number(rate.reach) : undefined, proofSeen: rate.proof }, 'Rate card recorded. See Paid placements.')

  const touchLog = o.touchLog || []
  const sub = [o.sector, o.tier ? `Tier ${o.tier}` : '', o.priority ? `Priority ${o.priority}` : ''].filter(Boolean).join(' · ')

  return (
    <div className='space-y-3'>
      <Link href='/apps/outreach/prospects' className='text-sm text-accent'>← Prospects</Link>
      <div>
        <h2 className='text-lg font-semibold'>{o.name}</h2>
        {sub ? <div className='text-sm text-muted'>{sub}</div> : null}
      </div>
      <div className='flex flex-wrap gap-1.5'>
        <Chip tone='neutral'>{o.channel || 'other'}</Chip>
        <Chip status={o.status}>{o.status}</Chip>
        <ReadyCell missing={o.missing || []} />
        {o.doNotContact ? <Chip tone='danger'>do not contact</Chip> : null}
      </div>

      <div className='grid gap-3 lg:grid-cols-2'>
        <div className='space-y-3'>
          <Panel title='About'>
            {o.whyFit ? <p className='text-sm'><b>Why it fits: </b>{o.whyFit}</p> : null}
            {o.pitchAngle ? <p className='mt-1 text-sm'><b>Angle: </b>{o.pitchAngle}</p> : null}
            {o.caution ? <div className='mt-2 rounded-md border border-warning-border bg-warning-bg p-2 text-sm text-warning-fg'>{o.caution}</div> : null}
            <div className='mt-2 flex gap-3 text-sm'>
              <Ext href={o.contactUrl}>Contact page</Ext>
              <Ext href={o.advertiseUrl}>Advertise page</Ext>
            </div>
          </Panel>

          <Panel title='Contacts (each one sourced)'>
            {contacts.length ? (
              <table className='w-full text-sm'>
                <tbody>
                  {contacts.map((c, i) => (
                    <tr key={i} className='border-t border-border first:border-0'>
                      <td className='py-1.5'>{c.email}</td>
                      <td>{c.role || ''}</td>
                      <td>{safeUrl(c.sourceUrl) ? <Ext href={c.sourceUrl}>source</Ext> : <span className='text-muted'>no source</span>}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <p className='text-sm text-muted'>{manual ? 'Not needed for Instagram. Use the handle.' : "No contact yet. Add one printed on the outlet's own site."}</p>
            )}
            {write ? (
              <>
                <div className='mt-3 flex flex-wrap gap-2'>
                  <Input className='w-48' placeholder='name@outlet.com' value={contact.email} onChange={e => setContact(s => ({ ...s, email: e.target.value }))} />
                  <Input className='w-36' placeholder='Role (optional)' value={contact.role} onChange={e => setContact(s => ({ ...s, role: e.target.value }))} />
                  <Input className='min-w-[220px] flex-1' placeholder='URL of the page where it is printed' value={contact.sourceUrl} onChange={e => setContact(s => ({ ...s, sourceUrl: e.target.value }))} />
                  <Button variant='outline' onClick={addContact} disabled={m.isPending}>Add contact</Button>
                </div>
                <Hint>Only addresses printed on the outlet's own pages. Never guess an address.</Hint>
              </>
            ) : null}
          </Panel>

          <Panel title='Profile'>
            <div className='flex flex-wrap items-center gap-2'>
              <span className='text-xs font-semibold text-muted'>Time zone</span>
              <Input className='w-48' value={prof.tz} onChange={e => setProf(s => ({ ...s, tz: e.target.value }))} disabled={!write} />
              <span className='text-xs font-semibold text-muted'>Handle</span>
              <Input className='w-40' placeholder='@handle' value={prof.handle} onChange={e => setProf(s => ({ ...s, handle: e.target.value }))} disabled={!write} />
              <Input className='w-32' type='number' placeholder='Followers' value={prof.followers} onChange={e => setProf(s => ({ ...s, followers: e.target.value }))} disabled={!write} />
              {write ? <Button variant='outline' onClick={saveProfile} disabled={m.isPending}>Save</Button> : null}
            </div>
            <Hint>Time zone is an IANA name such as America/New_York. Emails only go out 8:00 to 11:00 there.</Hint>
          </Panel>

          <Panel title='History'>
            {messages.length || replies.length || touchLog.length ? (
              <div className='space-y-1.5 text-sm'>
                {messages.map(x => (
                  <div key={x._id} className='flex flex-wrap items-center gap-2'>
                    <Link href={`/apps/outreach/review/${x._id}`} className='text-accent underline'>{x.subject || '(no subject)'}</Link>
                    <Chip status={x.status}>{x.status}</Chip>
                    <span className='text-xs text-muted'>{fmtDate(x.sentAt || x.createdAt)}</span>
                  </div>
                ))}
                {touchLog.map((t, i) => (
                  <div key={i} className='flex flex-wrap items-center gap-2'>
                    <Chip tone='neutral'>{String(t.channel).replace('_', ' ')}</Chip>
                    <span>{t.note || ''}</span>
                    <span className='text-xs text-muted'>{`${t.by} · ${fmtDate(t.at)}`}</span>
                  </div>
                ))}
                {replies.map(r => (
                  <div key={r._id} className='flex flex-wrap items-center gap-2'>
                    Reply: <Chip>{r.category}</Chip> <span>{r.summary}</span>
                  </div>
                ))}
              </div>
            ) : (
              <span className='text-sm text-muted'>Nothing yet.</span>
            )}
          </Panel>
        </div>

        <div className='space-y-3'>
          {o.doNotContact ? (
            <Panel title='Do not contact'>
              <p className='text-sm'>Drafting and logging are disabled for this outlet.</p>
            </Panel>
          ) : write ? (
            <>
              <Panel title={manual ? '1. Write the message' : 'New draft'}>
                {manual ? null : (
                  <>
                    <Label>Template</Label>
                    <select className={selectCls} value={tpl} onChange={e => setTpl(e.target.value)}>
                      {TEMPLATES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                    </select>
                    <Label>To</Label>
                    {contacts.length ? (
                      <select className={selectCls} value={to} onChange={e => setTo(e.target.value)}>
                        {contacts.map((c, i) => <option key={i} value={c.email}>{c.email + (c.role ? ` (${c.role})` : '')}</option>)}
                      </select>
                    ) : (
                      <div className='text-sm text-muted'>Add a sourced contact first.</div>
                    )}
                  </>
                )}
                <Label>Your personal line (required)</Label>
                <textarea className={areaCls} rows={3} value={pl} onChange={e => setPl(e.target.value)} placeholder='One true sentence about something they published in the last 90 days, written by you after reading it.' />
                <Hint>The AI cannot honestly claim it read their work, so you write this line. 20+ characters.</Hint>
                <Button className='mt-3' onClick={draft} disabled={drafting}>{drafting ? 'Drafting...' : manual ? 'Write the DM text with AI' : 'Draft with AI'}</Button>
              </Panel>

              <Panel title={manual ? '2. You send it, then log it' : 'Sent it another way?'}>
                <Hint>{manual ? 'Instagram does not allow automated cold DMs, so a person sends it from the NetQwix account. No links in a first DM.' : 'For example a form on their site. Logging starts the follow-up clock.'}</Hint>
                <div className='mt-2 flex flex-wrap gap-2'>
                  <Input className='min-w-[260px] flex-1' placeholder="What you sent, e.g. 'DM sent from NetQwix account'" value={note} onChange={e => setNote(e.target.value)} />
                  <Button variant='outline' onClick={logTouch} disabled={m.isPending}>I sent it: log it</Button>
                </div>
              </Panel>

              <Panel title='Got a rate card?'>
                <div className='flex flex-wrap items-center gap-2'>
                  <Input className='w-32' type='number' placeholder='Quoted price' value={rate.amount} onChange={e => setRate(s => ({ ...s, amount: e.target.value }))} />
                  <Input className='w-36' type='number' placeholder='Claimed reach' value={rate.reach} onChange={e => setRate(s => ({ ...s, reach: e.target.value }))} />
                  <label className={cn('flex items-center gap-1.5 text-sm')}>
                    <input type='checkbox' checked={rate.proof} onChange={e => setRate(s => ({ ...s, proof: e.target.checked }))} /> proof of reach seen
                  </label>
                  <Button variant='outline' onClick={saveRate} disabled={m.isPending}>Save rate card</Button>
                </div>
                <Hint>Quotes with proof of reach and a paid label are the only ones that can be booked.</Hint>
              </Panel>
            </>
          ) : (
            <Panel title='View only'>
              <p className='text-sm text-muted'>Your role can read this record but not draft or log.</p>
            </Panel>
          )}
        </div>
      </div>
    </div>
  )
}
