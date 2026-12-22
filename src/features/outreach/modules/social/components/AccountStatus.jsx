import { Card } from 'src/components/ui/card'
import { Chip } from 'src/features/outreach/components'

const Row = ({ name, ok }) => (
  <div className='flex items-center justify-between border-t border-border py-2 text-sm'>
    <b>{name}</b>
    <Chip tone={ok ? 'success' : 'danger'}>{ok ? 'connected' : 'not connected'}</Chip>
  </div>
)

/** Which of our own accounts are connected, and what the server still needs to connect the rest. */
export default function AccountStatus({ status }) {
  return (
    <Card className='p-4'>
      <Row name='Instagram (NetQwix professional account)' ok={status.instagram.connected} />
      <Row name='Facebook Page' ok={status.facebook.connected} />
      {status.needs.length ? (
        <p className='mt-2 text-xs text-muted'>To connect, the person who runs the server sets: {status.needs.join(', ')}. Meta only shares numbers for accounts we own, so this page cannot show other people&apos;s posts.</p>
      ) : null}
    </Card>
  )
}
