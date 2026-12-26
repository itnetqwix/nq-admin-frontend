// @vitest-environment jsdom
import { cleanup, fireEvent, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { renderWithProviders } from 'src/test/renderWithProviders'

const router = { pathname: '/login', route: '/login', query: {}, push: vi.fn(), replace: vi.fn(), isReady: true }
vi.mock('next/router', () => ({ useRouter: () => router }))
vi.mock('next/link', () => ({ default: ({ href, children }) => <a href={String(href)}>{children}</a> }))
vi.mock('react-hot-toast', () => ({ default: { success: vi.fn(), error: vi.fn() } }))
vi.mock('src/@core/components/icon', () => ({ default: () => <span /> }))
vi.mock('src/@core/layouts/BlankLayout', () => ({ default: ({ children }) => children }))
vi.mock('src/components/admin', () => ({ OpsAuthShell: ({ children }) => <main>{children}</main> }))
vi.mock('src/components/admin/AdminGoogleSignIn', () => ({ default: () => null }))
vi.mock('src/utils/installApiAuthHandler', () => ({ installApiAuthHandler: vi.fn() }))

import GuestGuard from 'src/@core/components/auth/GuestGuard'
import { AuthProvider } from 'src/context/AuthContext'
import LoginPage from 'src/pages/login'
import MfaPage from 'src/pages/login/mfa'

const reply = (status, body) => ({ ok: status < 400, status, json: async () => body })
const mount = Page =>
  renderWithProviders(
    <AuthProvider>
      <GuestGuard fallback={<p>spinner</p>}>
        <Page />
      </GuestGuard>
    </AuthProvider>
  )
const signIn = async () => {
  fireEvent.change(await screen.findByPlaceholderText('name@netqwix.com'), { target: { value: 'a@example.com' } })
  fireEvent.change(screen.getByPlaceholderText('Enter your password'), { target: { value: 'password123' } })
  fireEvent.click(screen.getByRole('button', { name: 'Sign in to console' }))
}

beforeEach(() => {
  window.localStorage.clear()
  window.sessionStorage.clear()
  vi.stubGlobal('fetch', vi.fn())
})
afterEach(() => {
  cleanup()
  vi.clearAllMocks()
  vi.unstubAllGlobals()
})

describe('a refused sign-in says why', () => {
  it.each([
    [429, 'Too many login attempts.'],
    [429, 'Too many failed login attempts. Try again in 15 minutes.'],
    [400, 'Wrong password.']
  ])('%s: %s', async (status, error) => {
    fetch.mockResolvedValue(reply(status, { status: 0, error }))
    mount(LoginPage)
    await signIn()
    expect(await screen.findByText(error)).toBeTruthy()
    expect(screen.getByPlaceholderText('name@netqwix.com').value).toBe('a@example.com')
  })

  it('when the account cannot be loaded after a correct password', async () => {
    fetch.mockImplementation(async url =>
      String(url).endsWith('/user/me')
        ? reply(403, { error: 'This account is suspended.' })
        : reply(200, { result: { data: { access_token: 'at', account_type: 'Admin' } } })
    )
    mount(LoginPage)
    await signIn()
    await waitFor(() => expect(screen.getByText(/suspended|permission/i)).toBeTruthy())
  })

  it('on the two-factor step', async () => {
    window.sessionStorage.setItem('nq_admin_mfa_challenge', 'c')
    fetch.mockResolvedValue(reply(429, { status: 0, error: 'Too many login attempts.' }))
    mount(MfaPage)
    fireEvent.change(await screen.findByLabelText('Authenticator or recovery code'), { target: { value: '123456' } })
    expect(await screen.findByText('Too many login attempts.')).toBeTruthy()
  })
})
