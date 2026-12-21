import { describe, expect, it } from 'vitest'
import { findActiveEntry } from './navActive'

const finance = { title: 'Overview', path: '/apps/money' }
const ledger = { title: 'Ledger', path: '/apps/finance' }
const connect = { title: 'Connect', path: '/apps/finance/connect' }
const users = { title: 'Users', path: '/apps/users', matchPaths: ['/apps/users', '/apps/manage-trainer'] }
const groups = [
  { title: 'Finance', children: [finance, ledger, connect] },
  { title: 'People', children: [users] }
]

describe('findActiveEntry', () => {
  it('matches exact and trailing-slash paths', () => {
    expect(findActiveEntry(groups, '/apps/money/').item).toBe(finance)
  })
  it('matches dynamic and nested routes to their owner', () => {
    expect(findActiveEntry(groups, '/apps/users/[id]').item).toBe(users)
    expect(findActiveEntry(groups, '/apps/finance/disputes').item).toBe(ledger)
  })
  it('prefers the longest match', () => {
    expect(findActiveEntry(groups, '/apps/finance/connect').item).toBe(connect)
  })
  it('uses matchPaths for workspace tabs', () => {
    expect(findActiveEntry(groups, '/apps/manage-trainer').item).toBe(users)
  })
  it('does not match on a shared string prefix', () => {
    expect(findActiveEntry(groups, '/apps/usersettings')).toBeNull()
  })
  it('returns null when nothing owns the route', () => {
    expect(findActiveEntry(groups, '/nope')).toBeNull()
  })
})
