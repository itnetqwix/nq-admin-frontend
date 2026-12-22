import AdminPageShell from 'src/layouts/components/AdminPageShell'
import OutreachGate from './OutreachGate'

/** Page frame for every outreach screen: title bar, then the sign-in gate, then the screen. */
export default function OutreachShell({ title, subtitle, actions, icon = 'mdi:bullhorn-variant-outline', children, bare = false }) {
  return (
    <AdminPageShell title={title} subtitle={subtitle} icon={icon} actions={actions} bare={bare}>
      <OutreachGate>{children}</OutreachGate>
    </AdminPageShell>
  )
}
