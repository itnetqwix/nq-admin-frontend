import { AbilityBuilder, Ability } from '@casl/ability'
import { effectiveAdminPermissions } from 'src/configs/adminRoleMatrix'

export const AppAbility = Ability

/**
 * Admin menu + action rules. Mirrors nq-backend-main `resolveAdminPermissions`:
 * - SuperAdmin / unrestricted admin (`effectiveAdminPermissions(user) === null`) gets `manage all`.
 * - Restricted admins (built-in role matrix or explicit overrides) are deny-by-default (`=== true`).
 */
const defineRulesFor = (role, user) => {
  const { can, rules } = new AbilityBuilder(AppAbility)

  if (String(role).toLowerCase() !== 'admin' && !String(user?.extraInfo?.admin_role || '').trim()) {
    return rules
  }

  const p = effectiveAdminPermissions(user)
  const restricted = p && typeof p === 'object' && Object.keys(p).length > 0

  const ok = key => !restricted || p[key] === true

  if (!restricted) {
    can('manage', 'all')
    return rules
  }

  // Every admin can open their own account, security and appearance settings.
  can('read', 'admin-self-service')

  const nav = [
    ['nav_home', 'admin-nav-home'],
    ['nav_users_directory', 'admin-nav-users-directory'],
    ['nav_trainers', 'admin-nav-trainers'],
    ['nav_trainees', 'admin-nav-trainees'],
    ['nav_trainee_reviews', 'admin-nav-trainee-reviews'],
    ['nav_account_deletions', 'admin-nav-account-deletions'],
    ['nav_bookings', 'admin-nav-bookings'],
    ['nav_user_feedback', 'admin-nav-user-feedback'],
    ['nav_support_tickets', 'admin-nav-support-tickets'],
    ['nav_audit_logs', 'admin-nav-audit-logs'],
    ['nav_call_diagnostics', 'admin-nav-call-diagnostics'],
    ['nav_promo_codes', 'admin-nav-promo-codes'],
    ['nav_broadcasts', 'admin-nav-broadcasts'],
    ['nav_cms_blog', 'admin-nav-cms-blog'],
    ['nav_cms_faq', 'admin-nav-cms-faq'],
    ['nav_cms_legal', 'admin-nav-cms-legal'],
    ['nav_careers', 'admin-nav-careers'],
    ['nav_netqwix_library', 'admin-nav-netqwix-library'],
    ['nav_clip_taxonomy', 'admin-nav-clip-taxonomy'],
    ['nav_library_submissions', 'admin-nav-library-submissions'],
    ['nav_platform_activity', 'admin-nav-platform-activity'],
    ['nav_ops_logs', 'admin-nav-ops-logs'],
    ['nav_ops_logs', 'admin-nav-alerts'],
    ['nav_logs', 'admin-nav-logs'],
    ['nav_finance', 'admin-nav-finance'],
    ['nav_finance_connect', 'admin-nav-finance-connect'],
    ['nav_pricing', 'admin-nav-pricing'],
    ['nav_referrals', 'admin-nav-referrals'],
    ['nav_points', 'admin-nav-points'],
    ['nav_platform_health', 'admin-nav-platform-health'],
    ['nav_integrations', 'admin-nav-integrations'],
    ['nav_growth', 'admin-nav-growth'],
    ['nav_affiliates', 'admin-nav-affiliates']
  ]
  nav.forEach(([key, subject]) => {
    if (ok(key)) can('read', subject)
  })

  // PR & Outreach is a Growth tool: whoever can open Growth can open it. (A dedicated key would need a backend change.)
  if (ok('nav_growth')) can('read', 'admin-nav-outreach')

  if (ok('nav_user_feedback')) can('read', 'admin-nav-product-feedback')
  if (ok('nav_finance') || ok('nav_growth')) can('read', 'admin-nav-kpis')
  if (ok('nav_admin_settings')) can('read', 'admin-nav-feature-flags')
  if (ok('nav_finance')) can('read', 'admin-nav-package-credits')
  if (ok('nav_trainer_verifications') || ok('nav_trainers')) {
    can('read', 'admin-nav-trainer-verifications')
  }
  if (ok('nav_audit_logs') || ok('nav_ops_logs')) {
    can('read', 'admin-nav-failed-jobs')
  }
  if (ok('nav_cms') || ok('nav_cms_overview')) {
    can('read', 'admin-nav-cms')
    can('read', 'admin-nav-cms-overview')
  }
  if (ok('nav_banners') || ok('nav_cms')) can('read', 'admin-nav-banners')
  if (ok('nav_tips') || ok('nav_cms')) can('read', 'admin-nav-tips')
  if (ok('nav_careers') || ok('nav_cms')) can('read', 'admin-nav-careers')
  // Education library: same keys as the other content screens (no dedicated key on the API).
  if (ok('nav_cms')) can('read', 'admin-nav-education')
  if (ok('cms_write')) can('update', 'admin-nav-education')
  if (ok('cms_delete')) can('delete', 'admin-nav-education')
  if (ok('nav_clips')) {
    can('read', 'admin-nav-netqwix-library')
    can('read', 'admin-nav-clip-taxonomy')
    can('read', 'admin-nav-library-submissions')
  }
  if (ok('nav_admin_settings') || ok('can_view_admin_roles')) {
    can('read', 'admin-nav-admin-settings')
  }
  if (ok('can_assign_admin_roles')) can('update', 'admin-nav-admin-settings')

  // Points: viewing needs nav_points; changing settings / adjusting balances needs points_write.
  if (ok('points_write')) can('update', 'admin-nav-points')
  // Affiliates: write/approve/export are separate keys, mirrored as CASL actions on dedicated subjects.
  if (ok('affiliate_write')) can('update', 'admin-nav-affiliates')
  if (ok('affiliate_approve')) can('update', 'admin-action-affiliate-approve')
  if (ok('affiliate_export')) can('export', 'admin-action-affiliate-export')
  if (ok('support_write')) can('update', 'admin-nav-support-tickets')
  if (ok('can_manage_commission')) can('update', 'admin-action-commission')
  if (ok('can_process_refund') || ok('finance_refund')) can('update', 'admin-action-refund')
  if (ok('can_hard_delete')) can('delete', 'admin-action-hard-delete')
  // Approve / reject / status changes / restore, and deleting a user, are writes: view keys are not enough.
  if (ok('users_update')) can('update', 'admin-action-account-review')
  if (ok('users_delete')) can('delete', 'admin-action-user-delete')
  if (ok('can_soft_delete_entities')) can('update', 'admin-action-soft-delete')

  return rules
}

export const buildAbilityFor = (role, user) => {
  return new AppAbility(defineRulesFor(role, user), {
    // https://casl.js.org/v5/en/guide/subject-type-detection
    // @ts-ignore
    detectSubjectType: object => object.type
  })
}

export const defaultACLObj = {
  action: 'manage',
  subject: 'all'
}

export default defineRulesFor
