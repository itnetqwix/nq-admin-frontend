// @vitest-environment jsdom
import { cleanup, fireEvent, screen, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { renderWithProviders } from 'src/test/renderWithProviders'

vi.mock('react-hot-toast', () => ({ default: { success: vi.fn(), error: vi.fn() } }))
vi.mock('src/services/userAdminApi', () => ({ updateTrainerStatus: vi.fn(async () => ({})) }))

import { updateTrainerStatus } from 'src/services/userAdminApi'
import { DataGrid } from 'src/components/ui/data-grid'
import { buildAbilityFor } from 'src/configs/acl'
import { AbilityContext } from 'src/layouts/components/acl/Can'
import TrainerStatus from './TrainerStatus'

afterEach(() => {
  cleanup()
  vi.clearAllMocks()
})

const rows = [
  { id: 't1', fullname: 'Ada', status: 'pending' },
  { id: 't2', fullname: 'Ben', status: 'pending' }
]
const columns = [{ field: 'status', renderCell: p => <TrainerStatus params={p} /> }]

const mount = role => {
  const ability = buildAbilityFor('Admin', { account_type: 'Admin', extraInfo: role ? { admin_role: role } : {} })
  renderWithProviders(
    <AbilityContext.Provider value={ability}>
      <DataGrid rows={rows} columns={columns} />
    </AbilityContext.Provider>
  )
}
const statusOf = name => screen.getByRole('combobox', { name: `Status for ${name}` })

describe('trainer status in the list', () => {
  it('changes only the row it was chosen on', async () => {
    mount()
    fireEvent.change(statusOf('Ada'), { target: { value: 'rejected' } })
    await waitFor(() => expect(updateTrainerStatus).toHaveBeenCalledTimes(1))
    expect(updateTrainerStatus).toHaveBeenCalledWith('t1', 'rejected')
    expect(statusOf('Ben').value).toBe('pending')
  })

  it.each(['Support', 'Auditor'])('is disabled for %s', role => {
    mount(role)
    expect(statusOf('Ada').disabled).toBe(true)
  })
})
