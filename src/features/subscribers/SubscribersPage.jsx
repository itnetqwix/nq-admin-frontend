import { useCallback, useEffect, useState } from 'react'
import {
  Box,
  Chip,
  FormControl,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  TextField,
  Typography
} from '@mui/material'
import Link from 'next/link'
import AdminPageShell from 'src/layouts/components/AdminPageShell'
import { getStorageSubscribers } from 'src/services/user360Api'
import { formatOpsDateTime } from 'src/utils/opsDateTime'

const PLAN_LABEL = { free: 'Free', plus_5gb: 'Plus', pro_10gb: 'Pro', max_25gb: 'Max' }

const PLAN_FILTERS = [
  { value: 'paid', label: 'All paid' },
  { value: 'all', label: 'Everyone' },
  { value: 'plus_5gb', label: 'Plus' },
  { value: 'pro_10gb', label: 'Pro' },
  { value: 'max_25gb', label: 'Max' },
  { value: 'free', label: 'Free' }
]

const STATUS_FILTERS = [
  { value: 'all', label: 'Any status' },
  { value: 'past_due', label: 'Past due' },
  { value: 'canceling', label: 'Cancelling' },
  { value: 'over_quota', label: 'Over quota' },
  { value: 'disputed', label: 'Billing dispute' }
]

function formatGb(bytes) {
  const n = Number(bytes)
  if (!Number.isFinite(n)) return '—'
  const gb = n / (1024 * 1024 * 1024)
  return gb >= 10 ? `${Math.round(gb)} GB` : gb >= 1 ? `${gb.toFixed(1)} GB` : `${Math.round(n / (1024 * 1024))} MB`
}

function StatusChips({ row }) {
  const chips = []
  if (row.billingStatus === 'past_due') chips.push({ label: 'Past due', color: 'error' })
  if (row.disputeStatus) chips.push({ label: `Dispute: ${row.disputeStatus}`, color: 'error' })
  if (row.graceEndsAt) chips.push({ label: `Grace ends ${new Date(row.graceEndsAt).toLocaleDateString()}`, color: 'warning' })
  if (row.scheduledPlan) chips.push({ label: `Moves to ${row.scheduledPlan}`, color: 'info' })
  if (row.cancelAtPeriodEnd && row.plan !== 'free') chips.push({ label: 'Cancelling', color: 'warning' })
  if (row.quotaBytes > 0 && row.usedBytes >= row.quotaBytes) chips.push({ label: 'Over quota', color: 'error' })
  else if (row.usagePct >= 90) chips.push({ label: 'Almost full', color: 'warning' })
  if (!row.hasSubscription && row.plan !== 'free') chips.push({ label: 'Manual / prepaid', color: 'default' })
  if (row.autopayEnabled && row.plan !== 'free') {
    chips.push({ label: row.autopayMethod === 'wallet' ? 'Auto-renew · wallet' : 'Auto-renew · card', color: 'info' })
  }
  if (row.walletRenewalFailed) chips.push({ label: 'Wallet renewal failed', color: 'error' })
  if (chips.length === 0) return <Chip size='small' label='OK' color='success' variant='outlined' />
  return (
    <Stack direction='row' spacing={0.5} flexWrap='wrap' useFlexGap>
      {chips.map(c => (
        <Chip key={c.label} size='small' label={c.label} color={c.color} variant='outlined' />
      ))}
    </Stack>
  )
}

function SummaryTile({ label, value, onClick, active }) {
  return (
    <Paper
      variant='outlined'
      onClick={onClick}
      sx={{
        px: 2,
        py: 1.25,
        minWidth: 130,
        cursor: onClick ? 'pointer' : 'default',
        borderColor: active ? 'primary.main' : undefined
      }}
    >
      <Typography variant='caption' color='text.secondary'>
        {label}
      </Typography>
      <Typography variant='h6'>{value ?? '—'}</Typography>
    </Paper>
  )
}

