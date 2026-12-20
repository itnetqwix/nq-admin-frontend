import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import OpsMetricTile from 'src/components/admin/OpsMetricTile'
import AdminErrorAlert from 'src/components/admin/AdminErrorAlert'
import { Grid, TextField, MenuItem, Typography } from 'src/components/ui/muiBridge'
import { getAffiliateSummary } from 'src/services/affiliateApi'
import { formatUsd } from './affiliateHelpers'
import { EmptyRow, Th } from './shared'

const RANGES = [7, 30, 90]

export default function OverviewTab() {
  const [days, setDays] = useState(30)
  const q = useQuery({ queryKey: ['affiliates', 'summary', days], queryFn: () => getAffiliateSummary(days) })
  const s = q.data || {}
  const top = s.top_partners || []

  return (
    <div>
      <div style={{ marginBottom: 16 }}>
        <TextField select label='Window' value={days} onChange={e => setDays(e.target.value)}>
          {RANGES.map(d => (
            <MenuItem key={d} value={d}>
              Last {d} days
            </MenuItem>
          ))}
        </TextField>
      </div>
      <AdminErrorAlert error={q.error} onRetry={() => q.refetch()} sx={{ mb: 2 }} />
      <Grid container spacing={2} sx={{ mb: 3 }}>
        {[
          ['Active partners', s.partners_active ?? 0, 'default'],
          ['Clicks', s.clicks ?? 0, 'default'],
          ['Sign-ups', s.signups ?? 0, 'accent'],
          ['Qualified', s.qualified ?? 0, 'accent'],
          ['Awaiting review', s.pending_review ?? 0, 'warn'],
          ['Approved reward', formatUsd(s.approved_reward_minor), 'warn'],
          ['Paid reward', formatUsd(s.paid_reward_minor), 'success']
        ].map(([label, value, tone]) => (
          <Grid item xs={12} sm={6} md={3} key={label}>
            <OpsMetricTile label={label} value={String(value)} tone={tone} />
          </Grid>
        ))}
      </Grid>
      <Typography variant='h6' sx={{ mb: 1 }}>
        Top partners
      </Typography>
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead>
          <tr>
            <Th>Partner</Th>
            <Th align='right'>Sign-ups</Th>
            <Th align='right'>Qualified</Th>
            <Th align='right'>Reward</Th>
          </tr>
        </thead>
        <tbody>
          {top.length === 0 ? <EmptyRow cols={4} loading={q.isLoading} text='No partner activity in this window.' /> : null}
          {top.map(p => (
            <tr key={p.partner_id}>
              <td style={{ padding: '8px 12px' }}>{p.name}</td>
              <td style={{ padding: '8px 12px', textAlign: 'right' }}>{p.signups}</td>
              <td style={{ padding: '8px 12px', textAlign: 'right' }}>{p.qualified}</td>
              <td style={{ padding: '8px 12px', textAlign: 'right' }}>{formatUsd(p.reward_minor)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
