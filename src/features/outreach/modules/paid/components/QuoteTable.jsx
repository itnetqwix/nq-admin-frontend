import { Button } from 'src/components/ui/button'
import { Chip, DataTable } from 'src/features/outreach/components'
import { money } from 'src/features/outreach/lib'

const COLUMNS = ['Outlet', 'Kind', 'Quote', 'Reach', 'Per 1,000', 'Proof', 'Paid label', 'Status', '']

/** All placements. The Update button shows only when `canEdit`. */
export default function QuoteTable({ rows, canEdit, onEdit }) {
  return (
    <DataTable columns={COLUMNS}>
      {rows.map(p => (
        <tr key={p._id} className='border-b border-border last:border-0'>
          <td className='px-3 py-2'>{p.outletName}</td>
          <td className='px-3 py-2'>{p.kind}</td>
          <td className='px-3 py-2'>{money(p.quotedPrice)}</td>
          <td className='px-3 py-2'>{p.claimedReach ? Number(p.claimedReach).toLocaleString() : ''}</td>
          <td className='px-3 py-2'>{p.cpm != null ? money(p.cpm) : ''}</td>
          <td className='px-3 py-2'><Chip tone={p.proofReceived ? 'success' : 'warning'}>{p.proofReceived ? 'seen' : 'not yet'}</Chip></td>
          <td className='px-3 py-2'><Chip tone={p.labelledPaid ? 'success' : 'warning'}>{p.labelledPaid ? 'confirmed' : 'not yet'}</Chip></td>
          <td className='px-3 py-2'><Chip status={p.status}>{p.status}</Chip></td>
          <td className='px-3 py-2 text-right'>
            {canEdit ? <Button size='sm' variant='outline' onClick={() => onEdit(p)}>Update</Button> : null}
          </td>
        </tr>
      ))}
    </DataTable>
  )
}
