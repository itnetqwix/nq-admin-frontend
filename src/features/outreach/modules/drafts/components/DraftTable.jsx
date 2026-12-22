import { useRouter } from 'next/router'
import { Chip, DataTable } from 'src/features/outreach/components'
import { fmtDate } from 'src/features/outreach/lib'

const COLUMNS = ['Outlet', 'Subject', 'Template', 'Status', 'Updated']

/** Keyboard- and click-openable list of drafts. */
export default function DraftTable({ rows }) {
  const router = useRouter()
  return (
    <DataTable columns={COLUMNS}>
      {rows.map(m => (
        <tr
          key={m._id}
          tabIndex={0}
          className='cursor-pointer border-b border-border last:border-0 hover:bg-hover'
          onClick={() => router.push(`/apps/outreach/review/${m._id}`)}
          onKeyDown={e => e.key === 'Enter' && router.push(`/apps/outreach/review/${m._id}`)}
        >
          <td className='px-3 py-2'>{m.outletName}</td>
          <td className='px-3 py-2'>{m.subject}</td>
          <td className='px-3 py-2'>{m.template}</td>
          <td className='px-3 py-2'>
            <span className='flex flex-wrap gap-1'>
              <Chip status={m.status}>{m.status}</Chip>
              {m.personalLineSource === 'agent' ? <Chip tone={m.personalLineConfirmedBy ? 'neutral' : 'warning'}>{m.personalLineConfirmedBy ? 'agent line, confirmed' : 'written by an agent: open to confirm'}</Chip> : null}
              {m.dryRun ? <Chip tone='neutral'>dry-run</Chip> : null}
            </span>
          </td>
          <td className='px-3 py-2 text-muted'>{fmtDate(m.updatedAt)}</td>
        </tr>
      ))}
    </DataTable>
  )
}
