import Link from 'next/link'
import { Chip } from 'src/features/outreach/components'
import { safeUrl } from 'src/features/outreach/lib'
import { asList, flagsOf } from '../helpers'
import FlagList from './FlagList'

const h = 'mb-1 mt-3 text-xs font-semibold text-muted'

function Brief({ o }) {
  return (
    <>
      <p className='text-base font-medium'>{String(o.headline || '')}</p>
      <div className={h}>Priorities</div>
      <ol className='list-decimal space-y-2 pl-5 text-sm'>
        {asList(o.priorities).map((p, i) => (
          <li key={i}>
            <Chip tone='neutral'>{p.kind || 'item'}</Chip>{' '}
            {p.outletId ? (
              <Link href={`/apps/outreach/prospects/${encodeURIComponent(p.outletId)}`} className='font-medium text-accent hover:underline'>{String(p.outletName || 'Open prospect')}</Link>
            ) : p.outletName ? <span className='font-medium'>{String(p.outletName)}</span> : null}
            <div>{String(p.action || '')}</div>
            <div className='text-xs text-muted'>{String(p.why || '')}</div>
          </li>
        ))}
      </ol>
    </>
  )
}

function Scout({ o, run }) {
  const proposed = asList(o.proposed)
  const skipped = asList(o.skipped)
  return (
    <>
      <p className='text-sm'>{String(o.summary || '')}</p>
      <div className={h}>Proposed outlets ({proposed.length})</div>
      <ul className='space-y-1 text-sm'>
        {proposed.map((p, i) => <li key={i}><span className='font-medium'>{String(p.name)}</span> <span className='text-muted'>{String(p.why || '')}</span></li>)}
      </ul>
      {proposed.length ? <p className='mt-2 text-sm'><Link href='/apps/outreach/proposals' className='text-accent hover:underline'>Review these on the Proposals screen</Link>{run.proposals?.length ? ` (${run.proposals.length} from this run)` : ''}</p> : null}
      {skipped.length ? (
        <>
          <div className={h}>Skipped</div>
          <ul className='space-y-1 text-sm text-muted'>{skipped.map((s, i) => <li key={i}>{String(s.name)}: {String(s.reason || '')}</li>)}</ul>
        </>
      ) : null}
    </>
  )
}

function Prep({ o }) {
  const piece = safeUrl(o.pieceUrl)
  return (
    <div className='space-y-2 text-sm'>
      <p>
        Piece read: {piece ? <a href={piece} target='_blank' rel='noopener noreferrer' className='text-accent hover:underline'>{String(o.pieceTitle || piece)}</a> : String(o.pieceTitle || 'none')}
      </p>
      <p>Personal line (written by the agent, not yet confirmed): <em>{String(o.personalLine || '')}</em></p>
      {o.draftId ? (
        <Link href={`/apps/outreach/review/${encodeURIComponent(o.draftId)}`} className='text-accent hover:underline'>Open the draft to read and confirm it</Link>
      ) : <p className='text-muted'>No draft was created.</p>}
    </div>
  )
}

/** The run's result, drawn per agent from plain text and lists. */
export default function RunResult({ run }) {
  const o = run.output && typeof run.output === 'object' ? run.output : null
  if (!o) return <p className='text-sm text-muted'>No result yet.</p>
  const flags = flagsOf(o)
  return (
    <div className='space-y-3'>
      <FlagList flags={flags} />
      <div>
        {run.agent === 'brief' ? <Brief o={o} /> : run.agent === 'scout' ? <Scout o={o} run={run} /> : run.agent === 'prep' ? <Prep o={o} /> : <pre className='whitespace-pre-wrap text-xs'>{JSON.stringify(o, null, 2)}</pre>}
      </div>
    </div>
  )
}
