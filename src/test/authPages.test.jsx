// @vitest-environment jsdom
import { cleanup, fireEvent, screen, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { renderWithProviders } from 'src/test/renderWithProviders'

const state = { router: null, auth: null }
vi.mock('next/router', () => ({ useRouter: () => state.router }))
vi.mock('next/link', () => ({ default: ({ href, children }) => <a href={String(href)}>{children}</a> }))
vi.mock('react-hot-toast', () => ({ default: { success: vi.fn(), error: vi.fn() } }))
vi.mock('src/@core/components/icon', () => ({ default: () => <span /> }))
vi.mock('src/@core/layouts/BlankLayout', () => ({ default: ({ children }) => children }))
vi.mock('src/components/admin', () => ({ OpsAuthShell: ({ children }) => <main>{children}</main> }))
vi.mock('src/hooks/useAuth', () => ({ useAuth: () => state.auth }))
vi.mock('src/services/adminApi', () => ({ default: { post: vi.fn() } }))
vi.mock('src/components/admin/AdminGoogleSignIn', () => ({ default: () => null }))

import adminApi from 'src/services/adminApi'
import ResetPassword from 'src/pages/reset-password'
import MfaEnrollPage from 'src/pages/mfa-enroll'
import ForgotPassword from 'src/pages/forgot-password'
import LoginPage from 'src/pages/login'

afterEach(() => {
  cleanup()
  vi.clearAllMocks()
  vi.unstubAllGlobals()
  window.localStorage.clear()
})

const newRouter = (over = {}) => ({ query: {}, pathname: '/', replace: vi.fn(), push: vi.fn(), isReady: true, ...over })

describe('login page', () => {
  it('has a button that shows the password', () => {
    state.router = newRouter()
    state.auth = { loading: false, login: vi.fn() }
    renderWithProviders(<LoginPage />)
    const field = screen.getByPlaceholderText('Enter your password')
    expect(field.type).toBe('password')

    fireEvent.click(screen.getByRole('button', { name: 'Show password' }))
    expect(field.type).toBe('text')

    fireEvent.click(screen.getByRole('button', { name: 'Hide password' }))
    expect(field.type).toBe('password')
  })
})

describe('password pages', () => {
  it('are not behind either guard, so a signed-in admin can open them', () => {
    for (const Page of [ResetPassword, ForgotPassword]) {
      expect(Page.authGuard).toBe(false)
      expect(Page.guestGuard).toBe(false)
    }
  })

  it('signs the current admin out after saving a password', async () => {
    state.router = newRouter({ query: { token: 't' } })
    state.auth = { user: { email: 'me@netqwix.com' }, logout: vi.fn() }
    vi.stubGlobal('fetch', vi.fn(async () => ({ ok: true, json: async () => ({ status: 'SUCCESS' }) })))
    renderWithProviders(<ResetPassword />)

    expect(screen.getByText(/signed in as me@netqwix.com/)).toBeTruthy()
    fireEvent.change(screen.getByLabelText('New password'), { target: { value: 'Long-password-1' } })
    fireEvent.change(screen.getByLabelText('Confirm password'), { target: { value: 'Long-password-1' } })
    fireEvent.click(screen.getByRole('button', { name: 'Save password' }))

    await waitFor(() => expect(state.auth.logout).toHaveBeenCalled())
  })
})

describe('two-factor enrolment', () => {
  it('asks for a current code before replacing an active authenticator', async () => {
    window.localStorage.setItem('accessToken', 'at')
    state.router = newRouter()
    state.auth = { bootstrapped: true, logout: vi.fn() }
    adminApi.post
      .mockRejectedValueOnce(Object.assign(new Error('Enter a current authenticator or recovery code.'), { status: 400 }))
      .mockResolvedValueOnce({ secret: 'ABCDEF', otpauthUrl: 'otpauth://totp/x?secret=ABCDEF' })
    renderWithProviders(<MfaEnrollPage />)

    fireEvent.change(await screen.findByLabelText('Current authenticator or recovery code'), {
      target: { value: '123456' }
    })
    fireEvent.click(screen.getByRole('button', { name: 'Continue' }))

    expect(await screen.findByAltText('Authenticator QR')).toBeTruthy()
    expect(adminApi.post).toHaveBeenLastCalledWith('/user/2fa/totp/setup', { code: '123456' })
  })

  it('creates one secret per visit and never sends it to another site', async () => {
    window.localStorage.setItem('accessToken', 'at')
    state.router = newRouter()
    state.auth = { bootstrapped: true, logout: vi.fn() }
    adminApi.post.mockResolvedValue({ secret: 'ABCDEF', otpauthUrl: 'otpauth://totp/x?secret=ABCDEF' })
    renderWithProviders(<MfaEnrollPage />)
    const img = await screen.findByAltText('Authenticator QR')
    expect(img.getAttribute('src')).toMatch(/^data:image\/gif;base64,/)

    // A new router object (as Next hands out on any route change) plus a re-render.
    state.router = newRouter({ query: { later: '1' } })
    fireEvent.change(screen.getByPlaceholderText('123456'), { target: { value: '1' } })
    expect(adminApi.post).toHaveBeenCalledTimes(1)
  })
})
