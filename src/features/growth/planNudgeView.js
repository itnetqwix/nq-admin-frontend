const TRIGGER_LABEL = {
  recording: 'Lesson recording (Free plan)',
  tierNext: 'Locker filling up (next tier)',
  uploadBlocked: 'Upload blocked by storage',
  pastDue: 'Payment failed',
  endingSoon: 'Plan ending soon',
  winBack: 'Plan ended (win-back)',
  shareQuota: 'Share limit reached'
}
const cap = s => String(s || '').replace(/^./, c => c.toUpperCase())

/** Report rows with plain labels; rates stay null (shown as a dash) when the denominator is zero. */
export function planNudgeRows(data) {
  return (data?.rows || []).map(r => ({
    key: r.trigger,
    label: TRIGGER_LABEL[r.trigger] || cap(r.trigger),
    shown: r.shown,
    clicked: r.clicked,
    dismissed: r.dismissed,
    purchased: r.purchased,
    clickRate: r.clickRate,
    dismissRate: r.dismissRate,
    purchaseRate: r.purchaseRate
  }))
}

/** What the figures can and cannot say. */
export function planNudgeNote(data) {
  if (!data) return null
  const parts = []
  parts.push(`${data.purchasesAttributed} of ${data.purchasesTotal} plan purchases followed a prompt click within 7 days (last click wins).`)
  parts.push('Only Android and web can sell plans, so iPhone users never see these prompts.')
  if (data.truncated) parts.push('Showing the most recent 100,000 events only.')
  return parts.join(' ')
}
