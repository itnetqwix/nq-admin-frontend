// @vitest-environment jsdom
import { cleanup, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { renderWithProviders } from 'src/test/renderWithProviders'

vi.mock('react-hot-toast', () => ({ default: { success: vi.fn(), error: vi.fn() } }))
vi.mock('next/link', () => ({ default: ({ href, children }) => <a href={String(href)}>{children}</a> }))
vi.mock('src/services/user360Api', () => ({
  getUserStorageHistory: vi.fn(async () => []),
  setUserStorage: vi.fn(),
  cancelUserStoragePlan: vi.fn(),
  resumeUserStoragePlan: vi.fn(),
  releaseUserScheduledChange: vi.fn(),
  revokeUserSession: vi.fn(),
  revokeAllUserSessions: vi.fn(),
  deleteAdminEntity: vi.fn(),
  getClipPlayUrl: vi.fn()
}))

import { buildAbilityFor } from 'src/configs/acl'
import { AbilityContext } from 'src/layouts/components/acl/Can'
import User360OverviewTab from './tabs/User360OverviewTab'
import User360StoragePanel from './User360StoragePanel'

afterEach(cleanup)

const mount = (extraInfo, ui) =>
  renderWithProviders(
    <AbilityContext.Provider value={buildAbilityFor('Admin', { account_type: 'Admin', extraInfo })}>{ui}</AbilityContext.Provider>
  )

const paid = { plan: 'plus_5gb', stripeSubscriptionId: 'sub_1', scheduledPlan: 'free' }
const storagePanel = storage => <User360StoragePanel userId='u1' storage={storage} onRefresh={() => {}} />
const overviewTab = (
  <User360OverviewTab
    userId='u1'
    userData={{ user: { account_type: 'Trainer' }, overview: { sessions: [{ id: 's1', deviceLabel: 'Laptop' }] } }}
    onRefresh={() => {}}
  />
)

const button = name => screen.getByRole('button', { name })
const bundleControls = () => [
  screen.getByRole('combobox', { name: 'Bundle' }),
  screen.getByRole('combobox', { name: 'Interval' }),
  screen.getByLabelText('Period end'),
  button('Save bundle'),
  button('Remove scheduled change')
]

// The API asks for users_update on every one of these writes.
const refused = [
  ['Auditor', { admin_role: 'Auditor' }],
  ['Support', { admin_role: 'Support' }],
  ['a custom role without users_update', { admin_role: 'Moderator', admin_permissions: { users_read: true } }]
]
const allowed = [
  ['SuperAdmin', {}],
  ['Operator', { admin_role: 'Operator' }]
]

describe('User 360 writes follow users_update', () => {
  it.each(refused)('%s cannot change the bundle or the subscription', (_, extraInfo) => {
    mount(extraInfo, storagePanel(paid))
    for (const control of [...bundleControls(), button('Cancel at period end')]) expect(control.disabled).toBe(true)
    cleanup()
    mount(extraInfo, storagePanel({ ...paid, cancelAtPeriodEnd: true }))
    expect(button('Resume renewal').disabled).toBe(true)
  })

  it.each(allowed)('%s can change the bundle and the subscription', (_, extraInfo) => {
    mount(extraInfo, storagePanel(paid))
    for (const control of [...bundleControls(), button('Cancel at period end')]) expect(control.disabled).toBe(false)
  })

  it.each(refused)('%s cannot sign the user out of devices', (_, extraInfo) => {
    mount(extraInfo, overviewTab)
    expect(button('Revoke all devices').disabled).toBe(true)
    expect(button('Revoke').disabled).toBe(true)
  })

  it.each(allowed)('%s can sign the user out of devices', (_, extraInfo) => {
    mount(extraInfo, overviewTab)
    expect(button('Revoke all devices').disabled).toBe(false)
    expect(button('Revoke').disabled).toBe(false)
  })
})
