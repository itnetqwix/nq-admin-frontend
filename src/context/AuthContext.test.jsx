// @vitest-environment jsdom
import { act, cleanup, render, waitFor } from '@testing-library/react'
import { useContext } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const router = { pathname: '/login', query: {}, push: vi.fn(), replace: vi.fn(), isReady: true }
vi.mock('next/router', () => ({ useRouter: () => router }))
vi.mock('react-hot-toast', () => ({ default: { success: vi.fn(), error: vi.fn() } }))
vi.mock('src/utils/installApiAuthHandler', () => ({ installApiAuthHandler: vi.fn() }))
vi.mock('src/services/adminAuthApi', () => ({ verifyGoogleAdminLogin: vi.fn() }))

import { verifyGoogleAdminLogin } from 'src/services/adminAuthApi'
import { AuthContext, AuthProvider } from './AuthContext'

let auth
const Probe = () => {
  auth = useContext(AuthContext)

  return null
}
const mount = async () => {
  render(
    <AuthProvider>
      <Probe />
    </AuthProvider>
  )
  await waitFor(() => expect(auth.bootstrapped).toBe(true))
}
const reply = (status, body) => ({ ok: status < 400, status, json: async () => body })
const logoutCalls = () => fetch.mock.calls.filter(([url]) => String(url).endsWith('/auth/logout'))

beforeEach(() => {
  window.localStorage.clear()
  window.sessionStorage.clear()
  router.pathname = '/login'
  router.query = {}
  vi.stubGlobal('fetch', vi.fn())
})
afterEach(() => {
  cleanup()
  vi.clearAllMocks()
  vi.unstubAllGlobals()
})

describe('stored session when /user/me fails', () => {
  const stored = () => {
    window.localStorage.setItem('accessToken', 'at')
    window.localStorage.setItem('refreshToken', 'rt')
  }

  it.each([
    ['a server error', () => Promise.resolve(reply(503, {}))],
    ['a rate limit', () => Promise.resolve(reply(429, { status: 0, error: 'Too many requests.' }))],
    ['a network failure', () => Promise.reject(new TypeError('Failed to fetch'))]
  ])('keeps the tokens after %s and can retry', async (_, respond) => {
    stored()
    fetch.mockImplementation(respond)
    await mount()

    expect(auth.sessionError).toBe(true)
    expect(window.localStorage.getItem('accessToken')).toBe('at')
    expect(window.localStorage.getItem('refreshToken')).toBe('rt')

    fetch.mockImplementation(() => Promise.resolve(reply(200, { userInfo: { _id: 'a1', account_type: 'Admin' } })))
    await act(async () => auth.retrySession())
    await waitFor(() => expect(auth.user?._id).toBe('a1'))
    expect(auth.sessionError).toBe(false)
  })

  it('clears the tokens when the server rejects them', async () => {
    stored()
    fetch.mockResolvedValue(reply(401, { error: 'Unauthorized' }))
    await mount()

    expect(auth.sessionError).toBe(false)
    expect(window.localStorage.getItem('accessToken')).toBeNull()
  })
})

describe('sign-in', () => {
  it('asks for the code when Google sign-in needs two-factor', async () => {
    verifyGoogleAdminLogin.mockResolvedValue({
      ok: true,
      data: { data: { two_factor_required: true, challenge_token: 'ch-1' } }
    })
    await mount()
    const onError = vi.fn()
    await act(async () => auth.loginWithGoogle({ id_token: 'g', rememberMe: false }, onError))

    expect(router.push).toHaveBeenCalledWith('/login/mfa?remember=0')
    expect(window.sessionStorage.getItem('nq_admin_mfa_challenge')).toBe('ch-1')
    expect(onError).not.toHaveBeenCalled()
  })

  it('shows the rate-limit message instead of a missing-token error', async () => {
    fetch.mockResolvedValue(reply(429, { status: 0, error: 'Too many login attempts.' }))
    await mount()
    const onError = vi.fn()
    await act(async () => auth.login({ email: 'a@b.co', password: 'secret1' }, onError))

    expect(onError).toHaveBeenCalledWith('Too many login attempts.')
  })

  it('does the same on the two-factor step', async () => {
    window.sessionStorage.setItem('nq_admin_mfa_challenge', 'ch-1')
    fetch.mockResolvedValue(reply(429, { status: 0, error: 'Too many login attempts.' }))
    await mount()
    const onError = vi.fn()
    await act(async () => auth.completeTwoFactor('123456', onError))

    expect(onError).toHaveBeenCalledWith('Too many login attempts.')
  })

  it('revokes the session issued to a non-admin account', async () => {
    fetch.mockResolvedValue(reply(200, { data: { access_token: 'at', refresh_token: 'rt', account_type: 'Trainee' } }))
    await mount()
    const onError = vi.fn()
    await act(async () => auth.login({ email: 'a@b.co', password: 'secret1' }, onError))

    expect(onError).toHaveBeenCalledWith('Please login with admin account')
    expect(JSON.parse(logoutCalls()[0][1].body)).toEqual({ refresh_token: 'rt' })
    expect(window.localStorage.getItem('accessToken')).toBeNull()
  })
})
