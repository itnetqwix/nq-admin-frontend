import { readiness } from 'src/features/outreach/lib'
import Chip from './Chip'

/** What is missing before a prospect can be contacted, as chips. */
export default function ReadyCell({ missing = [] }) {
  const state = readiness(missing)
  if (state === 'ready') return <Chip tone='success'>ready</Chip>
  if (state === 'do_not_contact') return <Chip tone='danger'>do not contact</Chip>
  return <span className='flex flex-wrap gap-1'>{missing.map(m => <Chip key={m} tone='warning'>needs {m}</Chip>)}</span>
}
