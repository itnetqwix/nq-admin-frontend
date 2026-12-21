/** Pure helpers for the affiliate admin screens. */

export const SLUG_RE = /^[a-z0-9-]{3,40}$/

/** Returns an error string, or '' when valid. Empty slug is allowed (server auto-generates). */
export function validateSlug(slug, { required = false } = {}) {
  const s = String(slug ?? '')
  if (!s) return required ? 'Slug is required' : ''
  if (s.length < 3 || s.length > 40) return 'Use 3 to 40 characters'
  if (!SLUG_RE.test(s)) return 'Only lowercase letters, digits and hyphens'
  return ''
}

export const normalizeSlugInput = v =>
  String(v ?? '')
    .toLowerCase()
    .replace(/\s+/g, '-')

/** Partner codes: A-Z and 2-9, 4-20 chars. Empty allowed (auto-generated). */
export function validatePartnerCode(code) {
  const c = String(code ?? '')
  if (!c) return ''
  if (!/^[A-Z2-9]{4,20}$/.test(c)) return 'Use 4 to 20 characters: A-Z and 2-9'
  return ''
}

/** "12.50" -> 1250. Returns null when not a valid non-negative amount with at most 2 decimals. */
export function dollarsToCents(input) {
  const s = String(input ?? '').trim().replace(/^\$/, '')
  if (!/^\d+(\.\d{1,2})?$/.test(s)) return null
  const [whole, frac = ''] = s.split('.')
  return Number(whole) * 100 + Number((frac + '00').slice(0, 2))
}

export function centsToDollarsInput(cents) {
  const n = Number(cents)
  if (!Number.isFinite(n)) return ''
  return (n / 100).toFixed(2)
}

export function formatUsd(cents) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format((Number(cents) || 0) / 100)
}

/** Always labelled UTC so admins never confuse it with local time. */
export function formatUtc(iso) {
  if (!iso) return '—'
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return '—'
  return `${d.toISOString().slice(0, 16).replace('T', ' ')} UTC`
}

export const DESTINATIONS = [
  { value: 'signup', label: 'Sign-up page' },
  { value: 'home', label: 'Home page' }
]

export const CONVERSION_TONES = {
  pending: 'default',
  qualified: 'info',
  approved: 'warning',
  paid: 'success',
  voided: 'error'
}

export const isVersionConflict = err => err?.status === 409 && err?.code === 'VERSION_CONFLICT'

/** Parse a non-negative integer field; null when invalid or out of range. */
export function parseIntField(v, { min = 0, max = 100000 } = {}) {
  const s = String(v ?? '').trim()
  if (!/^\d+$/.test(s)) return null
  const n = Number(s)
  return n >= min && n <= max ? n : null
}

/** Clean a payload: drop empty strings so optional fields are omitted. */
export function pruneEmpty(obj) {
  const out = {}
  Object.entries(obj).forEach(([k, v]) => {
    if (v === '' || v === undefined || v === null) return
    out[k] = typeof v === 'string' ? v.trim() : v
  })
  return out
}

/** "12.5" -> 1250 basis points. Null when not a percentage between 0.01 and 100 with at most 2 decimals. */
export function percentToBps(input) {
  const s = String(input ?? '').trim().replace(/%$/, '')
  if (!/^\d+(\.\d{1,2})?$/.test(s)) return null
  const [whole, frac = ''] = s.split('.')
  const bps = Number(whole) * 100 + Number((frac + '00').slice(0, 2))
  return bps >= 1 && bps <= 10000 ? bps : null
}

export function bpsToPercentInput(bps) {
  const n = Number(bps)
  return Number.isFinite(n) ? String(n / 100) : ''
}

/** One payout under a rule form's values; mirrors the server (round down, hard ceiling). */
export function rewardForPrice({ rewardType, rewardCents, bps, maxCents }, priceCents) {
  if (rewardType === 'fixed') return rewardCents || 0
  if (!bps || !maxCents) return 0
  return Math.min(Math.floor((priceCents * bps) / 10000), maxCents)
}

/** Discount for a first lesson; mirrors the server. */
export function discountForPrice({ discountType, discountValue, discountMaxCents }, priceCents) {
  if (discountType === 'none' || !discountValue) return 0
  let amount = discountType === 'percent' ? Math.floor((priceCents * discountValue) / 10000) : discountValue
  if (discountType === 'percent' && !discountMaxCents) return 0
  if (discountMaxCents) amount = Math.min(amount, discountMaxCents)
  return Math.min(amount, priceCents)
}

/** Plain-words summary of a stored rule row, for the rules table. */
export function describeRuleRow(r) {
  const reward = r.reward_type === 'percent' ? `${r.percent_bps / 100}% (max ${formatUsd(r.max_reward_minor)})` : formatUsd(r.reward_minor)
  let freq = 'once'
  if (r.frequency === 'recurring') {
    const parts = []
    if (r.recurring_max_lessons) parts.push(`${r.recurring_max_lessons} lessons`)
    if (r.recurring_months) parts.push(`${r.recurring_months} months`)
    freq = `recurring (${parts.join(' / ')})`
  }
  let discount = 'none'
  if (r.referee_discount_type === 'percent') discount = `${r.referee_discount_value / 100}% off (max ${formatUsd(r.max_referee_discount_minor)})`
  if (r.referee_discount_type === 'fixed') discount = `${formatUsd(r.referee_discount_value)} off`
  return { reward, freq, discount }
}

const slug = s =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 30)

/** Cleans a draft row into the shape the API wants. Pure so it can be tested. */
export function toPayload(rows) {
  return rows.map(r => ({
    key: r.key,
    label: r.label.trim(),
    help: (r.help || '').trim(),
    type: r.type,
    options: r.type === 'select' || r.type === 'multiselect' ? String(r.optionsText ?? (r.options || []).join('\n')).split('\n').map(s => s.trim()).filter(Boolean) : [],
    required: r.required !== false,
    active: r.active !== false,
    max_length: r.max_length ? Number(r.max_length) : undefined,
    flag_value: r.flag_value?.trim() || undefined
  }))
}

export function newKey(label, rows) {
  let base = slug(label) || 'question'
  if (!/^[a-z]/.test(base)) base = `q_${base}`
  let k = base
  let i = 2
  while (rows.some(r => r.key === k)) k = `${base.slice(0, 36)}_${i++}`
  return k
}

const HOLD_LABELS = {
  self_dealing_suspected: 'Looks like self-dealing: partner and member share an email or account',
  weekly_cap: "Over the partner's weekly cap",
  partner_paused: 'Partner is paused',
  refund_after_paid: 'Lesson refunded after the reward was paid'
}

/** Plain-language reason a reward is waiting for a person to look at it. */
export const describeHold = reason => (reason ? HOLD_LABELS[reason] || reason.replace(/_/g, ' ') : '')

/** Where the member is in the journey, in the words an operator uses. */
export function referralStage(row) {
  if (row.status === 'voided') return 'Voided'
  if (row.status === 'paid') return 'Reward paid'
  if (row.status === 'approved') return 'Reward approved'
  if (row.status === 'qualified') return 'Took a lesson, reward waiting'
  return 'Signed up, no lesson yet'
}
