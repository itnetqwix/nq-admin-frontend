import { useContext, useState } from 'react'
import AdminPageShell from 'src/layouts/components/AdminPageShell'
import { AbilityContext } from 'src/layouts/components/acl/Can'
import { getAdminApiEnvBannerCopy } from 'src/configs/adminEnv'
import { Alert, Tab, Tabs } from 'src/components/ui/muiBridge'
import OverviewTab from './OverviewTab'
import PartnersTab from './PartnersTab'
import LinksTab from './LinksTab'
import RulesTab from './RulesTab'
import ConversionsTab from './ConversionsTab'
import EarningsTab from './EarningsTab'
import ApplicationFormTab from './ApplicationFormTab'

export default function AffiliatesPage() {
  const ability = useContext(AbilityContext)
  const can = (action, subject) => !ability || ability.can('manage', 'all') || ability.can(action, subject)
  const perms = {
    write: can('update', 'admin-nav-affiliates'),
    approve: can('update', 'admin-action-affiliate-approve'),
    export: can('export', 'admin-action-affiliate-export')
  }
  const [tab, setTab] = useState('overview')
  const env = getAdminApiEnvBannerCopy()

  return (
    <AdminPageShell
      bare
      eyebrow='Revenue · affiliates'
      icon='mdi:handshake-outline'
      title='Affiliate programme'
      subtitle='Partners, tracked links, versioned reward rules and conversions. Members who apply are paid into their NetQwix wallet automatically once approved; external partners are paid by hand and marked paid here.'
    >
      <Alert severity={env.kind === 'production' ? 'warning' : 'info'} sx={{ mb: 2 }}>
        {env.tag}: {env.host}. All times on this page are UTC and all money is USD.
      </Alert>
      <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ mb: 3 }}>
        <Tab label='Overview' value='overview' />
        <Tab label='Partners' value='partners' />
        <Tab label='Links' value='links' />
        <Tab label='Rules' value='rules' />
        <Tab label='Conversions' value='conversions' />
        <Tab label='Repeat earnings' value='earnings' />
        <Tab label='Application form' value='form' />
      </Tabs>
      {tab === 'overview' && <OverviewTab />}
      {tab === 'partners' && <PartnersTab perms={perms} />}
      {tab === 'links' && <LinksTab perms={perms} />}
      {tab === 'rules' && <RulesTab perms={perms} />}
      {tab === 'conversions' && <ConversionsTab perms={perms} />}
      {tab === 'earnings' && <EarningsTab perms={perms} />}
      {tab === 'form' && <ApplicationFormTab perms={perms} />}
    </AdminPageShell>
  )
}
