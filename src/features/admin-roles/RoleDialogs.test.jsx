// @vitest-environment jsdom
import { cleanup, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { renderWithProviders } from 'src/test/renderWithProviders'

vi.mock('react-hot-toast', () => ({ default: { success: vi.fn(), error: vi.fn() } }))
vi.mock('next/link', () => ({ default: ({ href, children }) => <a href={String(href)}>{children}</a> }))
vi.mock('src/services/user360Api', () => ({ revokeUserSession: vi.fn() }))

import { buildAbilityFor } from 'src/configs/acl'
import { AbilityContext } from 'src/layouts/components/acl/Can'
import RoleDialogs from './RoleDialogs'

afterEach(cleanup)

const devicesUser = { id: 'a1', fullname: 'Sam', sessions: [{ id: 's1', deviceLabel: 'Laptop' }] }
const mount = role =>
  renderWithProviders(
    <AbilityContext.Provider
      value={buildAbilityFor('Admin', { account_type: 'Admin', extraInfo: { admin_role: role } })}
    >
      <RoleDialogs devicesUser={devicesUser} inviteRoles={[]} newRolePerms={{}} draftPerms={{}} inviteEmail='' newRoleName='' newRoleLabel='' />
    </AbilityContext.Provider>
  )

// The API asks for users_update to revoke a session.
describe('admin devices dialog', () => {
  it.each([
    ['Auditor', true],
    ['Admin', false]
  ])('%s: Revoke disabled=%s', (role, disabled) => {
    mount(role)
    expect(screen.getByRole('button', { name: 'Revoke' }).disabled).toBe(disabled)
  })
})
