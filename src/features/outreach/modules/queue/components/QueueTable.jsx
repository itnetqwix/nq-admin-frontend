import { useRouter } from 'next/router'
import { Button } from 'src/components/ui/button'
import { Chip, DataTable } from 'src/features/outreach/components'

const COLUMNS = ['Outlet', 'Subject', 'To', 'Time zone', 'Why not yet', '']

/** Approved emails waiting for their send window, with the reasons they have not gone yet. */
export default function QueueTable({ rows }) {
  const router = useRouter()
  return (
    <DataTable columns={COLUMNS}>
      {rows.map(m => (
        <tr key={m._id} className='border-b border-border last:border-0'>
          <td className='px-3 py-2'>{m.outletName}</td>
          <td className='px-3 py-2'>{m.subject}</td>
          <td className='px-3 py-2'>{m.toEmail}</td>
          <td className='px-3 py-2'>{m.timezone}</td>
          <td className='px-3 py-2'>
            {(m.blockedReasons || []).map(r => (
              <div key={r} className='text-xs text-muted'>{r}</div>
            ))}
            {m.status === 'sending' ? <Chip status='sending'>sending now</Chip> : null}
          </td>
          <td className='px-3 py-2 text-right'>
            <Button size='sm' variant='outline' onClick={() => router.push(`/apps/outreach/review/${m._id}`)}>Open</Button>
          </td>
        </tr>
      ))}
    </DataTable>
  )
}
