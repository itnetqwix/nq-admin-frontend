const VIA_LABEL = {
  card_subscription: 'Card subscription',
  wallet_autopay: 'Wallet auto-renew'
}
const REASON_LABEL = {
  insufficient_funds: 'Not enough wallet balance',
  wallet_frozen: 'Wallet frozen',
  region_disabled: 'Wallet payments off in region',
  price_unavailable: 'Plan price missing',
  error: 'System error'
}
const REMINDER_LABEL = {
  ending_7d: 'Plan ends in 7 days',
  ending_3d: 'Plan ends in 3 days',
  ending_1d: 'Plan ends tomorrow',
  renews_soon: 'Renews soon (auto-renew on)',
  ended: 'Plan ended',
  winback_7d: 'Win-back after 7 days',
  past_due_day3: 'Payment still failing (day 3)',
  past_due_final: 'Payment failing (last day)',
  autopay_failed: 'Wallet renewal failed'
}
const POPUP_LABEL = {
  payment_failed: 'Payment failed',
  autopay_failed: 'Wallet renewal failed',
  ending: 'Plan ending',
  renews_soon: 'Renews soon',
  ended: 'Plan ended'
}
const cap = s => String(s || '').replace(/^./, c => c.toUpperCase()).replace(/_/g, ' ')

/** Headline numbers; the rate stays null (shown as a dash) when nothing renewed or ended. */
export function renewalSummary(data) {
  if (!data) return null
  const total = (data.autopay?.turnedOn ?? 0) + (data.autopay?.turnedOff ?? 0)
  return {
    renewed: data.renewed ?? 0,
    ended: data.ended ?? 0,
    renewalRate: data.renewalRate ?? null,
    autopayOn: data.autopay?.turnedOn ?? 0,
    autopayOff: data.autopay?.turnedOff ?? 0,
    // Share of switch changes that were "on". Not the share of users on autopay.
    autopayOnShare: total > 0 ? (data.autopay.turnedOn / total) : null,
    failedCharges: data.failedCharges?.total ?? 0
  }
}

export const renewedByViaRows = data =>
  Object.entries(data?.renewedByVia || {})
    .map(([key, count]) => ({ key, label: VIA_LABEL[key] || cap(key), count }))
    .sort((a, b) => b.count - a.count)

export const failureRows = data =>
  Object.entries(data?.failedCharges?.byReason || {})
    .map(([key, count]) => ({ key, label: REASON_LABEL[key] || cap(key), count }))
    .sort((a, b) => b.count - a.count)

export const reminderRows = data =>
  (data?.reminders || []).map(r => ({ key: r.kind, label: REMINDER_LABEL[r.kind] || cap(r.kind), email: r.email, push: r.push }))

export const popupRows = data =>
  (data?.continuePrompt?.byKind || []).map(r => ({
    key: r.kind,
    label: POPUP_LABEL[r.kind] || cap(r.kind),
    shown: r.shown,
    clicked: r.clicked,
    dismissed: r.dismissed,
    clickRate: r.shown > 0 ? r.clicked / r.shown : null
  }))

/** True when there is nothing at all to show, so the card can render its empty state. */
export function renewalsEmpty(data) {
  if (!data) return false
  const s = renewalSummary(data)
  return !s.renewed && !s.ended && !s.autopayOn && !s.autopayOff && !s.failedCharges && !reminderRows(data).length && !popupRows(data).length
}

export function renewalsNote(data) {
  if (!data) return null
  const parts = ['Counts events in the period, not the current number of people on auto-renew.']
  parts.push('Card renewals are counted from Stripe invoices; wallet renewals from the hourly auto-renew run.')
  if (data.truncated) parts.push('Showing the most recent 100,000 events only.')
  return parts.join(' ')
}
