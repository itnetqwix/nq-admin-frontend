// @vitest-environment jsdom
import { cleanup, fireEvent, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { ALL_PERMISSION_KEYS, ROLE_MATRIX } from 'src/configs/adminRoleMatrix'
import { AbilityContext } from 'src/layouts/components/acl/Can'
import { getRolesMatrix, listAdminRoles, updateAdminPermissions } from 'src/services/adminLogsApi'
import { renderWithProviders } from 'src/test/renderWithProviders'
import AdminRolesPage from './AdminRolesPage'

vi.mock('src/services/adminLogsApi', () => ({
  assignAdminRole: vi.fn(),
  createCustomRole: vi.fn(),
  deleteCustomRole: vi.fn(),
  getRolesMatrix: vi.fn(),
  inviteAdmin: vi.fn(),
  listAdminRoles: vi.fn(),
  revokeAuthSession: vi.fn(),
  updateAdminPermissions: vi.fn(),
  updateCustomRole: vi.fn()
}))

const account = (admin_role, admin_permissions) => ({
  id: 'a1',
  fullname: 'Sam Staff',
  email: 'sam@example.com',
  admin_role,
  admin_permissions,
  sessions: []
})

const onlyOn = keys => Object.fromEntries(ALL_PERMISSION_KEYS.map(k => [k, keys.includes(k)]))
const keysOn = map => ALL_PERMISSION_KEYS.filter(k => map[k] === true)

async function openEditFor(row) {
  listAdminRoles.mockResolvedValue({ items: [row] })
  renderWithProviders(
    <AbilityContext.Provider value={{ can: () => true }}>
      <AdminRolesPage />
    </AbilityContext.Provider>
  )
  fireEvent.click(await screen.findByRole('button', { name: 'Edit' }))
}

const toggle = key => screen.getByRole('checkbox', { name: key })
const shownOn = () => ALL_PERMISSION_KEYS.filter(k => toggle(k).checked)
const saveButton = () => screen.getByRole('button', { name: 'Save overrides' })

async function savedMapAfterTurningOff(key) {
  fireEvent.click(toggle(key))
  fireEvent.click(saveButton())
  await waitFor(() => expect(updateAdminPermissions).toHaveBeenCalledTimes(1))
  return updateAdminPermissions.mock.calls[0][1]
}

beforeEach(() => {
  getRolesMatrix.mockResolvedValue({ matrix: ROLE_MATRIX })
  updateAdminPermissions.mockResolvedValue({})
})

afterEach(() => {
  cleanup()
  vi.clearAllMocks()
})

describe('Admin Roles "Edit" dialog', () => {
  const partial = { nav_home: true, users_read: true }

  it('shows a key missing from a Manager map as off', async () => {
    await openEditFor(account('Manager', partial))

    expect(shownOn()).toEqual(['nav_home', 'users_read'])
  })

  it('keeps the Admin role default for a key missing from an Admin map', async () => {
    await openEditFor(account('Admin', { nav_home: true, users_delete: false }))

    expect(toggle('users_update').checked).toBe(true)
    expect(toggle('users_delete').checked).toBe(false)
  })

  it('shows the role default when nothing is stored', async () => {
    await openEditFor(account('Auditor', null))

    expect(shownOn()).toEqual(keysOn(ROLE_MATRIX.Auditor))
  })

  it("shows a custom role's own switches when the account has none stored", async () => {
    getRolesMatrix.mockResolvedValue({
      matrix: { ...ROLE_MATRIX, Moderator: onlyOn(['nav_home']) },
      roles: ['Admin', 'Moderator'],
      custom: ['Moderator']
    })
    await openEditFor(account('Moderator', null))

    expect(shownOn()).toEqual(['nav_home'])
  })

  it('shows everything off for a role name that matches no role', async () => {
    await openEditFor(account('Ghost', null))

    expect(shownOn()).toEqual([])
  })

  it('writes nothing when saved unchanged', async () => {
    await openEditFor(account('Manager', partial))

    expect(saveButton().disabled).toBe(true)
    fireEvent.click(saveButton())
    expect(updateAdminPermissions).not.toHaveBeenCalled()
  })

  it('has nothing to save once a switch is put back', async () => {
    await openEditFor(account('Manager', partial))

    fireEvent.click(toggle('users_update'))
    expect(saveButton().disabled).toBe(false)
    fireEvent.click(toggle('users_update'))
    expect(saveButton().disabled).toBe(true)
  })

  it('saves only the change on top of what the account already had', async () => {
    await openEditFor(account('Manager', partial))

    expect(await savedMapAfterTurningOff('users_read')).toEqual(onlyOn(['nav_home']))
  })
})
