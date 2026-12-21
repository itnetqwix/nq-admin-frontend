import { describe, expect, it } from 'vitest'
import { safeReturnUrl } from './safeReturnUrl'

describe('safeReturnUrl', () => {
  it('keeps in-app paths with query and hash', () => {
    expect(safeReturnUrl('/apps/finance')).toBe('/apps/finance')
    expect(safeReturnUrl('/apps/users/?q=a&page=2#x')).toBe('/apps/users/?q=a&page=2#x')
  })
  it('rejects external and protocol-relative targets', () => {
    ;['//evil.com', 'https://evil.com', 'http://evil.com/a', 'javascript:alert(1)', '/\\evil.com', 'evil.com', '\\\\evil.com'].forEach(v =>
      expect(safeReturnUrl(v), v).toBe('/home')
    )
  })
  it('rejects control characters', () => {
    expect(safeReturnUrl('/apps/a\nHost: evil')).toBe('/home')
  })
  it('never loops back into auth screens', () => {
    ;['/login', '/login/', '/login/mfa?x=1', '/forgot-password', '/reset-password?token=1', '/mfa-enroll', '/pages/mfa-enroll'].forEach(v =>
      expect(safeReturnUrl(v), v).toBe('/home')
    )
  })
  it('falls back for root, empty and non-strings', () => {
    expect(safeReturnUrl('/')).toBe('/home')
    expect(safeReturnUrl('')).toBe('/home')
    expect(safeReturnUrl(undefined)).toBe('/home')
    expect(safeReturnUrl(['/apps/booking'])).toBe('/apps/booking')
    expect(safeReturnUrl('//x', '/apps')).toBe('/apps')
  })
  it('does not mistake a path that merely starts with an auth word', () => {
    expect(safeReturnUrl('/loginhistory')).toBe('/loginhistory')
  })
})
