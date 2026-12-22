/**
 * Single sidebar source. Vertical + horizontal both re-export this.
 *
 * Organized into 6 domain hubs (~21 crisp links instead of 45 scattered routes).
 * Multi-screen workflows use `workspaceLink(...)` backed by src/navigation/workspaces.js,
 * which renders a top WorkspaceTabs and keeps every legacy deep link working.
 * Subjects must match src/configs/acl.js (admin-nav-*).
 */
import { WORKSPACES, resolveWorkspaceLanding } from 'src/navigation/workspaces'

const link = (title, path, icon, subject) => ({
  title,
  path,
  icon,
  action: 'read',
  subject
})

const workspaceLink = (workspace, ability) => {
  const entry = resolveWorkspaceLanding(workspace, ability)
  return {
    title: workspace.title,
    path: entry.path,
    icon: workspace.icon,
    action: 'read',
    subject: entry.subject,
    matchPaths: workspace.tabs.map(t => t.path)
  }
}

const navigation = (ability = null) => [
  {
    title: 'Command',
    icon: 'mdi:view-dashboard-outline',
    children: [
      link('Command Center', '/home', 'mdi:view-dashboard-outline', 'admin-nav-home'),
      link('Live Ops', '/apps/live-lessons', 'mdi:broadcast', 'admin-nav-call-diagnostics'),
      link('Alerts', '/apps/alerts', 'mdi:bell-alert-outline', 'admin-nav-alerts'),
      link('System health', '/apps/system-health', 'mdi:heart-pulse', 'admin-nav-platform-health'),
      link('External tools', '/apps/integrations', 'mdi:application-cog-outline', 'admin-nav-integrations')
    ]
  },
  {
    title: 'People & Lessons',
    icon: 'mdi:account-group-outline',
    children: [
      workspaceLink(WORKSPACES.users, ability),
      workspaceLink(WORKSPACES.reviews, ability),
      workspaceLink(WORKSPACES.bookings, ability)
    ]
  },
  {
    title: 'Finance & Pricing',
    icon: 'mdi:cash-multiple',
    children: [
      link('Overview', '/apps/money', 'mdi:cash-multiple', 'admin-nav-finance'),
      link('Finance ledger', '/apps/finance', 'mdi:bank-outline', 'admin-nav-finance'),
      link('Disputes', '/apps/finance/disputes', 'mdi:gavel', 'admin-nav-finance'),
      link('Stripe Connect', '/apps/finance/connect', 'mdi:credit-card-outline', 'admin-nav-finance-connect'),
      workspaceLink(WORKSPACES.pricing, ability)
    ]
  },
  {
    title: 'Growth & Comms',
    icon: 'mdi:chart-line',
    children: [
      workspaceLink(WORKSPACES.growth, ability),
      workspaceLink(WORKSPACES.loyalty, ability),
      link('Broadcasts', '/apps/broadcasts', 'mdi:bullhorn-outline', 'admin-nav-broadcasts'),
      workspaceLink(WORKSPACES.outreach, ability)
    ]
  },
  {
    title: 'Support & Content',
    icon: 'mdi:lifebuoy',
    children: [
      workspaceLink(WORKSPACES.support, ability),
      workspaceLink(WORKSPACES.cms, ability),
      workspaceLink(WORKSPACES.library, ability)
    ]
  },
  {
    title: 'System',
    icon: 'mdi:shield-account-outline',
    children: [
      link('Ops center', '/apps/ops', 'mdi:cog-transfer-outline', 'admin-nav-ops-logs'),
      workspaceLink(WORKSPACES.logs, ability),
      workspaceLink(WORKSPACES.settings, ability)
    ]
  }
]

export default navigation
