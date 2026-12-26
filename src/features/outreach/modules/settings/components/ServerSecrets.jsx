import { Card } from 'src/components/ui/card'
import { Chip } from 'src/features/outreach/components'
import { SERVER_SECRETS } from '../fields'

/** Secret keys live on the server; this only says whether each one is there. */
export default function ServerSecrets({ server }) {
  return (
    <Card className='p-4'>
      <h3 className='text-sm font-semibold'>Secret keys</h3>
      <p className='mb-2 text-xs text-muted'>Passwords and keys are set on the server and cannot be seen or changed here.</p>
      {SERVER_SECRETS.map(([key, label]) => (
        <div key={key} className='flex items-center justify-between border-t border-border py-2 text-sm'>
          <span>{label}</span>
          <Chip tone={server[key] ? 'success' : 'warning'}>{server[key] ? 'set on the server' : 'not set'}</Chip>
        </div>
      ))}
    </Card>
  )
}
