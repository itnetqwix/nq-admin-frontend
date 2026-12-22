import Link from 'next/link'
import { Chip } from 'src/features/outreach/components'
import { fmtDate } from 'src/features/outreach/lib'
import { Panel } from './FormBits'

/** Drafts, hand-logged touches and replies for one prospect. */
export default function HistoryPanel({ messages, touchLog, replies }) {
  return (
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
  )
}
