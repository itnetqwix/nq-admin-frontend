// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('src/utils/sessionExpired', () => ({ handleSessionExpired: vi.fn() }))
vi.mock('src/utils/apiBase', () => ({ requireApiBaseUrl: () => 'https://api.test' }))

import { handleSessionExpired } from 'src/utils/sessionExpired'
import { adminFetch } from './http'

const reply = (status, body = {}) => ({ ok: status < 400, status, json: async () => body })

/** The API call answers 401; the refresh call answers with `refresh`. */
const serve = refresh =>
  vi.stubGlobal('fetch', vi.fn(async url => (String(url).endsWith('/auth/refresh') ? refresh() : reply(401))))

describe('expiring the session after a 401', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    window.localStorage.setItem('accessToken', 'at')
    window.localStorage.setItem('refreshToken', 'rt')
  })

  it.each([
    ['is unavailable', () => reply(503)],
    ['is rate limited', () => reply(429)],
    [
      'cannot be reached',
      () => {
        throw new TypeError('Failed to fetch')
      }
    ]
  ])('keeps the session when refresh %s', async (_, refresh) => {
    serve(refresh)
    await adminFetch('/admin/users')

    expect(handleSessionExpired).not.toHaveBeenCalled()
  })

  it('signs out when the refresh token is rejected', async () => {
    serve(() => reply(401))
    await adminFetch('/admin/users')

    expect(handleSessionExpired).toHaveBeenCalled()
  })
})
