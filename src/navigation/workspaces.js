/**
 * Multi-screen domain workspaces.
 *
 * Each workspace groups closely related routes under one sidebar entry and renders
 * a top WorkspaceTabs so admins can switch tabs in 1 click without losing deep-linked URLs.
 * Every tab subject must match src/configs/acl.js and src/configs/aclRouteSubjects.js.
 */

const tab = (label, path, subject, icon) => ({ label, path, subject, icon })

export const WORKSPACES = {
  users: {
    id: 'users',
    title: 'Users',
    icon: 'mdi:account-group-outline',
    tabs: [
      tab('All users', '/apps/users', 'admin-nav-users-directory', 'mdi:account-search-outline'),
      tab('Trainers', '/apps/manage-trainer', 'admin-nav-trainers', 'mdi:human-male-board'),
      tab('Trainees', '/apps/manage-trainee', 'admin-nav-trainees', 'mdi:account-school-outline')
    ]
  },
  reviews: {
    id: 'reviews',
    title: 'Review queues',
    icon: 'mdi:account-check-outline',
    tabs: [
      tab(
        'Trainer verifications',
        '/apps/trainer-verifications',
        'admin-nav-trainer-verifications',
        'mdi:account-check-outline'
      ),
      tab(
        'Trainee reviews',
        '/apps/trainee-account-reviews',
        'admin-nav-trainee-reviews',
        'mdi:account-convert-outline'
      ),
      tab(
        'Account deletions',
        '/apps/account-deletions',
        'admin-nav-account-deletions',
        'mdi:account-off-outline'
      )
    ]
  },
  bookings: {
    id: 'bookings',
    title: 'Bookings & lessons',
    icon: 'mdi:video-account',
    tabs: [
      tab('Bookings', '/apps/booking', 'admin-nav-bookings', 'mdi:briefcase-arrow-left-right-outline'),
      tab('Lesson history', '/apps/live-lessons/history', 'admin-nav-call-diagnostics', 'mdi:history')
    ]
  },
  pricing: {
    id: 'pricing',
    title: 'Pricing & plans',
    icon: 'mdi:currency-usd',
    tabs: [
      tab('Pricing & policy', '/apps/pricing', 'admin-nav-pricing', 'mdi:currency-usd'),
      tab('Plans & subscribers', '/apps/subscribers', 'admin-nav-pricing', 'mdi:account-credit-card-outline'),
      tab('Lesson packages', '/apps/package-credits', 'admin-nav-package-credits', 'mdi:package-variant-closed')
    ]
  },
  growth: {
    id: 'growth',
    title: 'Growth & KPIs',
    icon: 'mdi:chart-line',
    tabs: [
      tab('Growth', '/apps/growth', 'admin-nav-growth', 'mdi:chart-line'),
      tab('KPIs', '/apps/kpis', 'admin-nav-kpis', 'mdi:chart-timeline-variant')
    ]
  },
  outreach: {
    id: 'outreach',
    title: 'Outreach',
    icon: 'mdi:bullhorn-variant-outline',
    tabs: [
      tab('Today', '/apps/outreach', 'admin-nav-outreach', 'mdi:calendar-check-outline'),
      tab('Prospects', '/apps/outreach/prospects', 'admin-nav-outreach', 'mdi:account-search-outline'),
      tab('Campaigns', '/apps/outreach/campaigns', 'admin-nav-outreach', 'mdi:email-multiple-outline'),
      tab('Inbox', '/apps/outreach/inbox', 'admin-nav-outreach', 'mdi:inbox-multiple-outline'),
      tab('Review', '/apps/outreach/review', 'admin-nav-outreach', 'mdi:file-document-check-outline'),
      tab('Agents', '/apps/outreach/agents', 'admin-nav-outreach', 'mdi:robot-outline'),
      tab('Proposals', '/apps/outreach/proposals', 'admin-nav-outreach', 'mdi:lightbulb-on-outline'),
      tab('Send queue', '/apps/outreach/queue', 'admin-nav-outreach', 'mdi:send-clock-outline'),
      tab('Paid', '/apps/outreach/paid', 'admin-nav-outreach', 'mdi:cash-check'),
      tab('Our social', '/apps/outreach/social', 'admin-nav-outreach', 'mdi:instagram'),
      tab('Results', '/apps/outreach/results', 'admin-nav-outreach', 'mdi:chart-bar'),
      tab('Playbook', '/apps/outreach/playbook', 'admin-nav-outreach', 'mdi:book-open-page-variant-outline'),
      tab('Rules', '/apps/outreach/rules', 'admin-nav-outreach', 'mdi:shield-check-outline'),
      tab('Settings', '/apps/outreach/settings', 'admin-nav-outreach', 'mdi:cog-outline'),
      tab('Team', '/apps/outreach/team', 'admin-nav-outreach', 'mdi:account-multiple-outline')
    ]
  },
  loyalty: {
    id: 'loyalty',
    title: 'Promos & loyalty',
    icon: 'mdi:gift-outline',
    tabs: [
      tab('Promo codes', '/apps/promo-codes', 'admin-nav-promo-codes', 'mdi:tag-multiple-outline'),
      tab('Referrals', '/apps/referrals', 'admin-nav-referrals', 'mdi:gift-outline'),
      tab('Affiliates', '/apps/affiliates', 'admin-nav-affiliates', 'mdi:handshake-outline'),
      tab('Points', '/apps/points', 'admin-nav-points', 'mdi:star-circle-outline')
    ]
  },
  support: {
    id: 'support',
    title: 'Support & feedback',
    icon: 'mdi:lifebuoy',
    tabs: [
      tab('Inbox', '/apps/support', 'admin-nav-support-tickets', 'mdi:inbox-multiple-outline'),
      tab('Support tickets', '/apps/concern-by-user', 'admin-nav-support-tickets', 'mdi:lifebuoy'),
      tab('User feedback', '/apps/write-by-user', 'admin-nav-user-feedback', 'mdi:account-question'),
      tab('Product feedback', '/apps/product-feedback', 'admin-nav-product-feedback', 'mdi:message-draw')
    ]
  },
  cms: {
    id: 'cms',
    title: 'CMS',
    icon: 'mdi:view-dashboard-edit-outline',
    tabs: [
      tab('Overview', '/apps/cms', 'admin-nav-cms-overview', 'mdi:view-dashboard-edit-outline'),
      tab('Banners', '/apps/banners', 'admin-nav-banners', 'mdi:image-multiple-outline'),
      tab('Tips', '/apps/tips', 'admin-nav-tips', 'mdi:lightbulb-outline'),
      tab('Blog & pages', '/apps/cms-blog', 'admin-nav-cms-blog', 'mdi:post-outline'),
      tab('FAQ', '/apps/cms-faq', 'admin-nav-cms-faq', 'mdi:help-circle-outline'),
      tab('Legal', '/apps/cms-legal', 'admin-nav-cms-legal', 'mdi:file-document-outline'),
      tab('Careers', '/apps/careers', 'admin-nav-careers', 'mdi:briefcase-outline'),
      tab('Education', '/apps/education', 'admin-nav-education', 'mdi:school-outline'),
      tab('Uploads', '/apps/cms/uploads', 'admin-nav-cms', 'mdi:cloud-upload-outline')
    ]
  },
  library: {
    id: 'library',
    title: 'Library',
    icon: 'mdi:video-box',
    tabs: [
      tab('Published clips', '/apps/netqwix-library', 'admin-nav-netqwix-library', 'mdi:play-box-multiple-outline'),
      tab('Library requests', '/apps/library-submissions', 'admin-nav-library-submissions', 'mdi:inbox-arrow-down-outline'),
      tab('Clip categories', '/apps/clip-taxonomy', 'admin-nav-clip-taxonomy', 'mdi:tag-outline')
    ]
  },
  logs: {
    id: 'logs',
    title: 'Logs & audit',
    icon: 'mdi:clipboard-text-clock-outline',
    tabs: [
      tab('Audit log', '/apps/audit-logs', 'admin-nav-audit-logs', 'mdi:clipboard-text-clock-outline'),
      tab('Platform activity', '/apps/platform-activity', 'admin-nav-platform-activity', 'mdi:chart-timeline-variant'),
      tab('Delivery log', '/apps/delivery', 'admin-nav-logs', 'mdi:email-fast-outline')
    ]
  },
  settings: {
    id: 'settings',
    title: 'Settings',
    icon: 'mdi:shield-account-outline',
    tabs: [
      tab('Account & preferences', '/apps/settings', 'admin-self-service', 'mdi:tune-variant'),
      tab('Admin roles', '/apps/admin-roles', 'admin-nav-admin-settings', 'mdi:shield-account-outline'),
      tab('Feature flags', '/apps/feature-flags', 'admin-nav-feature-flags', 'mdi:flag-variant-outline')
    ]
  }
}

export const ALL_WORKSPACES = Object.values(WORKSPACES)

/** Find the workspace containing `pathname` (exact match). */
export function findWorkspaceForPath(pathname) {
  if (!pathname) return null
  const clean = pathname.length > 1 && pathname.endsWith('/') ? pathname.slice(0, -1) : pathname
  for (const ws of ALL_WORKSPACES) {
    if (ws.tabs.some(t => t.path === clean)) return ws
  }
  return null
}

/**
 * Resolve the landing tab for a workspace given an optional CASL `ability`.
 * Restricted admins who only have permission for a secondary tab (e.g. Points without Promos)
 * still see the workspace in the sidebar and land straight on their permitted tab.
 */
export function resolveWorkspaceLanding(workspace, ability) {
  if (!ability || typeof ability.can !== 'function') return workspace.tabs[0]
  return workspace.tabs.find(t => ability.can('read', t.subject)) || workspace.tabs[0]
}
