import { describe, expect, it } from 'vitest'
import { fmtDate, money, words } from './format'

describe('words', () => {
  it('turns underscores into spaces', () => {
    expect(words('rate_card_received')).toBe('rate card received')
  })
  it('copes with empty and non-string input', () => {
    expect(words(null)).toBe('')
    expect(words(undefined)).toBe('')
    expect(words(42)).toBe('42')
  })
})

describe('fmtDate', () => {
  it('returns empty text for no date', () => {
    expect(fmtDate('')).toBe('')
    expect(fmtDate(null)).toBe('')
    expect(fmtDate(undefined)).toBe('')
  })
  it('formats a real date as non-empty text containing the year', () => {
    expect(fmtDate('2026-12-21T10:30:00Z')).toContain('2026')
  })
})

describe('money', () => {
  it('prefixes a dollar sign and keeps at most two decimals', () => {
    expect(money(0)).toBe('$0')
    expect(money(12.5)).toBe('$12.5')
    expect(money('7')).toBe('$7')
    expect(money(1.239)).toBe('$1.24')
  })
  it('returns empty text for null and empty string', () => {
    expect(money(null)).toBe('')
    expect(money(undefined)).toBe('')
    expect(money('')).toBe('')
  })
})
