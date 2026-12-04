import { describe, expect, it } from 'vitest'
import { formatUserError, friendlyErrorMessage } from './userFriendlyError'

describe('userFriendlyError', () => {
  it('turns raw network failures into calm, actionable copy', () => {
    const res = formatUserError(new TypeError('Failed to fetch'))
    expect(res.title).toBe('Connection issue')
    expect(res.message).toMatch(/Unable to reach NetQwix servers/i)
    expect(res.code).toBe('NETWORK')
  })

  it('distinguishes expired session vs invalid credentials on 401', () => {
    const expired = formatUserError({ status: 401, message: 'jwt expired' })
    expect(expired.title).toBe('Session expired')
    expect(expired.message).toMatch(/sign in again/i)

    const badCreds = formatUserError({ status: 401, message: 'Invalid email or password' })
    expect(badCreds.title).toBe('Sign-in failed')
    expect(badCreds.message).toMatch(/email or password/i)
  })

  it('explains 403 RBAC denials clearly', () => {
    const res = formatUserError({ status: 403, message: 'This action is disabled for your admin account' })
    expect(res.title).toBe('Access restricted')
    expect(res.message).toMatch(/Super Admin/i)
  })

  it('formats 404, 429 (with retryAfter), and 5xx cleanly while preserving requestId', () => {
    expect(formatUserError({ status: 404 }).title).toBe('Not found')

    const rate = formatUserError({ status: 429, retryAfter: '30' })
    expect(rate.title).toBe('Too many requests')
    expect(rate.message).toContain('30s')

    const server = formatUserError({ status: 502, requestId: 'req_abc123', message: 'Bad Gateway' })
    expect(server.title).toBe('Server error')
    expect(server.requestId).toBe('req_abc123')
    expect(server.message).toMatch(/team has been notified/i)
  })

  it('hides opaque database/runtime errors behind the fallback message', () => {
    const msg = friendlyErrorMessage('MongoServerError: Cast to ObjectId failed for value "xyz"')
    expect(msg).not.toContain('ObjectId')
    expect(msg).toMatch(/Something went wrong/i)
  })

  it('preserves clean domain validation errors for the user', () => {
    const msg = friendlyErrorMessage('Promo code has already expired.')
    expect(msg).toBe('Promo code has already expired.')
  })
})
