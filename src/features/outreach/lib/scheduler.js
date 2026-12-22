import { fmtDate } from './format'

/** Toast text after "Run a pass now". */
export const runPassMessage = r => `Sent ${r.queue ? r.queue.sent : 0}, waiting ${r.queue ? r.queue.waiting : 0}, read ${r.poll ? r.poll.replies : 0} replies.`

/** One-line summary of the scheduler's last pass. */
export const describeLastPass = last =>
  `Last pass ${fmtDate(last.at)}: ${last.queue ? `sent ${last.queue.sent}, waiting ${last.queue.waiting}, returned to review ${last.queue.returned}` : 'no queue result'}${last.poll ? `; inbox: ${last.poll.replies} replies, ${last.poll.bounces} bounces` : ''}${last.error ? ` · ${last.error}` : ''}`
