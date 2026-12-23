import { useState } from 'react'
import Link from 'next/link'
import { Button } from 'src/components/ui/button'
import { Chip } from 'src/features/outreach/components'
import { fmtDate } from 'src/features/outreach/lib'
import { acceptBody, canAccept, isContact, proposalLinks, rejectBody } from '../helpers'

const Row = ({ k, v }) => (v ? <div className='flex gap-2'><dt className='w-24 shrink-0 text-muted'>{k}</dt><dd className='min-w-0 break-words'>{String(v)}</dd></div> : null)

function Details({ p }) {
  const d = p.payload || {}
  return isContact(p) ? (
    <dl className='space-y-0.5 text-sm'>
      <Row k='Email' v={d.email} /><Row k='Name' v={d.name} /><Row k='Role' v={d.role} />
      {p.outletName ? <Row k='For outlet' v={p.outletName} /> : null}
    </dl>
  ) : (
    <dl className='space-y-0.5 text-sm'>
      <Row k='Name' v={d.name} /><Row k='Channel' v={d.channel} /><Row k='Sector' v={d.sector} /><Row k='Country' v={d.country} />
      <Row k='Handle' v={d.handle} /><Row k='Followers' v={d.followers} /><Row k='Why it fits' v={d.whyFit} />
    </dl>
  )
}

/** One proposal with its evidence and, when pending and the role allows, Accept / Reject. */
export default function ProposalCard({ p, canDecide, busy, onAccept, onReject }) {
  const [verified, setVerified] = useState(false)
  const [note, setNote] = useState('')
  const links = proposalLinks(p)
  const source = p.payload?.sourceUrl
  return (
    <article className='rounded-xl border border-border bg-card p-4'>
      <div className='mb-2 flex flex-wrap items-center gap-2'>
        <Chip tone='neutral'>{p.kind}</Chip>
        <Chip status={p.status === 'accepted' ? 'approved' : p.status === 'rejected' ? 'declined' : 'queued'}>{p.status}</Chip>
        <span className='text-xs text-muted'>
          by {String(p.createdBy || 'an agent')} {fmtDate(p.createdAt)}
          {p.runId ? <> · <Link href={`/apps/outreach/agents/${encodeURIComponent(p.runId)}`} className='text-accent hover:underline'>run</Link></> : null}
        </span>
      </div>
      <Details p={p} />
      {p.rationale ? <p className='mt-2 text-sm'>{String(p.rationale)}</p> : null}
      {p.evidenceQuote ? <blockquote className='mt-2 border-l-2 border-border pl-3 text-sm italic text-muted'>“{String(p.evidenceQuote)}”</blockquote> : null}
      {links.length ? (
        <ul className='mt-2 space-y-0.5 text-xs'>
          {links.map(l => (
            <li key={l.url} className='break-all'>
              {l.href ? <a href={l.href} target='_blank' rel='noopener noreferrer' className='text-accent hover:underline'>{l.url}</a> : <span className='text-muted'>{l.url} (not a web link)</span>}
            </li>
          ))}
        </ul>
      ) : null}
      {p.status === 'pending' && canDecide ? (
        <div className='mt-3 space-y-2 border-t border-border pt-3'>
          {isContact(p) ? (
            <label className='flex items-start gap-2 text-sm'>
              <input type='checkbox' className='mt-1' checked={verified} onChange={e => setVerified(e.target.checked)} />
              <span>I opened the source page and saw this address printed there.{!source || !links.some(l => l.url === source && l.href) ? ' (No usable source link, so this cannot be accepted.)' : ''}</span>
            </label>
          ) : null}
          <div className='flex flex-wrap items-center gap-2'>
            <Button disabled={busy || !canAccept(p, verified)} onClick={() => onAccept(p, acceptBody(p, verified))}>Accept</Button>
            <input className='h-9 flex-1 min-w-[10rem] rounded-md border border-border bg-card px-2 text-sm' placeholder='Reason (optional)' value={note} onChange={e => setNote(e.target.value)} />
            <Button variant='outline' disabled={busy} onClick={() => onReject(p, rejectBody(note))}>Reject</Button>
          </div>
        </div>
      ) : null}
    </article>
  )
}
