import { useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import AdminErrorAlert from 'src/components/admin/AdminErrorAlert'
import { Alert, Button, MenuItem, Stack, TextField } from 'src/components/ui/muiBridge'
import { approveConversion, downloadConversionsCsv, listConversions, markConversionPaid, voidConversion } from 'src/services/affiliateApi'
import { formatUsd } from './affiliateHelpers'
import { ConfirmDialog, EmptyRow, StatusChip, Th, UtcTime } from './shared'

const STATUSES = ['', 'pending', 'qualified', 'approved', 'paid', 'voided']

export default function ConversionsTab({ perms }) {
  const qc = useQueryClient()
  const [status, setStatus] = useState('')
  const [search, setSearch] = useState('')
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [action, setAction] = useState(null) // { kind: approve|void|paid, row }
  const [exportErr, setExportErr] = useState(null)
  const [exporting, setExporting] = useState(false)

  const filters = {
    status: status || undefined,
    q: search.trim() || undefined,
    from: from ? `${from}T00:00:00.000Z` : undefined,
    to: to ? `${to}T23:59:59.999Z` : undefined
  }
  const q = useQuery({ queryKey: ['affiliates', 'conversions', filters], queryFn: () => listConversions({ ...filters, pageSize: 100 }) })
  const rows = q.data?.items || []

  const refresh = () => qc.invalidateQueries({ queryKey: ['affiliates'] })
  const run = async value => {
    const id = action.row._id
    if (action.kind === 'approve') await approveConversion(id, value)
    else if (action.kind === 'void') await voidConversion(id, value)
    else await markConversionPaid(id, value)
    refresh()
  }

  const doExport = async () => {
    setExporting(true)
    setExportErr(null)
    try {
      await downloadConversionsCsv(filters)
    } catch (e) {
      setExportErr(e)
    } finally {
      setExporting(false)
    }
  }

  const copy = {
    approve: { title: 'Approve conversion?', body: 'Approving records the reward as owed to the partner. It does not send any money.', field: 'Note (optional)', required: false, label: 'Approve' },
    void: { title: 'Void conversion?', body: 'The reward is cancelled and cannot be paid. This is audited.', field: 'Reason', required: true, label: 'Void', danger: true },
    paid: { title: 'Mark as paid?', body: 'Record that you paid this reward outside NetQwix. A different admin from the approver must do this.', field: 'Payment reference', required: true, label: 'Mark paid' }
  }[action?.kind || 'approve']

  return (
    <div>
      <Stack direction='row' spacing={2} alignItems='flex-end' flexWrap='wrap' sx={{ mb: 2 }}>
        <TextField label='Search member or partner' value={search} onChange={e => setSearch(e.target.value)} />
        <TextField select label='Status' value={status} onChange={e => setStatus(e.target.value)}>
          {STATUSES.map(s => (
            <MenuItem key={s || 'all'} value={s}>
              {s || 'All'}
            </MenuItem>
          ))}
        </TextField>
        <TextField label='From (UTC)' type='date' value={from} onChange={e => setFrom(e.target.value)} />
        <TextField label='To (UTC)' type='date' value={to} onChange={e => setTo(e.target.value)} />
        {perms.export ? (
          <Button variant='outlined' onClick={doExport} disabled={exporting}>
            {exporting ? 'Exporting…' : 'Export CSV'}
          </Button>
        ) : null}
      </Stack>
      {exportErr ? <Alert severity='error'>{exportErr.message || 'Export failed'}</Alert> : null}
      <AdminErrorAlert error={q.error} onRetry={() => q.refetch()} sx={{ mb: 2 }} />
      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr>
              <Th>Partner</Th>
              <Th>Member</Th>
              <Th>Status</Th>
              <Th align='right'>Reward</Th>
              <Th>Rule</Th>
              <Th>Signed up (UTC)</Th>
              <Th>Release (UTC)</Th>
              <Th> </Th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? <EmptyRow cols={8} loading={q.isLoading} text='No conversions match.' /> : null}
            {rows.map(c => (
              <tr key={c._id} style={{ borderBottom: '1px solid var(--nq-hairline)' }}>
                <td style={{ padding: '8px 12px' }}>{c.partner_name}</td>
                <td style={{ padding: '8px 12px' }}>
                  <div>{c.referee_name || '—'}</div>
                  <div style={{ fontSize: 12, color: 'var(--nq-mute)' }}>
                    {c.referee_email_masked} {c.referee_account_type ? `· ${c.referee_account_type}` : ''}
                  </div>
                </td>
                <td style={{ padding: '8px 12px' }}>
                  <StatusChip status={c.status} />
                  {c.voided_reason ? <div style={{ fontSize: 11, color: 'var(--nq-mute)' }}>{c.voided_reason}</div> : null}
                  {c.paid_reference ? <div style={{ fontSize: 11, color: 'var(--nq-mute)' }}>Ref: {c.paid_reference}</div> : null}
                  {c.status === 'approved' && c.payout_to === 'wallet' ? <div style={{ fontSize: 11, color: 'var(--nq-mute)' }}>Wallet credit pending, retried automatically</div> : null}
                  {c.payout_to === 'wallet' && c.status !== 'approved' && c.status !== 'paid' ? <div style={{ fontSize: 11, color: 'var(--nq-mute)' }}>Paid to wallet</div> : null}
                  {c.referee_discount?.used_at ? <div style={{ fontSize: 11, color: 'var(--nq-mute)' }}>Gave {formatUsd(c.referee_discount.amount_minor)} off</div> : null}
                </td>
                <td style={{ padding: '8px 12px', textAlign: 'right' }}>{c.rule_id ? formatUsd(c.reward_minor) : '—'}</td>
                <td style={{ padding: '8px 12px' }}>{c.rule_version ? `v${c.rule_version}` : '—'}</td>
                <td style={{ padding: '8px 12px', fontSize: 12 }}>
                  <UtcTime value={c.createdAt} />
                </td>
                <td style={{ padding: '8px 12px', fontSize: 12 }}>
                  <UtcTime value={c.release_at} />
                </td>
                <td style={{ padding: '8px 12px', whiteSpace: 'nowrap' }}>
                  {perms.approve ? (
                    <Stack direction='row' spacing={1}>
                      {c.status === 'qualified' ? (
                        <Button size='small' variant='outlined' onClick={() => setAction({ kind: 'approve', row: c })}>
                          Approve
                        </Button>
                      ) : null}
                      {c.status === 'approved' && c.payout_to !== 'wallet' ? (
                        <Button size='small' variant='outlined' onClick={() => setAction({ kind: 'paid', row: c })}>
                          Mark paid
                        </Button>
                      ) : null}
                      {c.status === 'pending' || c.status === 'qualified' || c.status === 'approved' ? (
                        <Button size='small' variant='outlined' onClick={() => setAction({ kind: 'void', row: c })}>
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
        title={copy.title}
        body={action ? `${action.row.partner_name} / ${action.row.referee_email_masked} / ${formatUsd(action.row.reward_minor)}. ${copy.body}` : ''}
        fieldLabel={copy.field}
        fieldRequired={copy.required}
        confirmLabel={copy.label}
        danger={copy.danger}
        onClose={() => setAction(null)}
        onConfirm={run}
      />
    </div>
  )
}
