import { AdminLoadingState } from 'src/components/admin/AdminLoadingState'
import AdminEmptyState from 'src/components/admin/AdminEmptyState'
import { useOutreachQuery } from 'src/features/outreach/api'
import { OutreachShell, useOutreachUser } from 'src/features/outreach/shell'
import SaveBar from './components/SaveBar'
import ServerSecrets from './components/ServerSecrets'
import SettingsGroup from './components/SettingsGroup'
import { GROUPS } from './fields'
import { useSettingsForm } from './hooks'

// The role is only known inside OutreachShell, so this is rendered there.
function Settings() {
  const { can } = useOutreachUser()
  const q = useOutreachQuery('/settings')
  const values = q.data?.values || {}
  const form = useSettingsForm(values)

  if (!q.data) {
    if (q.error) return <AdminEmptyState title='Could not load settings' description={q.error.message} actionLabel='Try again' onAction={() => q.refetch()} />
    return <AdminLoadingState message='Loading settings…' />
  }
  const editable = can('admin')

  return (
    <div className='grid grid-cols-1 gap-4'>
      {!editable ? <p className='text-sm text-muted'>Only an outreach admin can change settings. You can read them here.</p> : null}
      {GROUPS.map(g => (
        <SettingsGroup key={g.title} group={g} values={values} changed={q.data.changed || []} form={form} editable={editable} />
      ))}
      <ServerSecrets server={q.data.server || {}} />
      {editable ? <SaveBar form={form} /> : null}
      {form.ConfirmDialog}
    </div>
  )
}

export default function SettingsScreen() {
  return (
    <OutreachShell title='Outreach settings' subtitle='How outreach sends, what is approved, and how the AI and agents behave.' icon='mdi:cog-outline'>
      <Settings />
    </OutreachShell>
  )
}
