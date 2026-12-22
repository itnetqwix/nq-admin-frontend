import { useRouter } from 'next/router'
import { AdminLoadingState } from 'src/components/admin/AdminLoadingState'
import AdminEmptyState from 'src/components/admin/AdminEmptyState'
import { useOutreachQuery } from 'src/features/outreach/api'
import { OutreachShell } from 'src/features/outreach/shell'
import AgentLineNotice from './components/AgentLineNotice'
import DraftActions from './components/DraftActions'
import DraftCard from './components/DraftCard'
import DraftForm from './components/DraftForm'
import SendChecklist from './components/SendChecklist'
import { useConfirmPersonalLine, useDraftEditor } from './hooks'
import { notify } from 'src/features/outreach/lib'
import { useOutreachUser } from 'src/features/outreach/shell'

function Editor({ m }) {
  const ed = useDraftEditor(m)
  const sent = m.status === 'sent'
  const { can } = useOutreachUser()
  const confirm = useConfirmPersonalLine()
  return (
    <>
      <DraftCard m={m} />
      <AgentLineNotice
        m={m}
        canConfirm={can('marketer')}
        busy={confirm.isPending}
        onConfirm={() => confirm.mutate({ method: 'POST', path: `/drafts/${m._id}/confirm-personal-line`, body: {} }, { onSuccess: () => notify('Confirmed.') })}
      />
      <div className='grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]'>
        <DraftForm m={m} subject={ed.subject} body={ed.body} locked={sent} onSubject={ed.setSubject} onBody={ed.setBody}>
          <DraftActions m={m} body={ed.body} disabled={ed.busy || sent} save={ed.save} call={ed.call} act={ed.act} />
        </DraftForm>
        <SendChecklist findings={ed.findings} blockedReasons={m.blockedReasons || []} />
      </div>
    </>
  )
}

function Loader() {
  const { id } = useRouter().query
  const q = useOutreachQuery(`/drafts/${id}`, { enabled: Boolean(id) })
  if (!id || q.isLoading) return <AdminLoadingState message='Opening the draft…' />
  if (q.error) return <AdminEmptyState title='Could not open this draft' description={q.error.message} actionLabel='Try again' onAction={() => q.refetch()} />
  // Remount when the saved version changes so the form starts from the server copy.
  return <Editor key={`${q.data._id}-${q.data.updatedAt}-${q.data.status}`} m={q.data} />
}

export default function DraftEditorScreen() {
  return (
    <OutreachShell title='Draft' subtitle='Edit, check the rules, then approve.'>
      <Loader />
    </OutreachShell>
  )
}
