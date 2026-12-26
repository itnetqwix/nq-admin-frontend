import { FIELDS } from './fields'

/** "4,2" and "2,4" are the same days. */
export const weekdayList = v =>
  [...new Set(String(v ?? '').split(',').map(s => s.trim()).filter(Boolean).map(Number))].sort((a, b) => a - b)

/**
 * What a save would send. `draft` holds only the fields the person touched (null = back to the server default);
 * only real changes go into `patch`. `errors` maps a key to why it cannot be saved yet.
 */
export function buildPatch(values, draft) {
  const patch = {}
  const errors = {}
  for (const { key, type } of FIELDS) {
    if (!(key in draft)) continue
    const next = draft[key]
    const now = values[key]
    if (next === null) patch[key] = null
    else if (type === 'number') {
      if (String(next).trim() === '' || !Number.isFinite(Number(next))) errors[key] = 'Enter a number.'
      else if (now === undefined || Number(next) !== Number(now)) patch[key] = Number(next)
    } else if (type === 'weekdays') {
      const days = weekdayList(next).join(',')
      if (!days) errors[key] = 'Pick at least one day.'
      else if (days !== weekdayList(now).join(',')) patch[key] = days
    } else if (next !== (now ?? (type === 'bool' ? false : ''))) patch[key] = next
  }
  return { patch, errors }
}

/** Lines to confirm before a save that could start real sending or open a launch gate. Empty = no need to ask. */
export function risksOf(patch) {
  const label = key => FIELDS.find(f => f.key === key).label
  return Object.entries(patch).flatMap(([key, value]) => {
    const guarded = key === 'EMAIL_DRIVER' || key === 'SCHEDULER_ENABLED' || key.startsWith('GATE_')
    if (!guarded) return []
    // The browser does not know the server default, so a reset could switch the thing on.
    if (value === null) return [`"${label(key)}" goes back to the server default, which may switch it on.`]
    if (key === 'EMAIL_DRIVER') return value === 'gmail' ? ['Real email will be sent to outlets.'] : []
    if (value !== true) return []
    if (key === 'SCHEDULER_ENABLED') return ['Queued emails will send by themselves every 5 minutes.']
    return [`Launch gate opens: ${label(key)}.`]
  })
}
