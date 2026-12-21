import { describe, expect, it } from 'vitest'
import {
  percentToBps,
  bpsToPercentInput,
  rewardForPrice,
  discountForPrice,
  describeRuleRow,
  centsToDollarsInput,
  dollarsToCents,
  formatUsd,
  formatUtc,
  isVersionConflict,
  parseIntField,
  pruneEmpty,
  validatePartnerCode,
  validateSlug
} from './affiliateHelpers'

describe('validateSlug', () => {
  it('accepts valid and empty (optional) slugs', () => {
    expect(validateSlug('spring-24')).toBe('')
    expect(validateSlug('')).toBe('')
  })
  it('requires when asked', () => expect(validateSlug('', { required: true })).not.toBe(''))
  it('rejects bad length and characters', () => {
    expect(validateSlug('ab')).not.toBe('')
    expect(validateSlug('a'.repeat(41))).not.toBe('')
    expect(validateSlug('Hello')).not.toBe('')
    expect(validateSlug('a_b')).not.toBe('')
    expect(validateSlug('a b')).not.toBe('')
  })
})

describe('validatePartnerCode', () => {
  it('accepts A-Z 2-9 4-20', () => {
    expect(validatePartnerCode('')).toBe('')
    expect(validatePartnerCode('GOLF2929')).toBe('')
  })
  it('rejects 0/1, lowercase and bad length', () => {
    expect(validatePartnerCode('GOLF0')).not.toBe('')
    expect(validatePartnerCode('golf')).not.toBe('')
    expect(validatePartnerCode('ABC')).not.toBe('')
  })
})

describe('cents conversion', () => {
  it('converts dollars to integer cents without float drift', () => {
    expect(dollarsToCents('12.50')).toBe(1250)
    expect(dollarsToCents('$5')).toBe(500)
    expect(dollarsToCents('0.1')).toBe(10)
    expect(dollarsToCents('19.99')).toBe(1999)
    expect(dollarsToCents('1.005')).toBeNull()
    expect(dollarsToCents('-1')).toBeNull()
    expect(dollarsToCents('abc')).toBeNull()
    expect(dollarsToCents('')).toBeNull()
  })
  it('formats', () => {
    expect(centsToDollarsInput(1250)).toBe('12.50')
    expect(formatUsd(1250)).toBe('$12.50')
    expect(formatUsd(undefined)).toBe('$0.00')
  })
})

describe('misc', () => {
  it('labels dates as UTC', () => {
    expect(formatUtc('2026-12-18T09:05:00.000Z')).toBe('2026-12-18 09:05 UTC')
    expect(formatUtc(null)).toBe('—')
  })
  it('detects version conflicts', () => {
    expect(isVersionConflict({ status: 409, code: 'VERSION_CONFLICT' })).toBe(true)
    expect(isVersionConflict({ status: 409, code: 'CODE_TAKEN' })).toBe(false)
  })
  it('parses int fields', () => {
    expect(parseIntField('14', { min: 0, max: 365 })).toBe(14)
    expect(parseIntField('400', { min: 0, max: 365 })).toBeNull()
    expect(parseIntField('1.5')).toBeNull()
  })
  it('prunes empties', () => {
    expect(pruneEmpty({ a: '', b: ' x ', c: 0, d: null })).toEqual({ b: 'x', c: 0 })
  })
})

describe('reward rule helpers', () => {
  it('converts percentages to basis points', () => {
    expect(percentToBps('10')).toBe(1000)
    expect(percentToBps('12.5%')).toBe(1250)
    expect(percentToBps('0')).toBeNull()
    expect(percentToBps('100.01')).toBeNull()
    expect(percentToBps('abc')).toBeNull()
    expect(bpsToPercentInput(1250)).toBe('12.5')
  })
  it('previews a percent reward with a ceiling, rounding down', () => {
    expect(rewardForPrice({ rewardType: 'percent', bps: 1000, maxCents: 2500 }, 4999)).toBe(499)
    expect(rewardForPrice({ rewardType: 'percent', bps: 1000, maxCents: 2500 }, 100000)).toBe(2500)
    expect(rewardForPrice({ rewardType: 'percent', bps: 1000, maxCents: 0 }, 5000)).toBe(0)
    expect(rewardForPrice({ rewardType: 'fixed', rewardCents: 1000 }, 99)).toBe(1000)
  })
  it('previews the new-member discount', () => {
    expect(discountForPrice({ discountType: 'percent', discountValue: 2000, discountMaxCents: 800 }, 5000)).toBe(800)
    expect(discountForPrice({ discountType: 'percent', discountValue: 2000, discountMaxCents: 0 }, 5000)).toBe(0)
    expect(discountForPrice({ discountType: 'fixed', discountValue: 3000 }, 2000)).toBe(2000)
    expect(discountForPrice({ discountType: 'none' }, 2000)).toBe(0)
  })
  it('describes stored rows, including Phase 1 rows without the new fields', () => {
    expect(describeRuleRow({ reward_minor: 1000 })).toEqual({ reward: '$10.00', freq: 'once', discount: 'none' })
    const d = describeRuleRow({ reward_type: 'percent', percent_bps: 1000, max_reward_minor: 2500, frequency: 'recurring', recurring_max_lessons: 5, referee_discount_type: 'fixed', referee_discount_value: 500 })
    expect(d).toEqual({ reward: '10% (max $25.00)', freq: 'recurring (5 lessons)', discount: '$5.00 off' })
  })
})

describe('application form helpers', () => {
  it('builds unique snake_case keys', async () => {
    const { newKey } = await import('./affiliateHelpers')
    expect(newKey('Which club do you coach at?', [])).toBe('which_club_do_you_coach_at')
    expect(newKey('Reason', [{ key: 'reason' }])).toBe('reason_2')
    expect(newKey('123 go', [])).toBe('q_123_go')
    expect(newKey('???', [])).toBe('question')
  })

  it('cleans rows into the API payload', async () => {
    const { toPayload } = await import('./affiliateHelpers')
    const out = toPayload([
      { key: 'a', label: ' Pick ', type: 'select', optionsText: 'A\n\n B \n', required: false, active: true, flag_value: ' yes ' },
      { key: 'b', label: 'Free', type: 'text', optionsText: 'ignored', max_length: '120' }
    ])
    expect(out[0]).toMatchObject({ label: 'Pick', options: ['A', 'B'], required: false, flag_value: 'yes' })
    expect(out[1]).toMatchObject({ options: [], required: true, active: true, max_length: 120 })
  })

  it('explains holds and stages in plain words', async () => {
    const { describeHold, referralStage } = await import('./affiliateHelpers')
    expect(describeHold('')).toBe('')
    expect(describeHold('self_dealing_suspected')).toMatch(/self-dealing/)
    expect(describeHold('some_new_reason')).toBe('some new reason')
    expect(referralStage({ status: 'pending' })).toBe('Signed up, no lesson yet')
    expect(referralStage({ status: 'qualified' })).toMatch(/reward waiting/)
    expect(referralStage({ status: 'paid' })).toBe('Reward paid')
    expect(referralStage({ status: 'voided' })).toBe('Voided')
  })
})
