import { describe, expect, it } from 'vitest'
import { safeUrl } from './safeUrl'

describe('safeUrl', () => {
  it('allows http and https, any case', () => {
    expect(safeUrl('https://example.com/a?b=1')).toBe('https://example.com/a?b=1')
    expect(safeUrl('http://example.com')).toBe('http://example.com')
    expect(safeUrl('HTTPS://EXAMPLE.COM')).toBe('HTTPS://EXAMPLE.COM')
  })
  it('rejects script and data schemes', () => {
    expect(safeUrl('javascript:alert(1)')).toBeNull()
    expect(safeUrl('JaVaScRiPt:alert(1)')).toBeNull()
    expect(safeUrl('data:text/html,<script>alert(1)</script>')).toBeNull()
    expect(safeUrl('vbscript:x')).toBeNull()
    expect(safeUrl('file:///etc/passwd')).toBeNull()
  })
  it('rejects relative, protocol-relative and padded strings', () => {
    expect(safeUrl('/apps/outreach')).toBeNull()
    expect(safeUrl('//evil.example.com')).toBeNull()
    expect(safeUrl('example.com')).toBeNull()
    expect(safeUrl(' https://example.com')).toBeNull()
    expect(safeUrl('\njavascript:alert(1)')).toBeNull()
  })
  it('rejects empty and missing values', () => {
    expect(safeUrl('')).toBeNull()
    expect(safeUrl(null)).toBeNull()
    expect(safeUrl(undefined)).toBeNull()
  })
})