export default function SubscribersPage() {
  const [plan, setPlan] = useState('paid')
  const [status, setStatus] = useState('all')
  const [q, setQ] = useState('')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(0)
  const [limit, setLimit] = useState(25)
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    const t = setTimeout(() => {
      setSearch(q)
      setPage(0)
    }, 300)
    return () => clearTimeout(t)
  }, [q])

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      setData(await getStorageSubscribers({ plan, status, q: search, page: page + 1, limit }))
    } catch (e) {
      setError(e?.message || 'Could not load subscribers')
    } finally {
      setLoading(false)
    }
  }, [plan, status, search, page, limit])

  useEffect(() => {
    void load()
  }, [load])

  const summary = data?.summary
  const paidCount = summary
    ? Object.entries(summary.byPlan || {})
        .filter(([id]) => id !== 'free')
        .reduce((n, [, c]) => n + c, 0)
    : null
  const pick = value => {
    setStatus(value)
    setPage(0)
  }

  return (
    <AdminPageShell
      eyebrow='Revenue · plans'
      icon='mdi:account-credit-card-outline'
      title='Plans & subscribers.'
      subtitle='Who is on which Locker plan and who needs attention. Change a plan from the user’s 360 page — every change needs a reason and is logged.'
      actions={<Chip component={Link} href='/apps/pricing' label='Edit plan pricing' clickable variant='outlined' size='small' />}
    >
      <Stack direction='row' spacing={1.5} flexWrap='wrap' useFlexGap sx={{ mb: 2 }}>
        <SummaryTile label='Paid subscribers' value={paidCount} />
        <SummaryTile label='Past due' value={summary?.pastDue} onClick={() => pick('past_due')} active={status === 'past_due'} />
        <SummaryTile label='Cancelling' value={summary?.canceling} onClick={() => pick('canceling')} active={status === 'canceling'} />
        <SummaryTile label='Over quota' value={summary?.overQuota} onClick={() => pick('over_quota')} active={status === 'over_quota'} />
      </Stack>

      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ mb: 2 }}>
        <TextField size='small' label='Search name or email' value={q} onChange={e => setQ(e.target.value)} sx={{ minWidth: 240 }} />
        <FormControl size='small' sx={{ minWidth: 150 }}>
          <InputLabel>Plan</InputLabel>
          <Select
            label='Plan'
            value={plan}
            onChange={e => {
              setPlan(e.target.value)
              setPage(0)
            }}
          >
            {PLAN_FILTERS.map(o => (
              <MenuItem key={o.value} value={o.value}>
                {o.label}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
        <FormControl size='small' sx={{ minWidth: 150 }}>
          <InputLabel>Status</InputLabel>
          <Select label='Status' value={status} onChange={e => pick(e.target.value)}>
            {STATUS_FILTERS.map(o => (
              <MenuItem key={o.value} value={o.value}>
                {o.label}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      </Stack>

      {error ? (
        <Typography color='error' sx={{ mb: 1 }}>
          {error}
        </Typography>
      ) : null}

      <TableContainer component={Paper} variant='outlined'>
        <Table size='small'>
          <TableHead>
            <TableRow>
              <TableCell>User</TableCell>
              <TableCell>Plan</TableCell>
              <TableCell>Usage</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Period end</TableCell>
              <TableCell>Billing</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {(data?.subscribers || []).map(row => (
              <TableRow key={row.userId} hover>
                <TableCell>
                  <Link href={`/apps/users/${row.userId}`} style={{ textDecoration: 'none' }}>
                    <Typography variant='body2' sx={{ fontWeight: 600 }}>
                      {row.name || row.email}
                    </Typography>
                  </Link>
                  <Typography variant='caption' color='text.secondary'>
                    {row.email} · {row.accountType}
                  </Typography>
                </TableCell>
                <TableCell>{PLAN_LABEL[row.plan] || row.plan}</TableCell>
                <TableCell>
                  <Typography variant='body2'>
                    {formatGb(row.usedBytes)} / {formatGb(row.quotaBytes)} ({row.usagePct}%)
                  </Typography>
                </TableCell>
                <TableCell>
                  <StatusChips row={row} />
                </TableCell>
                <TableCell>{row.periodEnd ? formatOpsDateTime(row.periodEnd) : '—'}</TableCell>
                <TableCell>
                  {row.interval || '—'}
                  {row.lastInvoiceAmountCents != null ? ` · $${(row.lastInvoiceAmountCents / 100).toFixed(2)}` : ''}
                </TableCell>
              </TableRow>
            ))}
            {!loading && (data?.subscribers || []).length === 0 ? (
              <TableRow>
                <TableCell colSpan={6}>
                  <Box sx={{ py: 3, textAlign: 'center' }}>
                    <Typography color='text.secondary'>No users match these filters.</Typography>
                  </Box>
                </TableCell>
              </TableRow>
            ) : null}
          </TableBody>
        </Table>
        <TablePagination
          component='div'
          count={data?.total || 0}
          page={page}
          onPageChange={(_, p) => setPage(p)}
          rowsPerPage={limit}
          onRowsPerPageChange={e => {
            setLimit(Number(e.target.value))
            setPage(0)
          }}
          rowsPerPageOptions={[25, 50, 100]}
        />
      </TableContainer>
    </AdminPageShell>
  )
}
