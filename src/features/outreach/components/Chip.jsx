import StatusPill from 'src/components/admin/StatusPill'
import { statusTone, words } from 'src/features/outreach/lib'

/** Small status chip. `tone` overrides the automatic colour. */
export default function Chip({ children, tone, status }) {
  return (
    <StatusPill size='sm' tone={tone || statusTone(status ?? children)}>
      {typeof children === 'string' ? words(children) : children}
    </StatusPill>
  )
}
