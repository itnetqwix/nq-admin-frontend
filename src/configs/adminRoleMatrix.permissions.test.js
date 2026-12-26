import { describe, expect, it } from 'vitest'
import { effectiveAdminPermissions, ROLE_MATRIX } from './adminRoleMatrix'
import { buildAbilityFor } from './acl'

// Mirrors resolveAdminPermissions in nq-backend-main/src/modules/admin/adminPermission.ts.
const user = (admin_role, admin_permissions) => ({ account_type: 'Admin', extraInfo: { admin_role, admin_permissions } })
// A map saved before can_hard_delete and library_write existed.
const olderMap = { nav_home: true, users_read: true }

describe('effective permissions with a stored map', () => {
  it.each(['Admin', 'admin'])('%s keeps the role default for a key the map does not have', role => {
    const p = effectiveAdminPermissions(user(role, olderMap))
    expect(p.can_hard_delete).toBe(true)
    expect(p.library_write).toBe(true)
    expect(buildAbilityFor('Admin', user(role, olderMap)).can('delete', 'admin-action-hard-delete')).toBe(true)
  })

  it('lets the stored map switch an Admin default off', () => {
    const p = effectiveAdminPermissions(user('Admin', { ...olderMap, can_hard_delete: false }))
    expect(p.can_hard_delete).toBe(false)
    expect(p.can_assign_admin_roles).toBe(false)
  })

  it.each(['SuperAdmin', 'Manager', 'Operator', 'Support', 'Auditor', 'Moderator', undefined])(
    '%s gets only what the map says',
    role => {
      const p = effectiveAdminPermissions(user(role, olderMap))
      expect(Object.keys(p).filter(k => p[k])).toEqual(['nav_home', 'users_read'])
    }
  )
})

describe('effective permissions without a stored map', () => {
  it('reads the role name without regard to case', () => {
    expect(effectiveAdminPermissions(user('auditor'))).toEqual(ROLE_MATRIX.Auditor)
    expect(effectiveAdminPermissions(user('MANAGER', {}))).toEqual(ROLE_MATRIX.Manager)
    expect(buildAbilityFor('Admin', user('support')).can('update', 'admin-action-account-review')).toBe(false)
  })

  it.each(['SuperAdmin', 'superadmin', ' SuperAdmin ', undefined, '', '   '])('%j is unrestricted', role => {
    expect(effectiveAdminPermissions(user(role))).toBeNull()
  })
})

describe('a role name that is not built in', () => {
  const granted = p => Object.keys(p).filter(k => p[k])

  it.each(['Moderator', 'FinanceOps', 'super_admin'])('%s with nothing stored gets nothing', name => {
    expect(granted(effectiveAdminPermissions(user(name)))).toEqual([])
    const ability = buildAbilityFor('Admin', user(name, {}))
    expect(ability.can('manage', 'all')).toBe(false)
    expect(ability.can('read', 'admin-nav-home')).toBe(false)
    expect(ability.can('delete', 'admin-action-hard-delete')).toBe(false)
  })

  it('gets what its stored custom role grants', () => {
    const custom = { ...user('FinanceOps'), customRolePermissions: { nav_finance: true } }
    expect(granted(effectiveAdminPermissions(custom))).toEqual(['nav_finance'])
    expect(buildAbilityFor('Admin', custom).can('read', 'admin-nav-finance')).toBe(true)
    expect(buildAbilityFor('Admin', custom).can('read', 'admin-nav-home')).toBe(false)
  })

  it("is overridden by the account's own stored map", () => {
    const custom = { ...user('FinanceOps', { nav_logs: true }), customRolePermissions: { nav_finance: true } }
    expect(granted(effectiveAdminPermissions(custom))).toEqual(['nav_logs'])
  })
})
