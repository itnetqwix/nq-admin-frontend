import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import AdminErrorAlert from 'src/components/admin/AdminErrorAlert'
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  MenuItem,
  Stack,
  TextField,
  Typography
} from 'src/components/ui/muiBridge'
import { getPartner, listPartnerReferrals } from 'src/services/affiliateApi'
import { ops } from 'src/theme/tokens'
import { describeHold, formatUsd, referralStage } from './affiliateHelpers'
import { EmptyRow, StatusChip, Th, UtcTime } from './shared'

const STATUSES = ['', 'pending', 'qualified', 'approved', 'paid', 'voided']
const PAGE_SIZE = 25

function Funnel({ stats }) {
  const items = [
    ['Clicks', stats?.clicks],
    ['Sign-ups', stats?.signups],
    ['Took a lesson', (stats?.qualified ?? 0) + (stats?.approved ?? 0) + (stats?.paid ?? 0)],
    ['Owed', formatUsd(stats?.approved_reward_minor)],
    ['Paid', formatUsd(stats?.paid_reward_minor)]
  ]
  return (
    <Stack direction='row' spacing={3} flexWrap='wrap' sx={{ mb: 2 }}>
      {items.map(([label, value]) => (
        <Box key={label}>
          <Typography variant='caption' sx={{ color: 'var(--nq-mute)' }}>
            {label}
          </Typography>
          <Typography variant='h6'>{value ?? 0}</Typography>
        </Box>
      ))}
    </Stack>
  )
}

