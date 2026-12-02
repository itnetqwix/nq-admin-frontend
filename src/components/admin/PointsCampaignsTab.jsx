import { useCallback, useContext, useEffect, useState } from 'react'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import MenuItem from '@mui/material/MenuItem'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'

import AdminDataGrid from 'src/components/admin/AdminDataGrid'
import AdminGridContainer from 'src/components/admin/AdminGridContainer'
import OpsSurfaceCard from 'src/components/admin/OpsSurfaceCard'
import { AbilityContext } from 'src/layouts/components/acl/Can'
import { createPointsCampaign, getPointsCampaigns, setPointsCampaignStatus } from 'src/services/referralAdminApi'

const fmtWhen = v => (v ? new Date(v).toLocaleString() : '—')
const toLocalInput = d => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16)

const blank = () => {
  const start = new Date()
  const end = new Date(Date.now() + 2 * 86400000)
  return {
    name: '',
    kind: 'multiplier',
    multiplier: '2',
    bonusPoints: '',
    startsAt: toLocalInput(start),
    endsAt: toLocalInput(end),
    roles: '',
    perUserCapPoints: '',
    totalBudgetPoints: ''
  }
}

const describe = c =>
  c.kind === 'multiplier' ? `${(c.multiplierBps / 10000).toFixed(2).replace(/\.?0+$/, '')}x points` : `+${c.bonusPoints} points`

/** Time-boxed bonuses (launch bonus, double-points weekend). Bonuses are separate ledger rows and count toward the budget. */
const PointsCampaignsTab = () => {
  const ability = useContext(AbilityContext)
  const canWrite = ability?.can('update', 'admin-nav-points') ?? true
  const [rows, setRows] = useState([])
  const [form, setForm] = useState(blank())
  const [msg, setMsg] = useState(null)
  const [busy, setBusy] = useState(false)

  const load = useCallback(async () => {
    try {
      const list = await getPointsCampaigns()
      setRows((list ?? []).map(c => ({ id: String(c._id), ...c })))
    } catch (e) {
      setMsg({ severity: 'error', text: e.message })
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }))

  const create = async () => {
    setBusy(true)
    setMsg(null)
    try {
      await createPointsCampaign({
        name: form.name,
        kind: form.kind,
        multiplierBps: form.kind === 'multiplier' ? Math.round(Number(form.multiplier) * 10000) : undefined,
        bonusPoints: form.kind === 'bonus' ? Number(form.bonusPoints) : undefined,
        startsAt: new Date(form.startsAt).toISOString(),
        endsAt: new Date(form.endsAt).toISOString(),
        roles: form.roles
          .split(',')
          .map(x => x.trim())
          .filter(Boolean),
        perUserCapPoints: Number(form.perUserCapPoints || 0),
        totalBudgetPoints: Number(form.totalBudgetPoints || 0)
      })
      setForm(blank())
      setMsg({ severity: 'success', text: 'Campaign created. It starts at its start time.' })
      await load()
    } catch (e) {
      setMsg({ severity: 'error', text: e.message })
    } finally {
      setBusy(false)
    }
  }

  const change = async (id, status) => {
    setMsg(null)
    try {
      await setPointsCampaignStatus(id, status)
      await load()
    } catch (e) {
      setMsg({ severity: 'error', text: e.message })
    }
  }

  const cols = [
    { field: 'name', headerName: 'Campaign', flex: 1, minWidth: 180 },
    { field: 'what', headerName: 'Bonus', width: 120, valueGetter: p => describe(p.row) },
    { field: 'status', headerName: 'Status', width: 100 },
    { field: 'startsAt', headerName: 'Starts', width: 170, valueGetter: p => fmtWhen(p.row.startsAt) },
    { field: 'endsAt', headerName: 'Ends', width: 170, valueGetter: p => fmtWhen(p.row.endsAt) },
    {
      field: 'issuedPoints',
      headerName: 'Issued',
      width: 130,
      valueGetter: p => `${p.row.issuedPoints ?? 0}${p.row.totalBudgetPoints ? ` / ${p.row.totalBudgetPoints}` : ''} pts`
    },
    {
      field: 'actions',
      headerName: '',
      width: 200,
      sortable: false,
      renderCell: p => (
        <Box sx={{ display: 'flex', gap: 1 }}>
          {p.row.status === 'active' ? (
            <Button size='small' variant='outlined' disabled={!canWrite} onClick={() => change(p.row.id, 'paused')}>
              Pause
            </Button>
          ) : null}
          {p.row.status === 'paused' ? (
            <Button size='small' variant='outlined' disabled={!canWrite} onClick={() => change(p.row.id, 'active')}>
              Resume
            </Button>
          ) : null}
          {p.row.status !== 'ended' ? (
            <Button size='small' color='error' variant='outlined' disabled={!canWrite} onClick={() => change(p.row.id, 'ended')}>
              End now
            </Button>
          ) : null}
        </Box>
      )
    }
  ]

  return (
    <>
      {msg ? <Alert severity={msg.severity} sx={{ mb: 2 }}>{msg.text}</Alert> : null}
      <Typography sx={{ fontWeight: 600, mb: 0.5 }}>Campaigns.</Typography>
      <Typography sx={{ fontSize: 13, mb: 1.5 }}>
        A bonus on top of normal points for a set time. It counts toward the monthly budget, never exceeds the
        stacking ceiling in Settings, and is taken back if the lesson is refunded. Leave a cap at 0 for no limit.
      </Typography>
      <OpsSurfaceCard sx={{ p: 0, overflow: 'hidden', mb: 3 }}>
        <AdminGridContainer>
          <AdminDataGrid rows={rows} columns={cols} />
        </AdminGridContainer>
      </OpsSurfaceCard>

      <Typography sx={{ fontWeight: 600, mb: 1 }}>New campaign.</Typography>
      <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' } }}>
        <TextField size='small' label='Name' value={form.name} onChange={set('name')} />
        <TextField select size='small' label='Type' value={form.kind} onChange={set('kind')}>
          <MenuItem value='multiplier'>Multiplier (for example 2x)</MenuItem>
          <MenuItem value='bonus'>Flat bonus per award</MenuItem>
        </TextField>
        {form.kind === 'multiplier' ? (
          <TextField size='small' type='number' label='Multiplier (2 = double)' value={form.multiplier} onChange={set('multiplier')} />
        ) : (
          <TextField size='small' type='number' label='Bonus points per award' value={form.bonusPoints} onChange={set('bonusPoints')} />
        )}
        <TextField size='small' type='datetime-local' label='Starts' value={form.startsAt} onChange={set('startsAt')} InputLabelProps={{ shrink: true }} />
        <TextField size='small' type='datetime-local' label='Ends' value={form.endsAt} onChange={set('endsAt')} InputLabelProps={{ shrink: true }} />
        <TextField size='small' label='Only for (Trainee, Trainer; empty = everyone)' value={form.roles} onChange={set('roles')} />
        <TextField size='small' type='number' label='Max bonus per person (pts)' value={form.perUserCapPoints} onChange={set('perUserCapPoints')} />
        <TextField size='small' type='number' label='Max total bonus (pts)' value={form.totalBudgetPoints} onChange={set('totalBudgetPoints')} />
      </Box>
      <Button sx={{ mt: 2 }} variant='contained' onClick={create} disabled={busy || !canWrite || form.name.trim().length < 3}>
        Create campaign
      </Button>
    </>
  )
}

export default PointsCampaignsTab
