import { useQuery } from '@tanstack/react-query'
import Box from '@mui/material/Box'
import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import Typography from '@mui/material/Typography'
import ChartCard from 'src/components/admin/charts/ChartCard'
import { getGrowthPlanNudges } from 'src/services/peopleApi'
import { ops } from 'src/styles/opsSurface'
import { formatInt, formatPct } from 'src/utils/format'
import { planNudgeNote, planNudgeRows } from './planNudgeView'

/** Which upgrade prompts get seen, clicked, dismissed and lead to a purchase. */
export default function PlanNudgeFunnelCard({ days }) {
  const q = useQuery({ queryKey: ['growth', 'plan-nudges', days], queryFn: () => getGrowthPlanNudges(days) })
  const rows = planNudgeRows(q.data)
  const note = planNudgeNote(q.data)
  const rate = v => (v === null || v === undefined ? '—' : formatPct(v, 0))
  return (
    <ChartCard title='Upgrade prompts' subtitle={`Last ${days} days`} loading={q.isLoading} error={q.error} empty={q.data && !rows.length}>
      <Table size='small' aria-label='Upgrade prompt funnel'>
        <TableHead>
          <TableRow>
            {['Prompt', 'Shown', 'Clicked', 'Dismissed', 'Bought'].map((h, i) => (
              <TableCell key={h} align={i ? 'right' : 'left'} sx={{ fontFamily: ops.mono, fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.05em', color: ops.mute }}>{h}</TableCell>
            ))}
          </TableRow>
        </TableHead>
        <TableBody>
          {rows.map(r => (
            <TableRow key={r.key}>
              <TableCell>{r.label}</TableCell>
              <TableCell align='right' sx={{ fontVariantNumeric: 'tabular-nums' }}>{formatInt(r.shown)}</TableCell>
              <TableCell align='right' sx={{ fontVariantNumeric: 'tabular-nums' }}>
                {formatInt(r.clicked)}
                <Box component='span' sx={{ color: ops.mute }}> · {rate(r.clickRate)}</Box>
              </TableCell>
              <TableCell align='right' sx={{ fontVariantNumeric: 'tabular-nums' }}>
                {formatInt(r.dismissed)}
                <Box component='span' sx={{ color: ops.mute }}> · {rate(r.dismissRate)}</Box>
              </TableCell>
              <TableCell align='right' sx={{ fontVariantNumeric: 'tabular-nums' }}>
                {formatInt(r.purchased)}
                <Box component='span' sx={{ color: ops.mute }}> · {rate(r.purchaseRate)}</Box>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      {note ? <Typography sx={{ fontSize: 12, color: ops.mute, mt: 1.5 }}>{note}</Typography> : null}
    </ChartCard>
  )
}
