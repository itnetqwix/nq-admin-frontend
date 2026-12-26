import { describe, expect, it, vi } from 'vitest'

vi.mock('logrocket', () => ({ default: { init: vi.fn(), identify: vi.fn() } }))

import { sanitizeRequest, sanitizeResponse } from './logrocket'

describe('session replay sanitizers', () => {
  it.each(['/auth/login', '/auth/2fa/challenge', '/user/2fa/totp/confirm', '/user/2fa/disable'])(
    'drops the body sent to %s',
    path => {
      const out = sanitizeRequest({ url: `https://api.test${path}`, headers: { Authorization: 'Bearer x' }, body: 'pw' })
      expect(out.body).toBeUndefined()
      expect(out.headers.Authorization).toBe('')
    }
  )

  it('drops secret responses, with or without a URL', () => {
    expect(sanitizeResponse({ url: 'https://api.test/user/2fa/totp/setup', body: '{}' }).body).toBeUndefined()
    expect(sanitizeResponse({ body: '{"data":{"recoveryCodes":["A"]}}' }).body).toBeUndefined()
    expect(sanitizeResponse({ body: '{"data":{"items":[]}}' }).body).toBe('{"data":{"items":[]}}')
  })

  it('leaves ordinary requests alone', () => {
    expect(sanitizeRequest({ url: 'https://api.test/admin/users', headers: {}, body: 'b' }).body).toBe('b')
  })
})