/** Everyone one affiliate brought in: who, how they arrived, where they are, and what it earned. */
export default function ReferralsDialog({ partnerId, onClose }) {
  const [status, setStatus] = useState('')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)

  const partner = useQuery({
    queryKey: ['affiliates', 'partner', partnerId],
    queryFn: () => getPartner(partnerId),
    enabled: Boolean(partnerId)
  })
  const filters = { status: status || undefined, q: search.trim() || undefined, page, pageSize: PAGE_SIZE }
  const list = useQuery({
    queryKey: ['affiliates', 'referrals', partnerId, filters],
    queryFn: () => listPartnerReferrals(partnerId, filters),
    enabled: Boolean(partnerId)
  })
  const rows = list.data?.items || []
  const total = list.data?.total ?? 0
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE))
  const p = partner.data

  return (
    <Dialog open={Boolean(partnerId)} onClose={onClose} fullWidth maxWidth='xl'>
      <DialogTitle>{p ? `${p.display_name || p.name}: members they brought in` : 'Members'}</DialogTitle>
      <DialogContent dividers>
        <AdminErrorAlert error={partner.error} onRetry={() => partner.refetch()} sx={{ mb: 2 }} />
        {p ? (
          <Typography variant='body2' sx={{ color: 'var(--nq-mute)', mb: 2 }}>
            Code {p.code} · {p.kind === 'member' ? 'NetQwix member' : 'External partner'} · {p.status}. Emails are
            masked here; open the member in People for the full record.
          </Typography>
        ) : null}
        <Funnel stats={p?.stats} />
        <Stack direction='row' spacing={2} alignItems='flex-end' flexWrap='wrap' sx={{ mb: 2 }}>
          <TextField
            label='Search name or email'
            value={search}
            onChange={e => {
              setSearch(e.target.value)
              setPage(1)
            }}
          />
          <TextField
            select
            label='Status'
            value={status}
            onChange={e => {
              setStatus(e.target.value)
              setPage(1)
            }}
          >
            {STATUSES.map(s => (
              <MenuItem key={s || 'all'} value={s}>
                {s || 'All'}
              </MenuItem>
            ))}
          </TextField>
        </Stack>
        <AdminErrorAlert error={list.error} onRetry={() => list.refetch()} sx={{ mb: 2 }} />
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr>
                <Th>Member</Th>
                <Th>Joined (UTC)</Th>
                <Th>How they arrived</Th>
                <Th>Where</Th>
                <Th>Progress</Th>
                <Th align='right'>Reward</Th>
                <Th>Discount given</Th>
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 ? <EmptyRow cols={7} loading={list.isLoading} text='No members yet.' /> : null}
              {rows.map(r => (
                <tr key={r._id} style={{ borderBottom: '1px solid var(--nq-hairline)', verticalAlign: 'top' }}>
                  <td style={{ padding: '8px 12px' }}>
                    <div>{r.account_removed ? <em>Account removed</em> : r.name || '—'}</div>
                    <div style={{ fontSize: 12, color: 'var(--nq-mute)' }}>
                      {r.email_masked || '—'} {r.account_type ? `· ${r.account_type}` : ''}
                    </div>
                  </td>
                  <td style={{ padding: '8px 12px', fontSize: 12 }}>
                    <UtcTime value={r.joined_at} />
                  </td>
                  <td style={{ padding: '8px 12px', fontSize: 13 }}>
                    <div>
                      {r.via === 'link'
                        ? `Link${r.link_label || r.link_slug ? `: ${r.link_label || r.link_slug}` : ''}`
                        : r.via === 'link_unrecorded'
                        ? 'Link (click not recorded)'
                        : 'Typed the code'}
                    </div>
                    {r.utm_source || r.utm_campaign ? (
                      <div style={{ fontSize: 12, color: 'var(--nq-mute)' }}>
                        {[r.utm_source, r.utm_campaign].filter(Boolean).join(' · ')}
                      </div>
                    ) : null}
                  </td>
                  <td style={{ padding: '8px 12px', fontSize: 13 }}>
                    {[r.country, r.platform].filter(Boolean).join(' · ') || '—'}
                  </td>
                  <td style={{ padding: '8px 12px' }}>
                    <StatusChip status={r.status} />
                    <div style={{ fontSize: 12, color: 'var(--nq-mute)' }}>{referralStage(r)}</div>
                    {r.qualified_at ? (
                      <div style={{ fontSize: 11, color: 'var(--nq-mute)' }}>
                        First lesson <UtcTime value={r.qualified_at} />
                      </div>
                    ) : null}
                    {r.hold_reason ? (
                      <div style={{ fontSize: 12, color: ops.warningFg }}>
                        Needs review: {describeHold(r.hold_reason)}
                      </div>
                    ) : null}
                    {r.voided_reason ? (
                      <div style={{ fontSize: 12, color: 'var(--nq-mute)' }}>Reason: {r.voided_reason}</div>
                    ) : null}
                  </td>
                  <td style={{ padding: '8px 12px', textAlign: 'right' }}>
                    <div>{r.status === 'pending' || r.status === 'voided' ? '—' : formatUsd(r.reward_minor)}</div>
                    {r.lessons_earning > 0 ? (
                      <div style={{ fontSize: 11, color: 'var(--nq-mute)' }}>
                        {r.lessons_earning} follow-on lesson{r.lessons_earning > 1 ? 's' : ''}:{' '}
                        {formatUsd(r.follow_on_minor)}
                      </div>
                    ) : null}
                  </td>
                  <td style={{ padding: '8px 12px', fontSize: 12 }}>
                    {r.referee_discount
                      ? r.referee_discount.used
                        ? `Used: ${formatUsd(r.referee_discount.amount_minor)} off`
                        : 'Promised, not used yet'
                      : 'None'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Stack direction='row' spacing={2} alignItems='center' justifyContent='flex-end' sx={{ mt: 2 }}>
          <Typography variant='caption'>
            {total} member{total === 1 ? '' : 's'} · page {Math.min(page, pages)} of {pages}
          </Typography>
          <Button size='small' variant='outlined' disabled={page <= 1} onClick={() => setPage(x => x - 1)}>
            Previous
          </Button>
          <Button size='small' variant='outlined' disabled={page >= pages} onClick={() => setPage(x => x + 1)}>
            Next
          </Button>
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Close</Button>
      </DialogActions>
    </Dialog>
  )
}
