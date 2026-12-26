// @vitest-environment jsdom
import { cleanup, fireEvent, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { renderWithProviders } from 'src/test/renderWithProviders'

vi.mock('react-hot-toast', () => ({ default: { success: vi.fn(), error: vi.fn() } }))
vi.mock('src/services/user360Api', () => ({ deleteAdminEntity: vi.fn(async () => ({})), getClipPlayUrl: vi.fn() }))

import { deleteAdminEntity } from 'src/services/user360Api'
import { buildAbilityFor } from 'src/configs/acl'
import { AbilityContext } from 'src/layouts/components/acl/Can'
import { DeleteActions } from './user360Parts'

const admin = {}
const hardOnly = { admin_role: 'Moderator', admin_permissions: { can_hard_delete: true } }
const softOnly = { admin_role: 'Moderator', admin_permissions: { can_soft_delete_entities: true } }
const NEEDS_PERMISSION = 'Deleting clips needs the hard delete permission.'

beforeEach(() => vi.stubGlobal('prompt', vi.fn(() => 'DELETE')))
afterEach(() => {
  cleanup()
  vi.clearAllMocks()
  vi.unstubAllGlobals()
})

const mount = (extraInfo, entityType, policy) =>
  renderWithProviders(
    <AbilityContext.Provider value={buildAbilityFor('Admin', { account_type: 'Admin', extraInfo })}>
      <DeleteActions entityType={entityType} entityId='x1' hardDeletePolicy={policy} />
    </AbilityContext.Provider>
  )
const names = () => screen.queryAllByRole('button').map(b => b.textContent)

// The server removes a clip for good whichever mode is asked for, and asks for the hard delete permission.
describe('deleting a video clip', () => {
  it.each([
    ['SuperAdmin', admin],
    ['Admin', { admin_role: 'Admin' }],
    ['a custom role with hard delete', hardOnly]
  ])('%s can, with one button that says it is permanent', async (_, extraInfo) => {
    // The server's environment policy for hard delete does not apply to clips.
    mount(extraInfo, 'clip', { hardDeleteEnabled: false })
    expect(names()).toEqual(['Delete permanently'])
    expect(screen.getByRole('button').disabled).toBe(false)
    expect(screen.getByText('Cannot be undone')).toBeTruthy()

    fireEvent.click(screen.getByRole('button', { name: 'Delete permanently' }))
    expect(window.prompt.mock.calls[0][0]).toBe(
      'This permanently deletes the video clip and cannot be undone. Type DELETE to confirm.'
    )
    await waitFor(() => expect(deleteAdminEntity).toHaveBeenCalledWith({ entityType: 'clip', entityId: 'x1', mode: 'hard' }))
  })

  it('does nothing unless DELETE is typed', () => {
    window.prompt.mockReturnValue('delete')
    mount(admin, 'clip')
    fireEvent.click(screen.getByRole('button', { name: 'Delete permanently' }))
    expect(deleteAdminEntity).not.toHaveBeenCalled()
  })

  it.each([
    ['Manager', { admin_role: 'Manager' }],
    ['Operator', { admin_role: 'Operator' }],
    ['Support', { admin_role: 'Support' }],
    ['Auditor', { admin_role: 'Auditor' }],
    ['a custom role with only soft delete', softOnly]
  ])('%s sees the button disabled, with the reason', (_, extraInfo) => {
    mount(extraInfo, 'clip')
    const button = screen.getByRole('button', { name: 'Delete permanently' })
    expect(button.disabled).toBe(true)
    expect(screen.getByText(NEEDS_PERMISSION)).toBeTruthy()
    fireEvent.click(button)
    expect(window.prompt).not.toHaveBeenCalled()
  })
})

// For these the server keeps the record on a soft delete.
describe('deleting other records', () => {
  it.each(['report', 'saved_session', 'booked_session'])('%s keeps soft and hard delete', async entityType => {
    mount(admin, entityType)
    expect(names()).toEqual(['Soft delete', 'Hard delete'])
    fireEvent.click(screen.getByRole('button', { name: 'Soft delete' }))
    expect(window.prompt.mock.calls[0][0]).toBe('Type DELETE to soft delete this record')
    await waitFor(() => expect(deleteAdminEntity).toHaveBeenCalledWith({ entityType, entityId: 'x1', mode: 'soft' }))
  })

  it('still holds a report hard delete to the environment policy', () => {
    window.prompt.mockReturnValue('HARD')
    mount(admin, 'report', { hardDeleteEnabled: false })
    fireEvent.click(screen.getByRole('button', { name: 'Hard delete' }))
    expect(deleteAdminEntity).not.toHaveBeenCalled()
  })

  it('offers nothing to an admin without a delete permission', () => {
    mount({ admin_role: 'Auditor' }, 'report')
    expect(names()).toEqual([])
  })
})
