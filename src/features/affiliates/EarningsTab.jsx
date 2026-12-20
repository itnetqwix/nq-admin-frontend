import { useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import AdminErrorAlert from 'src/components/admin/AdminErrorAlert'
import { Button, MenuItem, Stack, TextField, Typography } from 'src/components/ui/muiBridge'
import { approveEarning, listEarnings, voidEarning } from 'src/services/affiliateApi'
import { formatUsd } from './affiliateHelpers'
import { ConfirmDialog, EmptyRow, StatusChip, Th, UtcTime } from './shared'

const STATUSES = ['', 'pending', 'approved', 'credited', 'voided']

/** Follow-on rewards from recurring rules: one row per later lesson of a referred member. */
export default function EarningsTab({ perms }) {
  const qc = useQueryClient()
  const [status, setStatus] = useState('')
  const [action, setAction] = useState(null) // { kind: approve|void, row }
  const params = { status: status || undefined, pageSize: 100 }
  const q = useQuery({ queryKey: ['affiliates', 'earnings', params], queryFn: () => listEarnings(params) })
  const rows = q.data?.items || []

  const run = async reason => {
    if (action.kind === 'approve') await approveEarning(action.row._id)
    else await voidEarning(action.row._id, reason)
    qc.invalidateQueries({ queryKey: ['affiliates'] })
  }

  return (
    <div>
      <Typography variant='body2' sx={{ mb: 2, color: 'var(--nq-mute)' }}>
        Recurring rules pay again on a referred member's later lessons. Each row is one lesson. Member partners are credited to their wallet as soon as a row is approved; a refund voids unpaid rows.
      </Typography>
      <Stack direction='row' spacing={2} alignItems='flex-end' flexWrap='wrap' sx={{ mb: 2 }}>
        <TextField select label='Status' value={status} onChange={e => setStatus(e.target.value)}>
          {STATUSES.map(s => (
            <MenuItem key={s || 'all'} value={s}>
              {s || 'All'}
            </MenuItem>
          ))}
        </TextField>
      </Stack>
      <AdminErrorAlert error={q.error} onRetry={() => q.refetch()} sx={{ mb: 2 }} />
      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr>
              <Th>Partner</Th>
              <Th>Status</Th>
              <Th align='right'>Lesson price</Th>
              <Th align='right'>Reward</Th>
              <Th>Paid to</Th>
              <Th>Created (UTC)</Th>
              <Th>Release (UTC)</Th>
              <Th> </Th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? <EmptyRow cols={8} loading={q.isLoading} text='No repeat earnings yet.' /> : null}
            {rows.map(e => (
              <tr key={e._id} style={{ borderBottom: '1px solid var(--nq-hairline)' }}>
                <td style={{ padding: '8px 12px' }}>{e.partner_name}</td>
                <td style={{ padding: '8px 12px' }}>
                  <StatusChip status={e.status} />
                  {e.voided_reason ? <div style={{ fontSize: 11, color: 'var(--nq-mute)' }}>{e.voided_reason}</div> : null}
                  {e.credit_error ? <div style={{ fontSize: 11, color: 'var(--nq-mute)' }}>{e.credit_error}</div> : null}
                </td>
                <td style={{ padding: '8px 12px', textAlign: 'right' }}>{e.basis_minor ? formatUsd(e.basis_minor) : '—'}</td>
                <td style={{ padding: '8px 12px', textAlign: 'right' }}>{formatUsd(e.amount_minor)}</td>
                <td style={{ padding: '8px 12px' }}>{e.payout_to === 'wallet' ? 'Wallet' : 'By hand'}</td>
                <td style={{ padding: '8px 12px', fontSize: 12 }}>
                  <UtcTime value={e.createdAt} />
                </td>
                <td style={{ padding: '8px 12px', fontSize: 12 }}>
                  <UtcTime value={e.release_at} />
                </td>
                <td style={{ padding: '8px 12px', whiteSpace: 'nowrap' }}>
                  {perms.approve ? (
                    <Stack direction='row' spacing={1}>
                      {e.status === 'pending' ? (
                        <Button size='small' variant='outlined' onClick={() => setAction({ kind: 'approve', row: e })}>
                          Approve
                        </Button>
                      ) : null}
                      {e.status === 'pending' || e.status === 'approved' ? (
                        <Button size='small' variant='outlined' onClick={() => setAction({ kind: 'void', row: e })}>
                          Void
                        </Button>
                      ) : null}
                    </Stack>
                  ) : null}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <ConfirmDialog
        open={Boolean(action)}
        title={action?.kind === 'approve' ? 'Approve earning?' : 'Void earning?'}
        body={action ? `${action.row.partner_name} / ${formatUsd(action.row.amount_minor)}. ${action.kind === 'approve' ? (action.row.payout_to === 'wallet' ? 'It is credited to their wallet now.' : 'It is recorded as owed.') : 'It will never be paid. This is audited.'}` : ''}
        fieldLabel={action?.kind === 'void' ? 'Reason' : undefined}
        fieldRequired={action?.kind === 'void'}
        confirmLabel={action?.kind === 'approve' ? 'Approve' : 'Void'}
        danger={action?.kind === 'void'}
        onClose={() => setAction(null)}
        onConfirm={run}
      />
    </div>
  )
}
