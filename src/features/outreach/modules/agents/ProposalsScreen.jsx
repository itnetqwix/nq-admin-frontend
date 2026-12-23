import { useState } from 'react'
import AdminEmptyState from 'src/components/admin/AdminEmptyState'
import AdminTabs from 'src/components/admin/AdminTabs'
import { AdminLoadingState } from 'src/components/admin/AdminLoadingState'
import { Empty } from 'src/features/outreach/components'
import { notify, notifyError } from 'src/features/outreach/lib'
import { OutreachShell, useOutreachUser } from 'src/features/outreach/shell'
import ProposalCard from './components/ProposalCard'
import { PROPOSAL_TABS } from './helpers'
import { decideArgs, useDecideProposal, useProposals } from './hooks'

function Proposals() {
  const [tab, setTab] = useState('pending')
  const { can } = useOutreachUser()
  const q = useProposals(tab)
  const decide = useDecideProposal()
  const run = (p, verb, body) =>
    decide.mutate(decideArgs(p._id, verb, body), {
      onSuccess: () => notify(verb === 'accept' ? 'Accepted.' : 'Rejected.'),
      onError: e => notifyError(e.status === 409 ? new Error('Someone already decided this one.') : e)
    })
  const rows = Array.isArray(q.data) ? q.data : []
  return (
    <>
      <AdminTabs value={tab} onChange={setTab} tabs={PROPOSAL_TABS.map(([value, label]) => ({ value, label }))} />
      {q.isLoading ? <AdminLoadingState message='Loading proposals…' /> : q.error ? (
        <AdminEmptyState title='Could not load proposals' description={q.error.message} actionLabel='Try again' onAction={() => q.refetch()} />
      ) : rows.length ? (
        <div className='grid gap-3 lg:grid-cols-2'>
          {rows.map(p => (
            <ProposalCard key={p._id} p={p} canDecide={can('marketer')} busy={decide.isPending} onAccept={(x, b) => run(x, 'accept', b)} onReject={(x, b) => run(x, 'reject', b)} />
          ))}
        </div>
      ) : (
        <Empty title={tab === 'pending' ? 'Nothing waiting for a decision.' : `No ${tab} proposals.`} description='Agents add proposals here when they find outlets or contact addresses.' />
      )}
    </>
  )
}

export default function ProposalsScreen() {
  return (
    <OutreachShell title='Proposals' subtitle='Outlets and contacts agents found. Nothing is used until a person accepts it.'>
      <Proposals />
    </OutreachShell>
  )
}
