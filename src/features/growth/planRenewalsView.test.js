import { describe, expect, it } from 'vitest'
import {
  failureRows,
  popupRows,
  reminderRows,
  renewalsEmpty,
  renewalsNote,
  renewalSummary,
  renewedByViaRows
} from './planRenewalsView'

const data = {
  renewed: 3,
  ended: 1,
  renewalRate: 0.75,
  renewedByVia: { card_subscription: 2, wallet_autopay: 1, novel_rail: 1 },
  autopay: { turnedOn: 3, turnedOff: 1, byMethod: {} },
  failedCharges: { total: 3, byReason: { insufficient_funds: 2, weird: 1 } },
  reminders: [{ kind: 'ending_3d', email: 4, push: 3 }, { kind: 'brand_new', email: 1, push: 0 }],
  continuePrompt: { shown: 4, clicked: 1, dismissed: 1, byKind: [{ kind: 'ending', shown: 4, clicked: 1, dismissed: 1 }, { kind: 'ended', shown: 0, clicked: 0, dismissed: 0 }] },
  truncated: false
}

describe('renewalSummary', () => {
  it('passes through headline numbers and the autopay share of switch changes', () => {
    const s = renewalSummary(data)
    expect(s).toMatchObject({ renewed: 3, ended: 1, renewalRate: 0.75, failedCharges: 3 })
    expect(s.autopayOnShare).toBeCloseTo(0.75)
  })
  it('keeps rates null instead of inventing zero', () => {
    const s = renewalSummary({ renewed: 0, ended: 0, renewalRate: null, autopay: { turnedOn: 0, turnedOff: 0 } })
    expect(s.renewalRate).toBeNull()
    expect(s.autopayOnShare).toBeNull()
  })
  it('tolerates missing data', () => {
    expect(renewalSummary(undefined)).toBeNull()
    expect(renewalSummary({}).renewed).toBe(0)
  })
})

describe('row builders', () => {
  it('labels known rails and reasons, title-cases unknown ones, sorts by count', () => {
    const via = renewedByViaRows(data)
    expect(via[0]).toMatchObject({ label: 'Card subscription', count: 2 })
    expect(via.find(r => r.key === 'novel_rail').label).toBe('Novel rail')
    const fails = failureRows(data)
    expect(fails[0].label).toBe('Not enough wallet balance')
    expect(fails[1].label).toBe('Weird')
  })
  it('labels reminders and popup kinds, with a click rate that is null when never shown', () => {
    expect(reminderRows(data)[0]).toEqual({ key: 'ending_3d', label: 'Plan ends in 3 days', email: 4, push: 3 })
    expect(reminderRows(data)[1].label).toBe('Brand new')
    const popup = popupRows(data)
    expect(popup[0]).toMatchObject({ label: 'Plan ending', clickRate: 0.25 })
    expect(popup[1].clickRate).toBeNull()
  })
  it('returns empty lists for no data', () => {
    expect(renewedByViaRows(undefined)).toEqual([])
    expect(failureRows(undefined)).toEqual([])
    expect(reminderRows(undefined)).toEqual([])
    expect(popupRows(undefined)).toEqual([])
  })
})

describe('renewalsEmpty / renewalsNote', () => {
  it('is empty only when nothing happened', () => {
    expect(renewalsEmpty(undefined)).toBe(false)
    expect(renewalsEmpty({ autopay: { turnedOn: 0, turnedOff: 0 } })).toBe(true)
    expect(renewalsEmpty(data)).toBe(false)
  })
  it('explains what the numbers mean and flags truncation', () => {
    expect(renewalsNote(data)).toContain('not the current number of people')
    expect(renewalsNote({ ...data, truncated: true })).toContain('100,000')
    expect(renewalsNote(undefined)).toBeNull()
  })
})
