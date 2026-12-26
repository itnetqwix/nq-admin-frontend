import { useCallback, useEffect, useMemo, useState } from 'react'
import toast from 'react-hot-toast'
import { ops } from 'src/styles/opsSurface'
import { formatOpsDateTime } from 'src/utils/opsDateTime'
import { Box, Button, FormControl, Grid, InputLabel, MenuItem, Select, Stack, TextField, Typography } from 'src/components/ui/muiBridge'
import {
  cancelUserStoragePlan,
  getUserStorageHistory,
  releaseUserScheduledChange,
  resumeUserStoragePlan,
  setUserStorage
} from 'src/services/user360Api'
import { useAdminConfirm } from 'src/components/admin/useAdminConfirm'
import { NO_REVIEW_PERMISSION, useAccountPermissions } from 'src/hooks/useAccountPermissions'
import { OpsSurfaceCard } from './user360Shared'
import { KeyValueRow } from './user360Parts'

const PLAN_OPTIONS = [
  { id: 'free', label: 'Free' },
  { id: 'plus_5gb', label: 'Plus (50 GB)' },
  { id: 'pro_10gb', label: 'Pro (200 GB)' },
  { id: 'max_25gb', label: 'Max (500 GB)' }
]

function hasSubscriptionRenewLabel(storage) {
  if (!storage?.plan || storage.plan === 'free') return '—'
  if (storage.billingStatus === 'past_due') return 'Payment failing (grace period)'
  return storage.stripeSubscriptionId ? 'Auto-renews' : 'Ends on its own (prepaid / comp)'
}

function formatGb(bytes) {
  if (bytes == null || !Number.isFinite(Number(bytes))) return '—'
  const gb = Number(bytes) / (1024 * 1024 * 1024)
  return gb >= 10 ? `${Math.round(gb)} GB` : `${gb.toFixed(1)} GB`
}

