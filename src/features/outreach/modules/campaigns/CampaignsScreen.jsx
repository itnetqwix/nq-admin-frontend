import { useRouter } from 'next/router'
import { AdminLoadingState } from 'src/components/admin/AdminLoadingState'
import { Button } from 'src/components/ui/button'
import { useOutreachQuery } from 'src/features/outreach/api'
import { Empty } from 'src/features/outreach/components'
import { OutreachShell } from 'src/features/outreach/shell'
import CampaignCard from './components/CampaignCard'

export default function CampaignsScreen() {
  const router = useRouter()
  const goProspects = () => router.push('/apps/outreach/prospects')
  return (
    <OutreachShell
      title='Campaigns'
      subtitle='Groups of prospects that follow the same sequence. Select prospects, then Add to campaign.'
      actions={<Button onClick={goProspects}>Pick prospects</Button>}
    >
      <Body onGo={goProspects} />
    </OutreachShell>
  )
}

function Body({ onGo }) {
  const q = useOutreachQuery('/campaigns')
  if (q.isLoading) return <AdminLoadingState message='Loading campaigns…' />
  if (q.error) return <Empty title='Could not load campaigns' description={q.error.message} actionLabel='Try again' onAction={() => q.refetch()} />
  const cs = Array.isArray(q.data) ? q.data : []
  if (!cs.length) return <Empty title='No campaigns yet.' description='Go to Prospects, tick the outlets you want, then choose Add to campaign.' actionLabel='Go to Prospects' onAction={onGo} />
  return (
    <div className='space-y-3'>
      {cs.map(c => <CampaignCard key={c._id} c={c} />)}
    </div>
  )
}
