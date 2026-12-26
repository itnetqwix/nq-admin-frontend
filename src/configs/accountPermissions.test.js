import { describe, expect, it } from 'vitest'
import { buildAbilityFor } from 'src/configs/acl'
import { accessFor } from 'src/@core/components/auth/AclGuard'

const as = role => buildAbilityFor('Admin', { account_type: 'Admin', extraInfo: role ? { admin_role: role } : {} })

describe('account review and delete permissions', () => {
  it.each([
    [null, true, true],
    ['Admin', true, true],
    ['Manager', true, false],
    ['Operator', true, false],
    ['Support', false, false],
    ['Auditor', false, false]
  ])('%s: review=%s delete=%s', (role, review, del) => {
    expect(as(role).can('update', 'admin-action-account-review')).toBe(review)
    expect(as(role).can('delete', 'admin-action-user-delete')).toBe(del)
  })

  it('lets every admin role open two-factor enrolment', () => {
    for (const role of ['Operator', 'Support', 'Auditor']) {
      expect(accessFor(as(role), null, '/mfa-enroll')).toBe('allow')
    }
  })
})
