import { fmtDate } from 'src/features/outreach/lib'

/** The reply text. Plain text only: replies come from outsiders. */
export default function ThreadView({ reply: cur }) {
  return (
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
  )
}
