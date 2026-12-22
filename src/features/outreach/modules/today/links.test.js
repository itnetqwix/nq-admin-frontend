import { describe, expect, it } from 'vitest'
import { toAdminHref } from './links'

describe('toAdminHref', () => {
  it('maps server hash links to admin routes', () => {
    expect(toAdminHref('#/outlet/abc')).toBe('/apps/outreach/prospects/abc')
    expect(toAdminHref('#/draft/xyz')).toBe('/apps/outreach/review/xyz')
    expect(toAdminHref('#/inbox')).toBe('/apps/outreach/inbox')
    expect(toAdminHref('#/paid/extra')).toBe('/apps/outreach/paid')
  })
  it('encodes ids', () => {
    expect(toAdminHref('#/outlet/a/b')).toBe('/apps/outreach/prospects/a%2Fb')
  })
  it('returns null for anything that is not a hash link', () => {
    expect(toAdminHref('javascript:alert(1)')).toBeNull()
    expect(toAdminHref('https://example.com')).toBeNull()
    expect(toAdminHref(undefined)).toBeNull()
  })
})
