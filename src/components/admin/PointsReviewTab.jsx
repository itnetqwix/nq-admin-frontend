import { useCallback, useContext, useEffect, useState } from 'react'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'

import AdminDataGrid from 'src/components/admin/AdminDataGrid'
import AdminGridContainer from 'src/components/admin/AdminGridContainer'
import OpsSurfaceCard from 'src/components/admin/OpsSurfaceCard'
import { AbilityContext } from 'src/layouts/components/acl/Can'
import {
  decideHeldReferral,
  decidePointsApproval,
  getHeldReferrals,
  getPointsApprovals,
  setPointsBlock
} from 'src/services/referralAdminApi'

const fmtMoney = minor =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format((Number(minor) || 0) / 100)
const fmtWhen = v => (v ? new Date(v).toLocaleString() : '—')
const who = u => (u && typeof u === 'object' ? `${u.fullname || ''} ${u.email ? `(${u.email})` : ''}`.trim() : String(u || ''))

const REASONS = {
  shared_device: 'Same device used by both accounts',
  ip_cluster: 'Several invited accounts share one network'
}

/**
 * Everything waiting on a person: big adjustments and redemptions (second admin), referrals held
 * by the abuse checks, and a switch to stop one account earning or redeeming.
 */
const PointsReviewTab = () => {
  const ability = useContext(AbilityContext)
  const canWrite = ability?.can('update', 'admin-nav-points') ?? true
  const [approvals, setApprovals] = useState([])
  const [held, setHeld] = useState([])
  const [msg, setMsg] = useState(null)
  const [busy, setBusy] = useState('')
  const [block, setBlock] = useState({ userId: '', reason: '' })

  const load = useCallback(async () => {
    try {
      const [a, h] = await Promise.all([getPointsApprovals('pending'), getHeldReferrals('held')])
      setApprovals((a?.items ?? []).map(x => ({ id: String(x._id), ...x })))
      setHeld(h ?? [])
    } catch (e) {
      setMsg({ severity: 'error', text: e.message })
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const run = async (key, fn, okText) => {
    setBusy(key)
    setMsg(null)
    try {
      await fn()
      setMsg({ severity: 'success', text: okText })
      await load()
    } catch (e) {
      setMsg({ severity: 'error', text: e.message })
    } finally {
      setBusy('')
    }
  }

  const approvalCols = [
    { field: 'kind', headerName: 'Type', width: 110 },
    { field: 'user_id', headerName: 'Person', flex: 1, minWidth: 220, valueGetter: p => who(p.row.user_id) },
    {
      field: 'points',
      headerName: 'Points',
      width: 100,
      valueGetter: p => (p.row.kind === 'adjustment' && p.row.points > 0 ? `+${p.row.points}` : p.row.points)
    },
    {
      field: 'amount_minor',
      headerName: 'Wallet credit',
      width: 120,
      valueGetter: p => (p.row.kind === 'redemption' ? fmtMoney(p.row.amount_minor) : '—')
    },
    { field: 'reason', headerName: 'Reason', flex: 1, minWidth: 180 },
    { field: 'createdAt', headerName: 'Requested', width: 170, valueGetter: p => fmtWhen(p.row.createdAt) },
    {
      field: 'actions',
      headerName: '',
      width: 210,
      sortable: false,
      renderCell: p => (
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button
            size='small'
            variant='contained'
            disabled={!canWrite || busy === p.row.id}
            onClick={() => run(p.row.id, () => decidePointsApproval(p.row.id, 'approve'), 'Approved.')}
          >
            Approve
          </Button>
          <Button
            size='small'
            variant='outlined'
            color='error'
            disabled={!canWrite || busy === p.row.id}
            onClick={() => run(p.row.id, () => decidePointsApproval(p.row.id, 'reject'), 'Rejected.')}
          >
            Reject
          </Button>
        </Box>
      )
    }
  ]

  const heldCols = [
    { field: 'referrer', headerName: 'Invited by', flex: 1, minWidth: 220, valueGetter: p => who(p.row.referrer) },
    { field: 'referee', headerName: 'New user', flex: 1, minWidth: 220, valueGetter: p => who(p.row.referee) },
    { field: 'reason', headerName: 'Why held', flex: 1, minWidth: 220, valueGetter: p => REASONS[p.row.reason] || p.row.reason },
    { field: 'heldAt', headerName: 'Held', width: 170, valueGetter: p => fmtWhen(p.row.heldAt) },
    {
      field: 'actions',
      headerName: '',
      width: 190,
      sortable: false,
      renderCell: p => (
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button
            size='small'
            variant='contained'
            disabled={!canWrite || busy === p.row.id}
            onClick={() => run(p.row.id, () => decideHeldReferral(p.row.id, 'approve'), 'Referral paid.')}
          >
            Pay
          </Button>
          <Button
            size='small'
            variant='outlined'
            color='error'
            disabled={!canWrite || busy === p.row.id}
            onClick={() => run(p.row.id, () => decideHeldReferral(p.row.id, 'void'), 'Referral voided.')}
          >
            Void
          </Button>
        </Box>
      )
    }
  ]

  return (
    <>
      {msg ? <Alert severity={msg.severity} sx={{ mb: 2 }}>{msg.text}</Alert> : null}

      <Typography sx={{ fontWeight: 600, mb: 0.5 }}>Waiting for a second admin.</Typography>
      <Typography sx={{ fontSize: 13, mb: 1.5 }}>
        Large manual adjustments and big redemptions. You cannot approve an adjustment you requested yourself. The
        thresholds are in Settings.
      </Typography>
      <OpsSurfaceCard sx={{ p: 0, overflow: 'hidden', mb: 3 }}>
        <AdminGridContainer>
          <AdminDataGrid rows={approvals} columns={approvalCols} />
        </AdminGridContainer>
      </OpsSurfaceCard>

      <Typography sx={{ fontWeight: 600, mb: 0.5 }}>Referrals on hold.</Typography>
      <Typography sx={{ fontSize: 13, mb: 1.5 }}>
        Flagged by the device and network checks. Pay it if the two people are genuinely different (for example a
        family on one connection), or void it.
      </Typography>
      <OpsSurfaceCard sx={{ p: 0, overflow: 'hidden', mb: 3 }}>
        <AdminGridContainer>
          <AdminDataGrid rows={held} columns={heldCols} />
        </AdminGridContainer>
      </OpsSurfaceCard>

      <Typography sx={{ fontWeight: 600, mb: 0.5 }}>Stop one account earning or redeeming.</Typography>
      <Typography sx={{ fontSize: 13, mb: 1.5 }}>
        For abuse, internal or test accounts. Their balance stays; they just cannot earn or redeem until you unblock.
      </Typography>
      <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', md: '2fr 3fr auto auto' } }}>
        <TextField size='small' label='User ID' value={block.userId} onChange={e => setBlock(b => ({ ...b, userId: e.target.value }))} />
        <TextField size='small' label='Reason (audited)' value={block.reason} onChange={e => setBlock(b => ({ ...b, reason: e.target.value }))} />
        <Button
          variant='contained'
          color='error'
          disabled={!canWrite || !block.userId || block.reason.trim().length < 3}
          onClick={() =>
            run('block', () => setPointsBlock({ userId: block.userId.trim(), blocked: true, reason: block.reason }), 'Account blocked from points.')
          }
        >
          Block
        </Button>
        <Button
          variant='outlined'
          disabled={!canWrite || !block.userId}
          onClick={() => run('unblock', () => setPointsBlock({ userId: block.userId.trim(), blocked: false }), 'Account unblocked.')}
        >
          Unblock
        </Button>
      </Box>
    </>
  )
}

export default PointsReviewTab
