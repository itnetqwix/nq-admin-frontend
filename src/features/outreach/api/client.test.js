import { describe, expect, it } from 'vitest'
import { outreachUrl } from './client'

describe('outreachUrl', () => {
  it('uses the built-in same-origin route by default, with a trailing slash before any query', () => {
    expect(outreachUrl('/me')).toBe('/api/outreach/api/me/')
    expect(outreachUrl('/outlets?q=a&b=1')).toBe('/api/outreach/api/outlets/?q=a&b=1')
    expect(outreachUrl('/agents/')).toBe('/api/outreach/api/agents/')
  })
})
