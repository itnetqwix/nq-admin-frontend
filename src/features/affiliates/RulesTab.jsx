import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import AdminErrorAlert from 'src/components/admin/AdminErrorAlert'
import { Alert, Button, Chip, Dialog, DialogActions, DialogContent, DialogTitle, MenuItem, Stack, Switch, TextField, Typography } from 'src/components/ui/muiBridge'
import { createRuleVersion, listLinks, listPartners, listRules } from 'src/services/affiliateApi'
import { bpsToPercentInput, centsToDollarsInput, describeRuleRow, discountForPrice, dollarsToCents, formatUsd, parseIntField, percentToBps, rewardForPrice } from './affiliateHelpers'
import { EmptyRow, FormError, ScrollBody, Th, UtcTime } from './shared'

const selectStyle = { border: '1px solid var(--nq-hairline)', background: 'var(--nq-canvas)', color: 'var(--nq-ink)', borderRadius: 8, padding: '10px 12px', fontSize: 14, minWidth: 240 }

function RuleForm({ partnerId, linkId, current, onClose }) {
  const qc = useQueryClient()
  const [f, setF] = useState({
    rewardType: current?.reward_type || 'fixed',
    reward: current ? centsToDollarsInput(current.reward_minor) : '10.00',
    percent: current?.percent_bps ? bpsToPercentInput(current.percent_bps) : '10',
    maxReward: current?.max_reward_minor ? centsToDollarsInput(current.max_reward_minor) : '25.00',
    frequency: current?.frequency || 'once',
    recLessons: String(current?.recurring_max_lessons ?? 5),
    recMonths: String(current?.recurring_months ?? 0),
    discountType: current?.referee_discount_type || 'none',
    discountFixed: current?.referee_discount_type === 'fixed' ? centsToDollarsInput(current.referee_discount_value) : '5.00',
    discountPercent: current?.referee_discount_type === 'percent' ? bpsToPercentInput(current.referee_discount_value) : '10',
    discountMax: current?.max_referee_discount_minor ? centsToDollarsInput(current.max_referee_discount_minor) : '10.00',
    hold: String(current?.hold_days ?? 14),
    window: String(current?.window_days ?? 30),
    auto: Boolean(current?.auto_approve),
    cap: String(current?.weekly_cap ?? 0),
    previewPrice: '50.00',
    reason: ''
  })
  const set = k => e => setF(p => ({ ...p, [k]: e.target.value }))
  const isPercent = f.rewardType === 'percent'
  const cents = dollarsToCents(f.reward)
  const bps = percentToBps(f.percent)
  const maxCents = dollarsToCents(f.maxReward)
  const recLessons = parseIntField(f.recLessons, { min: 0, max: 1000 })
  const recMonths = parseIntField(f.recMonths, { min: 0, max: 60 })
  const dFixed = dollarsToCents(f.discountFixed)
  const dBps = percentToBps(f.discountPercent)
  const dMax = dollarsToCents(f.discountMax)
  const hold = parseIntField(f.hold, { min: 0, max: 365 })
  const win = parseIntField(f.window, { min: 1, max: 365 })
  const cap = parseIntField(f.cap, { min: 0, max: 100000 })
  const price = dollarsToCents(f.previewPrice)
  const recurring = f.frequency === 'recurring'
  const errs = {
    reward: !isPercent && cents === null ? 'Enter a USD amount like 10.00' : '',
    percent: isPercent && bps === null ? 'A percentage from 0.01 to 100' : '',
    maxReward: isPercent && (maxCents === null || maxCents < 1) ? 'A ceiling per payout is required for percentage rewards' : '',
    rec: recurring && (recLessons === null || recMonths === null || (recLessons === 0 && recMonths === 0)) ? 'Set a lesson limit, a month limit, or both' : '',
    dFixed: f.discountType === 'fixed' && (dFixed === null || dFixed < 1) ? 'Enter a USD amount like 5.00' : '',
    dPercent: f.discountType === 'percent' && dBps === null ? 'A percentage from 0.01 to 100' : '',
    dMax: f.discountType === 'percent' && (dMax === null || dMax < 1) ? 'A ceiling is required for percentage discounts' : '',
    hold: hold === null ? '0 to 365 days' : '',
    window: win === null ? '1 to 365 days' : '',
    cap: cap === null ? 'Whole number, 0 = no cap' : ''
  }
  const valid = Object.values(errs).every(e => !e) && f.reason.trim().length >= 3

  const body = () => ({
    ...(partnerId ? { partner_id: partnerId } : {}),
    ...(linkId ? { link_id: linkId } : {}),
    reward_type: f.rewardType,
    ...(isPercent ? { percent_bps: bps, max_reward_minor: maxCents } : { reward_minor: cents }),
    frequency: f.frequency,
    ...(recurring ? { recurring_max_lessons: recLessons, recurring_months: recMonths } : {}),
    referee_discount_type: f.discountType,
    ...(f.discountType === 'fixed' ? { referee_discount_value: dFixed } : {}),
    ...(f.discountType === 'percent' ? { referee_discount_value: dBps, max_referee_discount_minor: dMax } : {}),
    hold_days: hold,
    window_days: win,
    auto_approve: f.auto,
    weekly_cap: cap,
    reason: f.reason.trim()
  })
  const m = useMutation({
    mutationFn: () => createRuleVersion(body()),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['affiliates'] })
      onClose()
    }
  })

  const reward = price === null ? 0 : rewardForPrice({ rewardType: f.rewardType, rewardCents: cents, bps, maxCents }, price)
  const disc = price === null ? 0 : discountForPrice({ discountType: f.discountType, discountValue: f.discountType === 'percent' ? dBps : dFixed, discountMaxCents: dMax }, price)
  const scope = linkId ? 'one link' : partnerId ? 'partner' : 'global default'

  return (
    <Dialog open onClose={onClose} maxWidth='sm' fullWidth>
      <DialogTitle>New rule version ({scope})</DialogTitle>
      <DialogContent>
        <ScrollBody>
          <Stack spacing={2}>
            <Alert severity='info'>
              Rules are never edited. Saving creates a new version and retires the current one. People who already signed up keep the discount they were promised, and referrals that already qualified keep the terms they qualified under.
            </Alert>
            <Typography variant='subtitle2'>What the partner earns</Typography>
            <TextField select label='Reward type' value={f.rewardType} onChange={set('rewardType')} fullWidth>
              <MenuItem value='fixed'>Fixed amount</MenuItem>
              <MenuItem value='percent'>Percentage of the lesson price</MenuItem>
            </TextField>
            {isPercent ? (
              <>
                <TextField label='Percentage of lesson price' value={f.percent} onChange={set('percent')} error={Boolean(errs.percent)} helperText={errs.percent || 'Applied to what the member actually paid, rounded down'} fullWidth />
                <TextField label='Ceiling per payout (USD)' value={f.maxReward} onChange={set('maxReward')} error={Boolean(errs.maxReward)} helperText={errs.maxReward} fullWidth />
              </>
            ) : (
              <TextField label='Reward per payout (USD)' value={f.reward} onChange={set('reward')} error={Boolean(errs.reward)} helperText={errs.reward || `Stored as ${cents ?? '?'} cents`} fullWidth />
            )}
            <TextField select label='How often' value={f.frequency} onChange={set('frequency')} fullWidth>
              <MenuItem value='once'>One time (first completed lesson only)</MenuItem>
              <MenuItem value='recurring'>Recurring (also on later lessons)</MenuItem>
            </TextField>
            {recurring ? (
              <Stack direction='row' spacing={2}>
                <TextField label='Max paying lessons (0 = no limit)' value={f.recLessons} onChange={set('recLessons')} error={Boolean(errs.rec)} helperText={errs.rec} fullWidth />
                <TextField label='Months from first lesson (0 = no limit)' value={f.recMonths} onChange={set('recMonths')} error={Boolean(errs.rec)} fullWidth />
              </Stack>
            ) : null}
            <Typography variant='subtitle2'>What the new member gets</Typography>
            <TextField select label='Discount on their first lesson' value={f.discountType} onChange={set('discountType')} fullWidth>
              <MenuItem value='none'>No discount</MenuItem>
              <MenuItem value='percent'>Percentage off</MenuItem>
              <MenuItem value='fixed'>Fixed amount off</MenuItem>
            </TextField>
            {f.discountType === 'percent' ? (
              <Stack direction='row' spacing={2}>
                <TextField label='Percentage off' value={f.discountPercent} onChange={set('discountPercent')} error={Boolean(errs.dPercent)} helperText={errs.dPercent} fullWidth />
                <TextField label='Max discount (USD)' value={f.discountMax} onChange={set('discountMax')} error={Boolean(errs.dMax)} helperText={errs.dMax} fullWidth />
              </Stack>
            ) : null}
            {f.discountType === 'fixed' ? <TextField label='Amount off (USD)' value={f.discountFixed} onChange={set('discountFixed')} error={Boolean(errs.dFixed)} helperText={errs.dFixed} fullWidth /> : null}
            <Typography variant='subtitle2'>Safeguards</Typography>
            <TextField label='Hold days (before a reward can be approved)' value={f.hold} onChange={set('hold')} error={Boolean(errs.hold)} helperText={errs.hold} fullWidth />
            <TextField label='Attribution window (days)' value={f.window} onChange={set('window')} error={Boolean(errs.window)} helperText={errs.window} fullWidth />
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 14 }}>
              <Switch checked={f.auto} onChange={e => setF(p => ({ ...p, auto: e.target.checked }))} />
              Auto-approve after the hold period
            </label>
            <TextField label='Weekly cap of new qualified referrals per partner (0 = none)' value={f.cap} onChange={set('cap')} error={Boolean(errs.cap)} helperText={errs.cap} fullWidth />
            <Alert severity={price === null ? 'warning' : 'success'} data-testid='rule-preview'>
              <TextField label='Preview: lesson price (USD)' value={f.previewPrice} onChange={set('previewPrice')} size='small' sx={{ mb: 1 }} />
              <div>{price === null ? 'Enter a lesson price like 50.00' : `A ${formatUsd(price)} lesson: the member pays ${formatUsd(price - disc)} (${formatUsd(disc)} off) and the partner earns ${formatUsd(reward)}${recurring ? ' each time, up to the limits above' : ''}. NetQwix gives up ${formatUsd(disc + reward)} in total.`}</div>
            </Alert>
            <TextField label='Reason for change (required)' value={f.reason} onChange={set('reason')} multiline rows={2} fullWidth />
            <FormError error={m.error} />
          </Stack>
        </ScrollBody>
      </DialogContent>
      <DialogActions>
        <Button variant='outlined' onClick={onClose}>
          Cancel
        </Button>
        <Button onClick={() => m.mutate()} disabled={!valid || m.isPending}>
          {m.isPending ? 'Saving…' : 'Create new version'}
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default function RulesTab({ perms }) {
  const [partnerId, setPartnerId] = useState('') // '' = global
  const [linkId, setLinkId] = useState('') // '' = the whole partner
  const [form, setForm] = useState(false)
  const partnersQ = useQuery({ queryKey: ['affiliates', 'partners', 'all'], queryFn: () => listPartners({ pageSize: 200 }) })
  const partners = partnersQ.data?.items || []
  const linksQ = useQuery({ queryKey: ['affiliates', 'links', 'for-rules', partnerId], queryFn: () => listLinks({ partner_id: partnerId, pageSize: 100 }), enabled: Boolean(partnerId) })
  const links = linksQ.data?.items || []
  const q = useQuery({ queryKey: ['affiliates', 'rules', partnerId], queryFn: () => listRules(partnerId || undefined) })
  const raw = Array.isArray(q.data) ? q.data : q.data?.items || []
  // Scope filter: global view shows only global rules; partner view shows that partner's (and its link rules).
  const inScope = raw.filter(r => (partnerId ? r.partner_id === partnerId : !r.partner_id))
  const rows = partnerId ? inScope.filter(r => (linkId ? r.link_id === linkId : !r.link_id)) : inScope
  const current = rows.find(r => r.active)

  return (
    <div>
      <Stack direction='row' spacing={2} alignItems='flex-end' flexWrap='wrap' sx={{ mb: 2 }}>
        <label style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <span style={{ fontSize: 12, color: 'var(--nq-mute)' }}>Scope</span>
          <select value={partnerId} onChange={e => { setPartnerId(e.target.value); setLinkId('') }} style={selectStyle}>
            <option value=''>Global default</option>
            {partners.map(p => (
              <option key={p._id} value={p._id}>
                {p.name} ({p.code})
              </option>
            ))}
          </select>
        </label>
        {partnerId ? (
          <label style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            <span style={{ fontSize: 12, color: 'var(--nq-mute)' }}>Applies to</span>
            <select value={linkId} onChange={e => setLinkId(e.target.value)} style={selectStyle}>
              <option value=''>Whole partner (all links)</option>
              {links.map(l => (
                <option key={l._id} value={l._id}>
                  Only link /{l.slug}
                </option>
              ))}
            </select>
          </label>
        ) : null}
        {perms.write ? <Button onClick={() => setForm(true)}>New version</Button> : null}
      </Stack>
      <Typography variant='body2' sx={{ mb: 2, color: 'var(--nq-mute)' }}>
        A link rule beats a partner rule, which beats the global default. Old versions are read-only history, and existing conversions keep the snapshot they qualified under.
      </Typography>
      <AdminErrorAlert error={q.error} onRetry={() => q.refetch()} sx={{ mb: 2 }} />
      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr>
              <Th>Version</Th>
              <Th>Reward</Th>
              <Th>Frequency</Th>
              <Th>New-member discount</Th>
              <Th align='right'>Hold</Th>
              <Th align='right'>Window</Th>
              <Th>Auto-approve</Th>
              <Th align='right'>Weekly cap</Th>
              <Th>Created (UTC)</Th>
              <Th>Reason</Th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? <EmptyRow cols={10} loading={q.isLoading} text={partnerId ? 'No partner rule: the global default applies.' : 'No global rule yet.'} /> : null}
            {rows.map(r => (
              <tr key={r._id} style={{ borderBottom: '1px solid var(--nq-hairline)', opacity: r.active ? 1 : 0.65 }}>
                <td style={{ padding: '8px 12px' }}>
                  v{r.version} {r.active ? <Chip label='current' size='small' /> : null}
                </td>
                <td style={{ padding: '8px 12px' }}>{describeRuleRow(r).reward}</td>
                <td style={{ padding: '8px 12px' }}>{describeRuleRow(r).freq}</td>
                <td style={{ padding: '8px 12px' }}>{describeRuleRow(r).discount}</td>
                <td style={{ padding: '8px 12px', textAlign: 'right' }}>{r.hold_days}d</td>
                <td style={{ padding: '8px 12px', textAlign: 'right' }}>{r.window_days}d</td>
                <td style={{ padding: '8px 12px' }}>{r.auto_approve ? 'Yes' : 'No'}</td>
                <td style={{ padding: '8px 12px', textAlign: 'right' }}>{r.weekly_cap ? r.weekly_cap : 'None'}</td>
                <td style={{ padding: '8px 12px', fontSize: 12 }}>
                  <UtcTime value={r.createdAt} />
                </td>
                <td style={{ padding: '8px 12px', fontSize: 12, color: 'var(--nq-mute)' }}>{r.reason || '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {form ? <RuleForm partnerId={partnerId} linkId={linkId} current={current} onClose={() => setForm(false)} /> : null}
    </div>
  )
}
