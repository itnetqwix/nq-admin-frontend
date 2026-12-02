import { useCallback, useContext, useEffect, useRef, useState } from 'react'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import FormControlLabel from '@mui/material/FormControlLabel'
import MenuItem from '@mui/material/MenuItem'
import Switch from '@mui/material/Switch'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'

import OpsSurfaceCard from 'src/components/admin/OpsSurfaceCard'
import { AbilityContext } from 'src/layouts/components/acl/Can'
import { simulateImpact } from 'src/components/admin/pointsImpact'
import { adjustUserPoints, getPointsConfig, updatePointsConfig } from 'src/services/referralAdminApi'

const toDollars = minor => (Number(minor) || 0) / 100
const newKey = () => (typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : `k${Date.now()}${Math.random().toString(36).slice(2, 10)}`)
const ratesToText = rates => Object.entries(rates || {}).map(([c, n]) => `${c}:${n}`).join(', ')
const textToRates = text =>
  Object.fromEntries(
    String(text || '')
      .split(',')
      .map(x => x.trim())
      .filter(Boolean)
      .map(x => x.split(':').map(y => y.trim()))
      .filter(([c, n]) => c && Number(n) > 0)
      .map(([c, n]) => [c.toLowerCase(), Number(n)])
  )

const policyToForm = p => ({
  pairWeeklyLessonCap: p.pairWeeklyLessonCap ?? 2,
  referralFlagAction: p.referralFlagAction ?? 'hold',
  ipClusterLimit: p.ipClusterLimit ?? 3,
  refereeLessonsRequired: p.refereeLessonsRequired ?? 1,
  redeemMinAccountAgeHours: p.redeemMinAccountAgeHours ?? 24,
  redeemMinCompletedLessons: p.redeemMinCompletedLessons ?? 1,
  redeemReviewAboveDollars: toDollars(p.redeemReviewAboveMinor ?? 1000),
  redeemVelocityPerDay: p.redeemVelocityPerDay ?? 3,
  adjustApprovalAbovePoints: p.adjustApprovalAbovePoints ?? 500,
  adjustDailyLimitPoints: p.adjustDailyLimitPoints ?? 5000,
  monthlyBudgetDollars: toDollars(p.monthlyBudgetMinor ?? 0),
  budgetAlertPct: p.budgetAlertPct ?? 80,
  spikeFactor: p.spikeFactor ?? 3,
  spikeFloor: p.spikeFloor ?? 500,
  userWeekPointsLimit: p.userWeekPointsLimit ?? 150,
  campaignMaxMultiplier: (p.campaignMaxMultiplierBps ?? 20000) / 10000,
  rateByCurrencyText: ratesToText(p.rateByCurrency)
})