export default function User360StoragePanel({ userId, storage, onRefresh }) {
  const { confirm, ConfirmDialog } = useAdminConfirm()
  const { canUpdateUsers } = useAccountPermissions()
  const [planId, setPlanId] = useState(storage?.plan || 'free')
  const [interval, setInterval] = useState(storage?.billingInterval || 'monthly')
  const [periodEnd, setPeriodEnd] = useState(
    storage?.periodEnd ? String(storage.periodEnd).slice(0, 10) : ''
  )
  const [busy, setBusy] = useState(false)
  const [history, setHistory] = useState([])

  const loadHistory = useCallback(async () => {
    if (!userId) return
    try {
      setHistory(await getUserStorageHistory(userId))
    } catch (_) {
      setHistory([])
    }
  }, [userId])

  useEffect(() => {
    void loadHistory()
  }, [loadHistory])

  const usedLabel = useMemo(
    () => `${formatGb(storage?.usedBytes)} / ${formatGb(storage?.quotaBytes)}`,
    [storage]
  )

  const hasSub = !!storage?.stripeSubscriptionId

  const runLifecycle = async (kind, title, message, run) => {
    const decision = await confirm({
      title,
      message,
      confirmLabel: kind,
      variant: 'warning',
      reasonRequired: true,
      reasonLabel: 'Why?'
    })
    if (!decision?.confirmed || !decision?.reason) return
    setBusy(true)
    try {
      await run(userId, decision.reason)
      toast.success('Done')
      onRefresh?.()
      void loadHistory()
    } catch (e) {
      toast.error(e?.message || 'Action failed')
    } finally {
      setBusy(false)
    }
  }

  const save = async () => {
    const decision = await confirm({
      title: 'Update Locker & recording?',
      message: `Set this user to ${planId}${periodEnd ? ` through ${periodEnd}` : ''}. Comp does not charge Stripe; a transaction row is written.`,
      confirmLabel: 'Update bundle',
      variant: 'warning',
      reasonRequired: true,
      reasonLabel: 'Why change bundle?'
    })
    if (!decision?.confirmed || !decision?.reason) return
    setBusy(true)
    const body = {
      planId,
      interval: planId === 'free' ? null : interval,
      periodEnd: periodEnd || null,
      syncQuotaFromCatalog: true,
      sendEmail: planId !== 'free',
      reason: decision.reason
    }
    try {
      try {
        await setUserStorage(userId, body)
      } catch (e) {
        if (e?.code !== 'LIVE_SUBSCRIPTION') throw e
        // The user pays by card. Setting a plan by hand would be overwritten or double-bill,
        // so require a second, explicit confirmation to cancel the subscription first.
        const replace = await confirm({
          title: 'This user has an active subscription',
          message:
            'Continuing cancels their card subscription immediately (no refund) and replaces it with this manual plan.',
          confirmLabel: 'Cancel subscription and replace',
          variant: 'error'
        })
        if (!replace?.confirmed) return
        await setUserStorage(userId, { ...body, replaceSubscription: true })
      }
      toast.success('Locker & recording updated')
      onRefresh?.()
      void loadHistory()
    } catch (e) {
      toast.error(e?.message || 'Bundle update failed')
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      {ConfirmDialog}
      <OpsSurfaceCard sx={{ mb: 3, bgcolor: ops.canvasSoft }}>
        <Typography sx={{ fontWeight: 600, mb: 1.5, letterSpacing: '-0.28px' }}>
          Locker & recording
        </Typography>
        <Grid container spacing={1.5} sx={{ mb: 2 }}>
          {KeyValueRow('Current', storage?.plan === 'plus_5gb' ? 'Plus' : storage?.plan === 'pro_10gb' ? 'Pro' : storage?.plan === 'max_25gb' ? 'Max' : storage?.plan || 'Free')}
          {KeyValueRow('Usage', usedLabel)}
          {KeyValueRow(
            'Recording',
            storage?.plan && storage.plan !== 'free' ? 'Included (peer must be Plus+ too)' : 'Off — upgrade to Plus'
          )}
          {KeyValueRow(
            'Period end',
            storage?.periodEnd ? formatOpsDateTime(storage.periodEnd) : '—'
          )}
          {KeyValueRow('Billing', storage?.billingInterval || '—')}
          {KeyValueRow('Stripe sub', storage?.stripeSubscriptionId || '—')}
          {KeyValueRow('Renewal', storage?.cancelAtPeriodEnd ? 'Cancelling at period end' : hasSubscriptionRenewLabel(storage))}
          {storage?.scheduledPlan
            ? KeyValueRow(
                'Scheduled change',
                `→ ${storage.scheduledPlan} on ${storage.scheduledAt ? formatOpsDateTime(storage.scheduledAt) : '?'}`
              )
            : null}
          {storage?.disputeStatus ? KeyValueRow('Billing dispute', storage.disputeStatus) : null}
          {KeyValueRow(
            'Last payment',
            storage?.lastInvoiceAmountCents != null
              ? `$${(Number(storage.lastInvoiceAmountCents) / 100).toFixed(2)} (${storage.lastPaymentMethod || '—'})`
              : '—'
          )}
        </Grid>
        {canUpdateUsers ? null : (
          <Typography sx={{ fontSize: 12, color: ops.mute, mb: 1 }}>{NO_REVIEW_PERMISSION}</Typography>
        )}
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ mb: 1.5 }}>
          <FormControl size='small' sx={{ minWidth: 160 }} disabled={!canUpdateUsers}>
            <InputLabel>Bundle</InputLabel>
            <Select
              label='Bundle'
              value={planId}
              onChange={e => setPlanId(e.target.value)}
            >
              {PLAN_OPTIONS.map(p => (
                <MenuItem key={p.id} value={p.id}>
                  {p.label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          {planId !== 'free' ? (
            <FormControl size='small' sx={{ minWidth: 140 }} disabled={!canUpdateUsers}>
              <InputLabel>Interval</InputLabel>
              <Select
                label='Interval'
                value={interval || 'monthly'}
                onChange={e => setInterval(e.target.value)}
              >
                <MenuItem value='monthly'>Monthly</MenuItem>
                <MenuItem value='yearly'>Yearly</MenuItem>
                <MenuItem value='one_time'>One-time</MenuItem>
              </Select>
            </FormControl>
          ) : null}
          {planId !== 'free' ? (
            <TextField
              size='small'
              type='date'
              label='Period end'
              InputLabelProps={{ shrink: true }}
              value={periodEnd}
              onChange={e => setPeriodEnd(e.target.value)}
              disabled={!canUpdateUsers}
            />
          ) : null}
        </Stack>
        <Box>
          <Button
            size='small'
            variant='contained'
            disabled={busy || !userId || !canUpdateUsers}
            onClick={() => void save()}
          >
            {busy ? 'Saving…' : 'Save bundle'}
          </Button>
        </Box>
        {hasSub ? (
          <Stack direction='row' spacing={1} sx={{ mt: 1.5 }}>
            {storage?.cancelAtPeriodEnd ? (
              <Button
                size='small'
                variant='outlined'
                disabled={busy || !canUpdateUsers}
                onClick={() =>
                  void runLifecycle(
                    'Resume',
                    'Resume this subscription?',
                    'Renewal will continue as normal.',
                    resumeUserStoragePlan
                  )
                }
              >
                Resume renewal
              </Button>
            ) : (
              <Button
                size='small'
                color='error'
                variant='outlined'
                disabled={busy || !canUpdateUsers}
                onClick={() =>
                  void runLifecycle(
                    'Cancel',
                    'Cancel at period end?',
                    'No refund. They keep the plan until the period ends, then revert to Free (files are kept).',
                    cancelUserStoragePlan
                  )
                }
              >
                Cancel at period end
              </Button>
            )}
            {storage?.scheduledPlan ? (
              <Button
                size='small'
                variant='outlined'
                disabled={busy || !canUpdateUsers}
                onClick={() =>
                  void runLifecycle(
                    'Remove change',
                    'Remove the scheduled plan change?',
                    'They stay on their current plan at renewal.',
                    releaseUserScheduledChange
                  )
                }
              >
                Remove scheduled change
              </Button>
            ) : null}
          </Stack>
        ) : null}
        {history.length > 0 ? (
          <Box sx={{ mt: 2 }}>
            <Typography sx={{ fontWeight: 600, fontSize: 13, mb: 0.5 }}>Plan change history</Typography>
            {history.map(h => (
              <Typography key={h.id} variant='caption' component='div' color='text.secondary' sx={{ mb: 0.5 }}>
                {formatOpsDateTime(h.at)} · {h.admin || 'admin'} · {h.before?.plan || '?'} → {h.after?.plan || '?'} · “
                {h.reason}”
              </Typography>
            ))}
          </Box>
        ) : null}
      </OpsSurfaceCard>
    </>
  )
}
