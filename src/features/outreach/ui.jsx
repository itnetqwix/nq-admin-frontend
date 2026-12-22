import toast from 'react-hot-toast'
import StatusPill from 'src/components/admin/StatusPill'
import AdminEmptyState from 'src/components/admin/AdminEmptyState'
import { errorText } from './outreachApi'

export const CHANNELS = ['magazine', 'newsletter', 'podcast', 'website', 'directory', 'association', 'instagram', 'influencer', 'other']
export const CHANNEL_LABEL = { magazine: 'Magazines', newsletter: 'Newsletters', podcast: 'Podcasts', website: 'Websites', directory: 'Directories', association: 'Associations', instagram: 'Instagram pages', influencer: 'Influencers', other: 'Other' }
export const MANUAL_CHANNELS = ['instagram', 'influencer'] // a person sends these by hand
export const PIPELINE = ['not_contacted', 'contacted', 'follow_up_1', 'follow_up_2', 'replied', 'in_discussion', 'rate_card_received', 'booked', 'live', 'declined', 'no_response', 'do_not_contact']
/** Statuses a person may set by hand (the early ones are set by sending). */
export const HUMAN_STATUSES = ['replied', 'in_discussion', 'rate_card_received', 'booked', 'live', 'declined', 'no_response', 'do_not_contact']

const TONE = { blocked: 'danger', do_not_contact: 'danger', declined: 'danger', failed: 'danger', approved: 'success', sent: 'success', live: 'success', booked: 'success', needs_review: 'warning', replied: 'warning', rate_card_received: 'warning', queued: 'info', sending: 'info' }
export const statusTone = s => TONE[s] || 'neutral'
export const words = s => String(s ?? '').replace(/_/g, ' ')

/** Small status chip. `tone` overrides the automatic colour. */
export const Chip = ({ children, tone, status }) => (
  <StatusPill size='sm' tone={tone || statusTone(status ?? children)}>
    {typeof children === 'string' ? words(children) : children}
  </StatusPill>
)

export const fmtDate = d => (d ? new Date(d).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' }) : '')
export const money = n => (n == null || n === '' ? '' : `$${Number(n).toLocaleString(undefined, { maximumFractionDigits: 2 })}`)
export const notify = (msg) => toast.success(msg)
export const notifyError = e => toast.error(errorText(e), { duration: 7000 })
export const Empty = ({ title, description, actionLabel, onAction }) => <AdminEmptyState title={title} description={description} actionLabel={actionLabel} onAction={onAction} compact />
export const safeUrl = u => (/^https?:\/\//i.test(u || '') ? u : null) // never put an untrusted string in an href without this

/** What is missing before a prospect can be contacted, as chips. */
export const ReadyCell = ({ missing = [] }) =>
  missing.length ? (
    missing.includes('do not contact') ? <Chip tone='danger'>do not contact</Chip> : <span className='flex flex-wrap gap-1'>{missing.map(m => <Chip key={m} tone='warning'>needs {m}</Chip>)}</span>
  ) : (
    <Chip tone='success'>ready</Chip>
  )
