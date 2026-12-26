// @vitest-environment jsdom
import { cleanup, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { AbilityContext } from 'src/layouts/components/acl/Can'
import { buildAbilityFor } from 'src/configs/acl'
import { renderWithProviders } from 'src/test/renderWithProviders'

vi.mock('react-hot-toast', () => ({ default: { success: vi.fn(), error: vi.fn() } }))
vi.mock('src/services/clipsAdminApi', () => ({ approveTraineeAccount: vi.fn(), rejectTraineeAccount: vi.fn() }))
vi.mock('src/services/verificationApi', () => ({ approveTrainerVerification: vi.fn(), rejectTrainerVerification: vi.fn() }))

import Actions from './User360AccountReviewActions'

afterEach(cleanup)

const show = (role, props) =>
  renderWithProviders(
    <AbilityContext.Provider value={buildAbilityFor('Admin', { account_type: 'Admin', extraInfo: { admin_role: role } })}>
      <Actions userId='u1' {...props} />
    </AbilityContext.Provider>
  )
const button = name => screen.queryByRole('button', { name })

describe('User 360 account actions', () => {
  it('offers both actions on a pending expert', () => {
    show('Operator', { accountType: 'Trainer', status: 'pending' })
    expect(button('Approve account')).toBeTruthy()
    expect(button('Reject account')).toBeTruthy()
  })

  it('offers no action on a rejected expert, who must reapply', () => {
    show('Operator', { accountType: 'Trainer', status: 'rejected' })
    expect(button('Approve account')).toBeNull()
    expect(button('Reject account')).toBeNull()
    expect(screen.getByText(/must reapply/)).toBeTruthy()
  })

  it('lets a rejected enthusiast be approved, not rejected again', () => {
    show('Operator', { accountType: 'Trainee', status: 'rejected' })
    expect(button('Approve account')).toBeTruthy()
    expect(button('Reject account')).toBeNull()
  })

  it.each(['Auditor', 'Support'])('gives %s no actions', role => {
    show(role, { accountType: 'Trainer', status: 'pending' })
    expect(button('Approve account')).toBeNull()
    expect(screen.getByText(/not change it/)).toBeTruthy()
  })
})
