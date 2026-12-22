import Link from 'next/link'
import { useRouter } from 'next/router'
import { useMemo } from 'react'
import { AdminLoadingState } from 'src/components/admin/AdminLoadingState'
import { useOutreachQuery } from 'src/features/outreach/api'
import { Chip, Empty, ReadyCell } from 'src/features/outreach/components'
import { MANUAL_CHANNELS } from 'src/features/outreach/lib'
import { OutreachShell, useOutreachUser } from 'src/features/outreach/shell'
import AgentPrepPanel from './components/AgentPrepPanel'
import AboutPanel from './components/AboutPanel'
import ContactsPanel from './components/ContactsPanel'
import DraftPanel from './components/DraftPanel'
import HistoryPanel from './components/HistoryPanel'
import LogTouchPanel from './components/LogTouchPanel'
import ProfilePanel from './components/ProfilePanel'
import RateCardPanel from './components/RateCardPanel'
import { Panel } from './components/FormBits'
import { usePrepAgent, useRecordActions } from './hooks'

export default function ProspectRecordScreen() {
  const { query } = useRouter()
  return (
    <OutreachShell title='Prospect' subtitle='Full record'>
      {query.id ? <Body id={String(query.id)} /> : <AdminLoadingState message='Loading…' />}
    </OutreachShell>
  )
}

function Body({ id }) {
  const q = useOutreachQuery(`/outlets/${id}`)
  if (q.isLoading) return <AdminLoadingState message='Loading prospect…' />
  if (q.error) return <Empty title='Could not load this prospect' description={q.error.message} actionLabel='Try again' onAction={() => q.refetch()} />
  return <Record id={id} data={q.data} />
}

function Record({ id, data }) {
  const { outlet: o, messages = [], replies = [] } = data
  const { can } = useOutreachUser()
  const write = can('marketer')
  const manual = MANUAL_CHANNELS.includes(o.channel)
  const act = useRecordActions(id, manual)
  const router = useRouter()
  const prep = usePrepAgent(id, runId => router.push(`/apps/outreach/agents/${encodeURIComponent(runId)}`))
  const contacts = useMemo(() => o.contacts || [], [o.contacts])
  const sub = [o.sector, o.tier ? `Tier ${o.tier}` : '', o.priority ? `Priority ${o.priority}` : ''].filter(Boolean).join(' · ')

  return (
    <div className='space-y-3'>
      <Link href='/apps/outreach/prospects' className='text-sm text-accent'>← Prospects</Link>
      <div>
        <h2 className='text-lg font-semibold'>{o.name}</h2>
        {sub ? <div className='text-sm text-muted'>{sub}</div> : null}
      </div>
      <div className='flex flex-wrap gap-1.5'>
        <Chip tone='neutral'>{o.channel || 'other'}</Chip>
        <Chip status={o.status}>{o.status}</Chip>
        <ReadyCell missing={o.missing || []} />
        {o.doNotContact ? <Chip tone='danger'>do not contact</Chip> : null}
      </div>

      <div className='grid gap-3 lg:grid-cols-2'>
        <div className='space-y-3'>
          <AboutPanel o={o} />
          <ContactsPanel contacts={contacts} manual={manual} canWrite={write} busy={act.pending} onAdd={act.addContact} />
          <ProfilePanel o={o} canWrite={write} busy={act.pending} onSave={act.saveProfile} />
          <HistoryPanel messages={messages} touchLog={o.touchLog || []} replies={replies} />
        </div>

        <div className='space-y-3'>
          {o.doNotContact ? (
            <Panel title='Do not contact'>
              <p className='text-sm'>Drafting and logging are disabled for this outlet.</p>
            </Panel>
          ) : write ? (
            <>
              <DraftPanel manual={manual} contacts={contacts} drafting={act.drafting} onDraft={act.draft} />
              <AgentPrepPanel blockedReason={prep.blockedReason} busy={prep.busy} onStart={prep.run} />
              <LogTouchPanel manual={manual} busy={act.pending} onLog={act.logTouch} />
              <RateCardPanel busy={act.pending} onSave={act.saveRate} />
            </>
          ) : (
            <Panel title='View only'>
              <p className='text-sm text-muted'>Your role can read this record but not draft or log.</p>
            </Panel>
          )}
        </div>
      </div>
    </div>
  )
}
