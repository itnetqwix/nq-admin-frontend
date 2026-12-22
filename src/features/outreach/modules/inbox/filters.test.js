import { describe, expect, it } from 'vitest'
import { FILTERS, catTone } from './filters'

describe('inbox filters', () => {
  const open = { category: 'interested' }
  const done = { category: 'declined', handledAt: '2026-12-21' }
  it('action shows unhandled replies only', () => {
    expect(FILTERS.action(open)).toBe(true)
    expect(FILTERS.action(done)).toBe(false)
  })
  it('groups categories', () => {
    expect(FILTERS.interested({ category: 'send_kit' })).toBe(true)
    expect(FILTERS.optout({ category: 'unsubscribe' })).toBe(true)
    expect(FILTERS.optout({ category: 'scam_or_fee_request' })).toBe(true)
    expect(FILTERS.declined(done)).toBe(true)
    expect(FILTERS.all(done)).toBe(true)
  })
  it('colours opt-outs as danger', () => {
    expect(catTone('unsubscribe')).toBe('danger')
    expect(catTone('interested')).toBe('neutral')
  })
})
