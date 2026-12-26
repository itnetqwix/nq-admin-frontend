import { Card } from 'src/components/ui/card'
import { Chip, SettingsLink } from 'src/features/outreach/components'

const Row = ({ name, ok }) => (
  <div className='flex items-center justify-between border-t border-border py-2 text-sm'>
    <b>{name}</b>
    <Chip tone={ok ? 'success' : 'danger'}>{ok ? 'connected' : 'not connected'}</Chip>
  </div>
)

/** Which of our own accounts are connected, and what is still missing to connect the rest. */
export default function AccountStatus({ status }) {
  return (
    <Card className='p-4'>
      <Row name='Instagram (NetQwix professional account)' ok={status.instagram.connected} />
      <Row name='Facebook Page' ok={status.facebook.connected} />
      {status.needs.length ? (
        <p className='mt-2 text-xs text-muted'>To connect, these are still missing: {status.needs.join(', ')}. The version and IDs are entered on the <SettingsLink />; the access token is set on the server. Meta only shares numbers for accounts we own, so this page cannot show other people&apos;s posts.</p>
      ) : null}
    </Card>
  )
}
