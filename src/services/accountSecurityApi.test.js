// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('src/services/adminApi', () => ({ default: { get: vi.fn(), post: vi.fn(), delete: vi.fn() } }))

import adminApi from 'src/services/adminApi'
import { sessionIdFromAccessToken } from 'src/utils/currentSession'
import { listActiveSessions, revokeOtherActiveSessions } from './accountSecurityApi'

const token = claims => `h.${Buffer.from(JSON.stringify(claims)).toString('base64url')}.s`

beforeEach(() => {
  vi.clearAllMocks()
  window.localStorage.clear()
})

describe('current session', () => {
  it('reads sid from the access token and ignores junk', () => {
    expect(sessionIdFromAccessToken(token({ sid: 'abc123' }))).toBe('abc123')
    expect(sessionIdFromAccessToken(token({}))).toBe('')
    expect(sessionIdFromAccessToken('junk')).toBe('')
    expect(sessionIdFromAccessToken(null)).toBe('')
  })

  it('names this session when listing and when signing out the others', async () => {
    window.localStorage.setItem('accessToken', token({ sid: 'mine' }))
    adminApi.get.mockResolvedValue({ sessions: [] })
    await listActiveSessions()
    await revokeOtherActiveSessions()

    const headers = { 'X-NQ-Session-Id': 'mine' }
    expect(adminApi.get).toHaveBeenCalledWith('/auth/sessions', { headers })
    expect(adminApi.post).toHaveBeenCalledWith('/auth/sessions/revoke-others', {}, { headers })
  })

  it('refuses to sign out "others" when this session is unknown, which would sign out all', async () => {
    window.localStorage.setItem('accessToken', token({}))

    await expect(revokeOtherActiveSessions()).rejects.toThrow(/could not be identified/)
    expect(adminApi.post).not.toHaveBeenCalled()
  })
})
