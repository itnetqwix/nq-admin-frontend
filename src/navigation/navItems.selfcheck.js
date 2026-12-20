/**
 * Sidebar + workspace tab config must reach every real admin app page (not login/404/detail).
 * Run: node src/navigation/navItems.selfcheck.js
 */
const fs = require('fs')
const path = require('path')

function assert(cond, msg) {
  if (!cond) throw new Error(msg)
}

const root = __dirname
const nav = fs.readFileSync(path.join(root, 'navItems.js'), 'utf8')
const workspaces = fs.readFileSync(path.join(root, 'workspaces.js'), 'utf8')
const combinedNav = `${nav}\n${workspaces}`
const vertical = fs.readFileSync(path.join(root, 'vertical/index.js'), 'utf8')
const horizontal = fs.readFileSync(path.join(root, 'horizontal/index.js'), 'utf8')
const acl = fs.readFileSync(path.join(root, '../configs/acl.js'), 'utf8')
const subjects = fs.readFileSync(path.join(root, '../configs/aclRouteSubjects.js'), 'utf8')

assert(/from 'src\/navigation\/navItems'/.test(vertical), 'vertical nav must re-export navItems')
assert(/from 'src\/navigation\/navItems'/.test(horizontal), 'horizontal nav must re-export navItems')

const required = [
  '/home',
  '/apps/users',
  '/apps/manage-trainer',
  '/apps/trainer-verifications',
  '/apps/manage-trainee',
  '/apps/trainee-account-reviews',
  '/apps/account-deletions',
  '/apps/booking',
  '/apps/finance',
  '/apps/money',
  '/apps/growth',
  '/apps/support',
  '/apps/delivery',
  '/apps/finance/disputes',
  '/apps/finance/connect',
  '/apps/pricing',
  '/apps/subscribers',
  '/apps/promo-codes',
  '/apps/referrals',
  '/apps/affiliates',
  '/apps/points',
  '/apps/cms',
  '/apps/banners',
  '/apps/tips',
  '/apps/cms/uploads',
  '/apps/cms-blog',
  '/apps/cms-faq',
  '/apps/cms-legal',
  '/apps/careers',
  '/apps/broadcasts',
  '/apps/netqwix-library',
  '/apps/clip-taxonomy',
  '/apps/library-submissions',
  '/apps/ops',
  '/apps/platform-activity',
  '/apps/concern-by-user',
  '/apps/write-by-user',
  '/apps/product-feedback',
  '/apps/audit-logs',
  '/apps/live-lessons',
  '/apps/live-lessons/history',
  '/apps/alerts',
  '/apps/system-health',
  '/apps/admin-roles',
  '/apps/kpis',
  '/apps/feature-flags',
  '/apps/package-credits'
]

for (const p of required) {
  assert(combinedNav.includes(`'${p}'`), `sidebar/workspaces missing ${p}`)
}

assert(combinedNav.includes('Admin roles'), 'Invite sub-admins lives on Admin roles — must be in navigation')
assert(acl.includes('admin-nav-admin-settings'), 'acl.js must grant Admin roles')
assert(acl.includes('admin-nav-users-directory'), 'acl.js must grant Users directory')
assert(subjects.includes("'/apps/careers'"), 'aclRouteSubjects must map Careers')
assert(acl.includes('admin-nav-careers'), 'acl.js must grant Careers')
assert(subjects.includes("'/apps/admin-roles'"), 'aclRouteSubjects must map Admin roles')
assert(subjects.includes("'/apps/live-lessons'"), 'aclRouteSubjects must map live lessons')
assert(subjects.includes("'/apps/alerts'"), 'aclRouteSubjects must map alerts')
assert(subjects.includes("'/apps/system-health'"), 'aclRouteSubjects must map system health')
assert(acl.includes('admin-nav-alerts'), 'acl.js must grant the alerts inbox')

console.log('navItems.selfcheck ok')
