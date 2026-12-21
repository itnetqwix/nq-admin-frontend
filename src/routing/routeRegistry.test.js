import fs from 'fs'
import path from 'path'
import { describe, expect, it } from 'vitest'
import navigation from 'src/navigation/navItems'
import { ALL_WORKSPACES } from 'src/navigation/workspaces'
import { ACL_ROUTE_SUBJECTS, subjectForPath } from 'src/configs/aclRouteSubjects'
import { buildAbilityFor } from 'src/configs/acl'
import { accessFor } from 'src/@core/components/auth/AclGuard'

const pagesDir = path.resolve(__dirname, '../pages')
const pageExists = route => {
  const base = path.join(pagesDir, route)
  return ['.js', '.jsx', '/index.js', '/index.jsx'].some(ext => fs.existsSync(base + ext))
}

const navPaths = navigation(null).flatMap(g => g.children.flatMap(i => [i.path, ...(i.matchPaths || [])]))
const workspacePaths = ALL_WORKSPACES.flatMap(w => w.tabs.map(t => t.path))

describe('route registry consistency', () => {
  it('every sidebar and workspace path has a page file', () => {
    const missing = [...new Set([...navPaths, ...workspacePaths])].filter(p => !pageExists(p))
    expect(missing).toEqual([])
  })

  it('every sidebar and workspace path resolves to an ACL subject', () => {
    const missing = [...new Set([...navPaths, ...workspacePaths])].filter(p => !subjectForPath(p))
    expect(missing).toEqual([])
  })

  it('every ACL-mapped route has a page file', () => {
    const missing = Object.keys(ACL_ROUTE_SUBJECTS).filter(p => !pageExists(p))
    expect(missing).toEqual([])
  })

  it('auth pages live at the consolidated paths', () => {
    ;['/login', '/login/mfa', '/forgot-password', '/reset-password', '/mfa-enroll'].forEach(p => expect(pageExists(p), p).toBe(true))
    ;['/pages/mfa-enroll', '/pages/reset-password'].forEach(p => expect(pageExists(p), p).toBe(false))
  })
})

describe('accessFor', () => {
  const restricted = buildAbilityFor('Admin', { account_type: 'Admin', extraInfo: { admin_role: 'Support' } })
  const superAdmin = buildAbilityFor('Admin', { account_type: 'Admin', extraInfo: {} })

  it('lets SuperAdmin through everywhere that exists', () => {
    expect(accessFor(superAdmin, null, '/apps/finance')).toBe('allow')
  })
  it('reports unknown routes separately from forbidden ones', () => {
    expect(accessFor(restricted, null, '/apps/not-a-page')).toBe('unknown')
    expect(accessFor(restricted, null, '/apps/admin-roles')).toBe('forbidden')
  })
  it('always lets an admin open their own settings', () => {
    expect(accessFor(restricted, null, '/apps/settings')).toBe('allow')
  })
})
