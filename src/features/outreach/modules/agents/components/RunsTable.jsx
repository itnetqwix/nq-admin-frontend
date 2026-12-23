import Link from 'next/link'
import { Chip, DataTable, Empty } from 'src/features/outreach/components'
import { fmtDate } from 'src/features/outreach/lib'
import { agentTitle, runTone } from '../helpers'

/** Recent runs, newest first as the server returns them. */
export default function RunsTable({ rows }) {
  if (!rows.length) return <Empty title='No runs yet.' description='Start one above.' />
  return (
    <DataTable columns={['Agent', 'Started by', 'Status', 'When', '']}>
      {rows.map(r => (
        <tr key={r._id} className='border-b border-border last:border-0'>
          <td className='px-3 py-2'>{agentTitle(r.agent)}</td>
          <td className='px-3 py-2 text-muted'>{r.trigger === 'schedule' ? 'Schedule' : String(r.startedBy || '')}</td>
          <td className='px-3 py-2'><Chip tone={runTone(r.status)}>{r.status}</Chip></td>
          <td className='px-3 py-2 text-muted'>{fmtDate(r.createdAt)}</td>
          <td className='px-3 py-2'><Link href={`/apps/outreach/agents/${encodeURIComponent(r._id)}`} className='text-accent hover:underline'>Open</Link></td>
        </tr>
      ))}
    </DataTable>
  )
}
