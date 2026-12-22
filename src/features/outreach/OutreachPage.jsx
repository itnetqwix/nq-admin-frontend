import { ExternalLink } from 'lucide-react'
import AdminPageShell from 'src/layouts/components/AdminPageShell'
import AdminEmptyState from 'src/components/admin/AdminEmptyState'
import { Button } from 'src/components/ui/button'
import { OUTREACH_APP_URL } from 'src/configs/adminEnv'

/**
 * PR and outreach workspace (the separate `nq-outreach` service), shown inside the admin.
 * People sign in to it with their own outreach account; the admin only decides who sees this menu item.
 */
export default function OutreachPage() {
  const url = OUTREACH_APP_URL
  const actions = url ? (
    <Button size='sm' variant='outline' asChild>
      <a href={url} target='_blank' rel='noopener noreferrer'>
        Open in a new tab
        <ExternalLink size={14} />
      </a>
    </Button>
  ) : null

  return (
    <AdminPageShell
      title='PR & Outreach'
      subtitle='Magazines, newsletters, Instagram pages and creators: prospects, drafts for approval, replies and paid placements. Sign in with your outreach account.'
      icon='mdi:bullhorn-variant-outline'
      actions={actions}
    >
      {url ? (
        <iframe
          title='NetQwix PR and outreach'
          src={url}
          className='w-full rounded-lg border border-border bg-white'
          style={{ height: 'calc(100vh - 190px)', minHeight: 560 }}
          referrerPolicy='no-referrer'
        />
      ) : (
        <AdminEmptyState
          title='Outreach is not connected to this admin yet'
          description='Set NEXT_PUBLIC_OUTREACH_URL to the address of the nq-outreach server, then redeploy this app.'
        />
      )}
    </AdminPageShell>
  )
}