/** Admin controls for points redemption (rate, step, daily/monthly caps) and manual per-user adjustments. */
const PointsSettingsCard = () => {
  const ability = useContext(AbilityContext)
  const canWrite = ability?.can('update', 'admin-nav-points') ?? true
  const [reason, setReason] = useState('')
  const [form, setForm] = useState(null)
  const [msg, setMsg] = useState(null)
  const [saving, setSaving] = useState(false)
  const [rules, setRules] = useState([])
  const [referral, setReferral] = useState([])
  const [adj, setAdj] = useState({ userId: '', points: '', reason: '' })
  const adjKey = useRef(newKey())

  const load = useCallback(async () => {
    try {
      const c = await getPointsConfig()
      setForm({
        enabled: !!c.enabled,
        pointsPerDollar: c.pointsPerDollar,
        minRedeemPoints: c.minRedeemPoints,
        redeemStepPoints: c.redeemStepPoints,
        dailyCapDollars: toDollars(c.dailyRedeemCapMinor),
        monthlyCapDollars: toDollars(c.monthlyRedeemCapMinor),
        expiryEnabled: !!c.expiryEnabled,
        expiryMonths: c.expiryMonths,
        expiryWarnDays: c.expiryWarnDays,
        milestones: (c.milestones || []).join(', '),
        maxPointsPerAction: c.maxPointsPerAction,
        minLessonMinutes: c.minLessonMinutes ?? 10,
        minPaidDollars: toDollars(c.minPaidMinor ?? 1000),
        awardDelayHours: c.awardDelayHours ?? 48,
        referralWeeklyCap: c.referralWeeklyCap ?? 5,
        referralLifetimeCap: c.referralLifetimeCap ?? 50,
        ...policyToForm(c.policy || {})
      })
      setRules(
        (c.earnRules || []).map(r => ({
          actionKey: r.actionKey,
          label: r.label,
          roles: (r.roles || []).join(', '),
          points: r.points,
          enabled: r.enabled !== false,
          weeklyCap: r.weeklyCap ?? '',
          dailyCap: r.dailyCap ?? ''
        }))
      )
      setReferral((c.referral || []).map(r => ({ ...r })))
    } catch (e) {
      setMsg({ severity: 'error', text: e.message })
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const set = key => e => setForm(f => ({ ...f, [key]: e.target.value }))
  const setRule = (i, key) => e => setRules(rs => rs.map((x, j) => (j === i ? { ...x, [key]: e.target.value } : x)))
  const setRef = (i, key) => e => setReferral(rs => rs.map((x, j) => (j === i ? { ...x, [key]: e.target.value } : x)))

  const save = async () => {
    setSaving(true)
    setMsg(null)
    try {
      await updatePointsConfig({
        enabled: form.enabled,
        pointsPerDollar: Number(form.pointsPerDollar),
        minRedeemPoints: Number(form.minRedeemPoints),
        redeemStepPoints: Number(form.redeemStepPoints),
        dailyRedeemCapMinor: Math.round(Number(form.dailyCapDollars) * 100),
        monthlyRedeemCapMinor: Math.round(Number(form.monthlyCapDollars) * 100),
        reason,
        expiryEnabled: form.expiryEnabled,
        expiryMonths: Number(form.expiryMonths),
        expiryWarnDays: Number(form.expiryWarnDays),
        milestones: String(form.milestones)
          .split(',')
          .map(n => Number(n.trim()))
          .filter(n => n > 0),
        maxPointsPerAction: Number(form.maxPointsPerAction),
        minLessonMinutes: Number(form.minLessonMinutes),
        minPaidMinor: Math.round(Number(form.minPaidDollars) * 100),
        awardDelayHours: Number(form.awardDelayHours),
        referralWeeklyCap: Number(form.referralWeeklyCap),
        referralLifetimeCap: Number(form.referralLifetimeCap),
        policy: {
          pairWeeklyLessonCap: Number(form.pairWeeklyLessonCap),
          referralFlagAction: form.referralFlagAction,
          ipClusterLimit: Number(form.ipClusterLimit),
          refereeLessonsRequired: Number(form.refereeLessonsRequired),
          redeemMinAccountAgeHours: Number(form.redeemMinAccountAgeHours),
          redeemMinCompletedLessons: Number(form.redeemMinCompletedLessons),
          redeemReviewAboveMinor: Math.round(Number(form.redeemReviewAboveDollars) * 100),
          redeemVelocityPerDay: Number(form.redeemVelocityPerDay),
          adjustApprovalAbovePoints: Number(form.adjustApprovalAbovePoints),
          adjustDailyLimitPoints: Number(form.adjustDailyLimitPoints),
          monthlyBudgetMinor: Math.round(Number(form.monthlyBudgetDollars) * 100),
          budgetAlertPct: Number(form.budgetAlertPct),
          spikeFactor: Number(form.spikeFactor),
          spikeFloor: Number(form.spikeFloor),
          userWeekPointsLimit: Number(form.userWeekPointsLimit),
          campaignMaxMultiplierBps: Math.round(Number(form.campaignMaxMultiplier) * 10000),
          rateByCurrency: textToRates(form.rateByCurrencyText)
        },
        earnRules: rules.map(r => ({
          actionKey: r.actionKey,
          points: Number(r.points),
          enabled: r.enabled,
          weeklyCap: r.weeklyCap === '' ? null : Number(r.weeklyCap),
          dailyCap: r.dailyCap === '' ? null : Number(r.dailyCap)
        })),
        referral: referral.map(r => ({
          referrerType: r.referrerType,
          refereeType: r.refereeType,
          signupReferrer: Number(r.signupReferrer),
          signupReferee: Number(r.signupReferee),
          firstBookingReferrer: Number(r.firstBookingReferrer)
        }))
      })
      setReason('')
      setMsg({ severity: 'success', text: 'Points settings saved. Apps pick them up within about a minute.' })
    } catch (e) {
      setMsg({ severity: 'error', text: e.message })
    } finally {
      setSaving(false)
    }
  }

  const adjust = async () => {
    setMsg(null)
    try {
      const r = await adjustUserPoints({
        userId: adj.userId.trim(),
        points: Number(adj.points),
        reason: adj.reason,
        idempotencyKey: adjKey.current
      })
      setMsg({
        severity: r.pendingApproval ? 'info' : 'success',
        text: r.pendingApproval
          ? 'Sent for approval. A different admin must approve it in the Review tab before it applies.'
          : r.duplicate
            ? 'That adjustment was already applied.'
            : `Adjusted. New balance: ${r.balance} pts.`
      })
      adjKey.current = newKey()
      setAdj({ userId: '', points: '', reason: '' })
    } catch (e) {
      setMsg({ severity: 'error', text: e.message })
    }
  }

  const impact = form
    ? simulateImpact({
        rules,
        referral,
        pointsPerDollar: form.pointsPerDollar,
        referralWeeklyCap: form.referralWeeklyCap,
        monthlyBudgetDollars: form.monthlyBudgetDollars
      })
    : null

  if (!form) return msg ? <Alert severity={msg.severity}>{msg.text}</Alert> : null

  return (
    <OpsSurfaceCard sx={{ p: 2.5, mb: 3 }}>
      {!canWrite ? <Alert severity='info' sx={{ mb: 2 }}>You have read-only access to Points.</Alert> : null}
      <Typography sx={{ fontWeight: 600, letterSpacing: '-0.28px', mb: 0.5 }}>Points settings.</Typography>
      <Typography sx={{ fontSize: 13, mb: 2 }}>
        Redemption caps apply per user: daily resets at 00:00 UTC, monthly is a rolling 30 days.
      </Typography>
      {msg ? (
        <Alert severity={msg.severity} sx={{ mb: 2 }}>
          {msg.text}
        </Alert>
      ) : null}
      <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' } }}>
        <TextField size='small' type='number' label='Points per $1' value={form.pointsPerDollar} onChange={set('pointsPerDollar')} />
        <TextField size='small' type='number' label='Minimum redeem (pts)' value={form.minRedeemPoints} onChange={set('minRedeemPoints')} />
        <TextField size='small' type='number' label='Redeem step (pts)' value={form.redeemStepPoints} onChange={set('redeemStepPoints')} />
        <TextField size='small' type='number' label='Daily cap ($)' value={form.dailyCapDollars} onChange={set('dailyCapDollars')} />
        <TextField size='small' type='number' label='Monthly cap ($)' value={form.monthlyCapDollars} onChange={set('monthlyCapDollars')} />
        <FormControlLabel
          control={<Switch checked={form.enabled} onChange={e => setForm(f => ({ ...f, enabled: e.target.checked }))} />}
          label='Redemption enabled'
        />
        <FormControlLabel
          control={<Switch checked={form.expiryEnabled} onChange={e => setForm(f => ({ ...f, expiryEnabled: e.target.checked }))} />}
          label='Expire inactive points'
        />
        <TextField size='small' type='number' label='Expire after (months inactive)' value={form.expiryMonths} onChange={set('expiryMonths')} />
        <TextField size='small' type='number' label='Warn this many days before' value={form.expiryWarnDays} onChange={set('expiryWarnDays')} />
        <TextField size='small' label='Milestones (lifetime pts, comma separated)' value={form.milestones} onChange={set('milestones')} sx={{ gridColumn: { md: 'span 3' } }} />
      </Box>

      <Typography sx={{ fontWeight: 600, mt: 4, mb: 0.5 }}>Lesson quality and timing.</Typography>
      <Typography sx={{ fontSize: 13, mb: 2 }}>
        A lesson earns points only if both people joined, it ran at least the minimum time, and it cost at least the
        minimum price (package lessons are not price-checked). Points arrive after the delay so refunds land first. Set
        a minimum or the delay to 0 to switch that check off.
      </Typography>
      <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' } }}>
        <TextField size='small' type='number' label='Minimum lesson length (min)' value={form.minLessonMinutes} onChange={set('minLessonMinutes')} />
        <TextField size='small' type='number' label='Minimum lesson price ($)' value={form.minPaidDollars} onChange={set('minPaidDollars')} />
        <TextField size='small' type='number' label='Award delay (hours)' value={form.awardDelayHours} onChange={set('awardDelayHours')} />
      </Box>

      <Typography sx={{ fontWeight: 600, mt: 4, mb: 0.5 }}>Earn rules.</Typography>
      <Typography sx={{ fontSize: 13, mb: 2 }}>
        Points per event and optional weekly/daily limits per person. Leave a cap empty for no limit. Plan multipliers
        (Pro/Max) apply on top. Changes reach the apps within ~15 seconds.
      </Typography>
      <Box sx={{ display: 'grid', gap: 1.5 }}>
        {rules.map((r, i) => (
          <Box key={r.actionKey} sx={{ display: 'grid', gap: 1.5, alignItems: 'center', gridTemplateColumns: { xs: '1fr 1fr', md: '2.2fr 0.9fr 0.9fr 0.9fr auto' } }}>
            <Box>
              <Typography sx={{ fontSize: 13, fontWeight: 600 }}>{r.label}</Typography>
              <Typography sx={{ fontSize: 11 }}>{r.roles}</Typography>
            </Box>
            <TextField size='small' type='number' label='Points' value={r.points} onChange={setRule(i, 'points')} />
            <TextField size='small' type='number' label='Weekly cap' value={r.weeklyCap} onChange={setRule(i, 'weeklyCap')} />
            <TextField size='small' type='number' label='Daily cap' value={r.dailyCap} onChange={setRule(i, 'dailyCap')} />
            <FormControlLabel
              control={<Switch checked={r.enabled} onChange={e => setRules(rs => rs.map((x, j) => (j === i ? { ...x, enabled: e.target.checked } : x)))} />}
              label='On'
            />
          </Box>
        ))}
      </Box>
      <TextField
        size='small'
        type='number'
        label='Max points per single event'
        helperText='Hard ceiling applied before plan multipliers (also caps referral rewards).'
        value={form.maxPointsPerAction}
        onChange={set('maxPointsPerAction')}
        sx={{ mt: 2, maxWidth: 320 }}
      />

      <Typography sx={{ fontWeight: 600, mt: 4, mb: 0.5 }}>Referral rewards.</Typography>
      <Typography sx={{ fontSize: 13, mb: 2 }}>
        All three rewards are paid together, only after the invited person completes their first lesson that passes the
        quality checks above. Nothing is paid at signup. Referrals from the same device, or several accounts behind one
        network address are held below for review (or skipped, if you choose "skip").
      </Typography>
      <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' }, mb: 2 }}>
        <TextField size='small' type='number' label='Rewarded referrals per person per week' value={form.referralWeeklyCap} onChange={set('referralWeeklyCap')} />
        <TextField size='small' type='number' label='Rewarded referrals per person, lifetime' value={form.referralLifetimeCap} onChange={set('referralLifetimeCap')} />
      </Box>
      <Box sx={{ display: 'grid', gap: 1.5 }}>
        {referral.map((r, i) => (
          <Box key={`${r.referrerType}:${r.refereeType}`} sx={{ display: 'grid', gap: 1.5, alignItems: 'center', gridTemplateColumns: { xs: '1fr 1fr', md: '1.6fr 1fr 1fr 1fr' } }}>
            <Typography sx={{ fontSize: 13, fontWeight: 600 }}>
              {r.referrerType} invites {r.refereeType}
            </Typography>
            <TextField size='small' type='number' label='Referrer: invite reward' value={r.signupReferrer} onChange={setRef(i, 'signupReferrer')} />
            <TextField size='small' type='number' label='New user: welcome reward' value={r.signupReferee} onChange={setRef(i, 'signupReferee')} />
            <TextField size='small' type='number' label='Referrer: first-lesson reward' value={r.firstBookingReferrer} onChange={setRef(i, 'firstBookingReferrer')} />
          </Box>
        ))}
      </Box>

      <Typography sx={{ fontWeight: 600, mt: 4, mb: 0.5 }}>Referral protection.</Typography>
      <Typography sx={{ fontSize: 13, mb: 2 }}>
        How flagged referrals are handled and how much proof of a real lesson the program asks for.
      </Typography>
      <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' } }}>
        <TextField select size='small' label='Shared device or network' value={form.referralFlagAction} onChange={set('referralFlagAction')}>
          <MenuItem value='hold'>Hold for admin review</MenuItem>
          <MenuItem value='allow'>Skip (never pay)</MenuItem>
        </TextField>
        <TextField size='small' type='number' label='Accounts per network before it counts as a cluster' value={form.ipClusterLimit} onChange={set('ipClusterLimit')} />
        <TextField size='small' type='number' label='Lessons the friend must complete (1 or 2)' value={form.refereeLessonsRequired} onChange={set('refereeLessonsRequired')} />
        <TextField size='small' type='number' label='Paid lessons per coach and trainee pair per week (0 = no limit)' value={form.pairWeeklyLessonCap} onChange={set('pairWeeklyLessonCap')} />
      </Box>

      <Typography sx={{ fontWeight: 600, mt: 4, mb: 0.5 }}>Redemption protection.</Typography>
      <Typography sx={{ fontSize: 13, mb: 2 }}>
        Extra checks before points turn into wallet money. Set a number to 0 to switch that check off. Wallet currencies
        other than USD cannot redeem until you give them a rate below.
      </Typography>
      <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' } }}>
        <TextField size='small' type='number' label='Minimum account age (hours)' value={form.redeemMinAccountAgeHours} onChange={set('redeemMinAccountAgeHours')} />
        <TextField size='small' type='number' label='Minimum completed lessons' value={form.redeemMinCompletedLessons} onChange={set('redeemMinCompletedLessons')} />
        <TextField size='small' type='number' label='Max redemptions per person per day' value={form.redeemVelocityPerDay} onChange={set('redeemVelocityPerDay')} />
        <TextField size='small' type='number' label='Second admin needed above ($ per redemption)' value={form.redeemReviewAboveDollars} onChange={set('redeemReviewAboveDollars')} />
        <TextField
          size='small'
          label='Points per 1 unit of other currencies'
          helperText='Example: eur:22, cad:26. Leave a currency out to keep it blocked.'
          value={form.rateByCurrencyText}
          onChange={set('rateByCurrencyText')}
          sx={{ gridColumn: { md: 'span 2' } }}
        />
      </Box>

      <Typography sx={{ fontWeight: 600, mt: 4, mb: 0.5 }}>Budget and alerts.</Typography>
      <Typography sx={{ fontSize: 13, mb: 2 }}>
        A monthly budget caps how much points value the program can issue. You are alerted at the alert percentage and
        earning pauses at 100% (redeeming keeps working). Leave the budget at 0 to run without one.
      </Typography>
      <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' } }}>
        <TextField size='small' type='number' label='Monthly budget ($ of points issued)' value={form.monthlyBudgetDollars} onChange={set('monthlyBudgetDollars')} />
        <TextField size='small' type='number' label='Alert at (% of budget)' value={form.budgetAlertPct} onChange={set('budgetAlertPct')} />
        <TextField size='small' type='number' label='Spike alert: times the 7-day daily average' value={form.spikeFactor} onChange={set('spikeFactor')} />
        <TextField size='small' type='number' label='Spike alert: ignore below (pts per day)' value={form.spikeFloor} onChange={set('spikeFloor')} />
        <TextField size='small' type='number' label='Alert when one person earns over (pts in 7 days)' value={form.userWeekPointsLimit} onChange={set('userWeekPointsLimit')} />
        <TextField
          size='small'
          type='number'
          label='Campaigns: most points per award, times normal (2 = double)'
          value={form.campaignMaxMultiplier}
          onChange={set('campaignMaxMultiplier')}
        />
      </Box>

      <Typography sx={{ fontWeight: 600, mt: 4, mb: 0.5 }}>Manual adjustment limits.</Typography>
      <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' } }}>
        <TextField size='small' type='number' label='Second admin needed above (pts, 0 = never)' value={form.adjustApprovalAbovePoints} onChange={set('adjustApprovalAbovePoints')} />
        <TextField size='small' type='number' label='Daily limit per admin (pts)' value={form.adjustDailyLimitPoints} onChange={set('adjustDailyLimitPoints')} />
      </Box>

      <Typography sx={{ fontWeight: 600, mt: 4, mb: 0.5 }}>What these settings could cost.</Typography>
      <Typography sx={{ fontSize: 13, mb: 1 }}>
        Worst case, updates as you type (before saving): someone who hits every weekly cap on the Max plan (1.5x).
        Real cost is far lower, because few people hit every cap.
      </Typography>
      <Box sx={{ display: 'grid', gap: 0.5, mb: 1 }}>
        {['Trainee', 'Trainer'].map(role => (
          <Typography key={role} sx={{ fontSize: 13 }}>
            {role}: up to {impact.byRole[role].weeklyPoints} pts a week ≈ ${impact.byRole[role].weeklyDollars.toFixed(2)} a
            week, ${impact.byRole[role].monthlyDollars.toFixed(2)} a month.
            {impact.byRole[role].uncapped.length
              ? ` Not counted, no weekly cap: ${impact.byRole[role].uncapped.join(', ')}.`
              : ''}
          </Typography>
        ))}
        <Typography sx={{ fontSize: 13 }}>
          Referrals: a person who invites {form.referralWeeklyCap} friends in a week could earn up to{' '}
          {impact.referralWeeklyPoints} pts ≈ ${impact.referralWeeklyDollars.toFixed(2)} (all three rewards, best pair).
        </Typography>
        <Typography sx={{ fontSize: 13 }}>
          If {impact.people.toLocaleString()} people all hit every cap for a month: ≈ $
          {Math.round(impact.monthlyForPeople).toLocaleString()}.
        </Typography>
      </Box>
      {impact.overBudget ? (
        <Alert severity='warning' sx={{ mb: 1 }}>
          That worst case is above your monthly budget (${impact.budget.toLocaleString()}). Earning would pause at the
          budget; that is a safety net, not a plan. Consider lowering caps or raising the budget.
        </Alert>
      ) : null}

      <TextField
        size='small'
        fullWidth
        label='Reason for this change (required when changing rates, limits or on/off)'
        value={reason}
        onChange={e => setReason(e.target.value)}
        disabled={!canWrite}
        sx={{ mt: 3 }}
      />
      {Number(form.pointsPerDollar) > 0 ? (
        <Typography sx={{ fontSize: 12, mt: 1 }}>
          Impact: {form.pointsPerDollar} pts = $1 · daily cap ${Number(form.dailyCapDollars).toFixed(2)} ≈{' '}
          {Math.floor(Number(form.dailyCapDollars) * Number(form.pointsPerDollar))} pts · monthly cap $
          {Number(form.monthlyCapDollars).toFixed(2)} ≈{' '}
          {Math.floor(Number(form.monthlyCapDollars) * Number(form.pointsPerDollar))} pts
        </Typography>
      ) : null}
      <Button sx={{ mt: 2 }} variant='contained' onClick={save} disabled={saving || !canWrite}>
        Save all settings
      </Button>

      <Typography sx={{ fontWeight: 600, mt: 4, mb: 1 }}>Manual adjustment.</Typography>
      <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', md: '2fr 1fr 3fr auto' } }}>
        <TextField size='small' label='User ID' value={adj.userId} onChange={e => setAdj(a => ({ ...a, userId: e.target.value }))} />
        <TextField size='small' type='number' label='Points (+/−)' value={adj.points} onChange={e => setAdj(a => ({ ...a, points: e.target.value }))} />
        <TextField size='small' label='Reason (audited)' value={adj.reason} onChange={e => setAdj(a => ({ ...a, reason: e.target.value }))} />
        <Button variant='outlined' onClick={adjust} disabled={!canWrite || !adj.userId || !adj.points || adj.reason.trim().length < 3}>
          Apply
        </Button>
      </Box>
    </OpsSurfaceCard>
  )
}

export default PointsSettingsCard
