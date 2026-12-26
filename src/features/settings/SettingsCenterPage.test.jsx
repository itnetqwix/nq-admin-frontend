// @vitest-environment jsdom
import { cleanup, fireEvent, screen, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { renderWithProviders } from 'src/test/renderWithProviders'

const routerState = { query: {} }
vi.mock('next/router', () => ({ useRouter: () => ({ query: routerState.query, replace: vi.fn() }) }))
vi.mock('next/link', () => ({ default: ({ href, children }) => <a href={String(href)}>{children}</a> }))
vi.mock('react-hot-toast', () => ({ default: { success: vi.fn(), error: vi.fn() } }))
vi.mock('src/@core/components/icon', () => ({ default: () => <span /> }))
vi.mock('src/@core/hooks/useSettings', () => ({ useSettings: () => ({ settings: {}, saveSettings: vi.fn() }) }))
vi.mock('src/design-system/theme/ThemeProvider', () => ({ useThemeMode: () => ({ preference: 'light', setPreference: vi.fn() }) }))
vi.mock('src/hooks/useAuth', () => ({ useAuth: () => ({ user: { email: 'a@b.co' } }) }))
vi.mock('src/layouts/components/AdminPageShell', () => ({ default: ({ children }) => <section>{children}</section> }))
vi.mock('src/services/adminLogsApi', () => ({ putAdminPreferences: vi.fn() }))
vi.mock('src/services/accountSecurityApi', () => ({
  disableTwoFactor: vi.fn(async () => ({})),
  getTwoFactorStatus: vi.fn(async () => ({ enabled: true, method: 'totp' })),
  listActiveSessions: vi.fn(async () => [
    { id: 's1', deviceLabel: 'This laptop', isCurrent: true },
    { id: 's2', deviceLabel: 'Old phone', isCurrent: false }
  ]),
  listTrustedDevices: vi.fn(async () => []),
  revokeActiveSession: vi.fn(),
  revokeOtherActiveSessions: vi.fn(),
  revokeTrustedDevice: vi.fn()
}))

import { disableTwoFactor } from 'src/services/accountSecurityApi'
import SettingsCenterPage from './SettingsCenterPage'

afterEach(() => {
  cleanup()
  routerState.query = {}
})

describe('admin security settings', () => {
  it('needs a code to disable two-factor, and sends it', async () => {
    renderWithProviders(<SettingsCenterPage />)
    fireEvent.click(await screen.findByRole('button', { name: 'Disable 2FA' }))
    const confirm = screen.getAllByRole('button', { name: 'Disable 2FA' }).at(-1)
    expect(confirm.disabled).toBe(true)

    fireEvent.change(screen.getByLabelText('Authenticator or recovery code'), { target: { value: '123456' } })
    fireEvent.click(confirm)

    await waitFor(() => expect(disableTwoFactor).toHaveBeenCalledWith({ code: '123456' }))
  })

  it('marks the current session and offers Revoke only on the others', async () => {
    routerState.query = { section: 'devices' }
    renderWithProviders(<SettingsCenterPage />)

    expect(await screen.findByText('Current')).toBeTruthy()
    expect(screen.getAllByRole('button', { name: 'Revoke' })).toHaveLength(1)
  })
})
