import { useQuery } from '@tanstack/react-query'
import Box from '@mui/material/Box'
import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import Typography from '@mui/material/Typography'
import ChartCard from 'src/components/admin/charts/ChartCard'
import { getGrowthPlanRenewals } from 'src/services/peopleApi'
import { ops } from 'src/styles/opsSurface'
import { formatInt, formatPct } from 'src/utils/format'
import {
  failureRows,
  popupRows,
  reminderRows,
  renewalsEmpty,
  renewalsNote,
  renewalSummary,
  renewedByViaRows
} from './planRenewalsView'

const head = { fontFamily: ops.mono, fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.05em', color: ops.mute }
const num = { fontVariantNumeric: 'tabular-nums' }
const dash = v => (v === null || v === undefined ? '—' : formatPct(v, 0))

function Stat({ label, value, hint }) {
  return (
    <Box sx={{ minWidth: 120 }}>
      <Typography sx={{ fontSize: 22, fontWeight: 700, ...num }}>{value}</Typography>
      <Typography sx={{ fontSize: 12, color: ops.mute }}>{label}</Typography>
      {hint ? <Typography sx={{ fontSize: 11, color: ops.mute }}>{hint}</Typography> : null}
    </Box>
  )
}

function MiniTable({ label, headers, rows, render }) {
  if (!rows.length) return null
  return (
    <Box sx={{ mt: 2 }}>
      <Typography sx={{ fontSize: 12, fontWeight: 600, mb: 0.5 }}>{label}</Typography>
      <Table size='small' aria-label={label}>
        <TableHead>
          <TableRow>
            {headers.map((h, i) => (
              <TableCell key={h} align={i ? 'right' : 'left'} sx={head}>{h}</TableCell>
            ))}
          </TableRow>
        </TableHead>
        <TableBody>{rows.map(render)}</TableBody>
      </Table>
    </Box>
  )
}

/** Did plans renew or lapse, who is on auto-renew, why charges failed, and whether the reminders worked. */
export default function PlanRenewalsCard({ days }) {
  const q = useQuery({ queryKey: ['growth', 'plan-renewals', days], queryFn: () => getGrowthPlanRenewals(days) })
  const s = renewalSummary(q.data)
  return (
    <ChartCard title='Plan renewals' subtitle={`Last ${days} days`} loading={q.isLoading} error={q.error} empty={q.data && renewalsEmpty(q.data)}>
      {s ? (
        <>
          <Box sx={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
            <Stat label='Renewed' value={formatInt(s.renewed)} />
            <Stat label='Ended' value={formatInt(s.ended)} />
            <Stat label='Renewal rate' value={dash(s.renewalRate)} />
            <Stat label='Auto-renew switched on' value={formatInt(s.autopayOn)} hint={`${formatInt(s.autopayOff)} switched off`} />
            <Stat label='Failed wallet charges' value={formatInt(s.failedCharges)} />
          </Box>

          <MiniTable
            label='Renewed by'
            headers={['Payment method', 'Renewals']}
            rows={renewedByViaRows(q.data)}
            render={r => (
              <TableRow key={r.key}>
                <TableCell>{r.label}</TableCell>
                <TableCell align='right' sx={num}>{formatInt(r.count)}</TableCell>
              </TableRow>
            )}
          />
          <MiniTable
            label='Why wallet charges failed'
            headers={['Reason', 'Count']}
            rows={failureRows(q.data)}
            render={r => (
              <TableRow key={r.key}>
                <TableCell>{r.label}</TableCell>
                <TableCell align='right' sx={num}>{formatInt(r.count)}</TableCell>
              </TableRow>
            )}
          />
          <MiniTable
            label='Reminders sent'
            headers={['Reminder', 'Emails', 'Push']}
            rows={reminderRows(q.data)}
            render={r => (
              <TableRow key={r.key}>
                <TableCell>{r.label}</TableCell>
                <TableCell align='right' sx={num}>{formatInt(r.email)}</TableCell>
                <TableCell align='right' sx={num}>{formatInt(r.push)}</TableCell>
              </TableRow>
            )}
          />
          <MiniTable
            label='In-app “continue your plan” notice'
            headers={['Notice', 'Shown', 'Opened', 'Dismissed']}
            rows={popupRows(q.data)}
            render={r => (
              <TableRow key={r.key}>
                <TableCell>{r.label}</TableCell>
                <TableCell align='right' sx={num}>{formatInt(r.shown)}</TableCell>
                <TableCell align='right' sx={num}>
                  {formatInt(r.clicked)}
                  <Box component='span' sx={{ color: ops.mute }}> · {dash(r.clickRate)}</Box>
                </TableCell>
                <TableCell align='right' sx={num}>{formatInt(r.dismissed)}</TableCell>
              </TableRow>
            )}
          />
          <Typography sx={{ fontSize: 12, color: ops.mute, mt: 1.5 }}>{renewalsNote(q.data)}</Typography>
        </>
      ) : null}
    </ChartCard>
  )
}
