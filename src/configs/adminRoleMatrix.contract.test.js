import fs from 'fs'
import path from 'path'
import { describe, expect, it } from 'vitest'
import { ALL_PERMISSION_KEYS, ROLE_MATRIX } from './adminRoleMatrix'
import { buildAbilityFor } from './acl'
import { subjectForPath } from './aclRouteSubjects'
import navigation from 'src/navigation/navItems'
import { ALL_WORKSPACES } from 'src/navigation/workspaces'

// The frontend hand-mirrors the backend's permission matrix. This test compares them directly so
// a key added on one side cannot be silently missing on the other. It is skipped when the backend
// repo is not checked out next to this one (for example in an isolated CI job).
const BACKEND = path.resolve(__dirname, '../../../nq-backend-main/src/modules/admin/adminPermission.ts')
const hasBackend = fs.existsSync(BACKEND)

function backendKeys() {
  const source = fs.readFileSync(BACKEND, 'utf8')
  const block = source.slice(
    source.indexOf('export const ALL_PERMISSION_KEYS = ['),
    source.indexOf('] as const;', source.indexOf('export const ALL_PERMISSION_KEYS'))
  )
  return [...block.matchAll(/^\s+"([a-z_]+)",$/gm)].map(m => m[1])
}

function walkFiles(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name)
    if (e.isDirectory()) walkFiles(p, out)
    else out.push(p)
  }
  return out
}

describe.skipIf(!hasBackend)('admin role matrix: frontend mirrors backend', () => {
  it('lists exactly the same permission keys', () => {
    const be = backendKeys()
    expect(be.length).toBeGreaterThan(60)
    expect([...ALL_PERMISSION_KEYS].sort()).toEqual([...be].sort())
  })

  it('gives each built-in role the same growth access', () => {
    expect(ROLE_MATRIX.Admin.growth_read).toBe(true)
    expect(ROLE_MATRIX.Operator.growth_read).toBe(true)
    expect(ROLE_MATRIX.Auditor.growth_read).toBe(true)
    expect(ROLE_MATRIX.Support.growth_read).toBe(false)
  })
})

describe.skipIf(!hasBackend)('support permissions', () => {
  it('lets Support change tickets but not Auditor', () => {
    expect(ROLE_MATRIX.Support.support_write).toBe(true)
    expect(ROLE_MATRIX.Operator.support_write).toBe(true)
    expect(ROLE_MATRIX.Auditor.support_write).toBe(false)
  })
})

describe('ACL + navigation + workspace + route structure contract', () => {
  it('every permission key referenced in acl.js exists in ALL_PERMISSION_KEYS', () => {
    const aclSource = fs.readFileSync(path.resolve(__dirname, './acl.js'), 'utf8')
    const matrixSet = new Set(ALL_PERMISSION_KEYS)
    const used = [
      ...new Set(
        [...aclSource.matchAll(/ok\('([a-z_]+)'\)|\['([a-z_]+)',\s*'admin-nav-/g)].map(m => m[1] || m[2])
      )
    ]
    const phantom = used.filter(k => !matrixSet.has(k))
    expect(phantom).toEqual([])
  })

  it('every sidebar nav link and every workspace tab maps to the same subject in ACL_ROUTE_SUBJECTS', () => {
    const groups = navigation()
    expect(groups.length).toBe(6)
    const links = groups.flatMap(g => g.children || [])
    expect(links.length).toBe(22)
    for (const item of links) {
      expect(subjectForPath(item.path)).toBe(item.subject)
    }
    for (const ws of ALL_WORKSPACES) {
      for (const tab of ws.tabs) {
        expect(subjectForPath(tab.path)).toBe(tab.subject)
      }
    }
  })

  it('enforces deny-by-default, built-in role fallback, and workspace landing resolution for restricted roles', () => {
    const supportAbility = buildAbilityFor('Admin', { extraInfo: { admin_role: 'Support' } })
    expect(supportAbility.can('read', 'admin-nav-support-tickets')).toBe(true)
    expect(supportAbility.can('read', 'admin-nav-finance')).toBe(false)
    expect(supportAbility.can('read', 'admin-nav-kpis')).toBe(false)
    expect(supportAbility.can('read', 'admin-nav-feature-flags')).toBe(false)
    expect(supportAbility.can('read', 'admin-nav-admin-settings')).toBe(false)

    // Support has nav_points but not nav_promo_codes -> Promos & loyalty lands straight on /apps/points
    const supportNav = navigation(supportAbility).flatMap(g => g.children || [])
    const loyalty = supportNav.find(i => i.title === 'Promos & loyalty')
    expect(loyalty.path).toBe('/apps/points')
    expect(loyalty.subject).toBe('admin-nav-points')

    const superAbility = buildAbilityFor('Admin', { extraInfo: { admin_role: 'SuperAdmin' } })
    expect(superAbility.can('manage', 'all')).toBe(true)
  })

  it('keeps every route file under src/pages/apps/ as a thin wrapper (<= 25 lines, no monoliths)', () => {
    const pagesAppsDir = path.resolve(__dirname, '../pages/apps')
    const offenders = []
    for (const file of walkFiles(pagesAppsDir)) {
      const lines = fs.readFileSync(file, 'utf8').split('\n').length
      if (lines > 25) offenders.push(`${path.relative(pagesAppsDir, file)} (${lines} lines)`)
    }
    expect(offenders).toEqual([])
  })
})
