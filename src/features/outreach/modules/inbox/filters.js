const OPT_OUT = ['unsubscribe', 'scam_or_fee_request']
const INTERESTED = ['interested', 'send_kit', 'interview_request', 'photo_request', 'pricing_question', 'safety_question']

/** Inbox views, keyed by tab. Each is a predicate over a reply. */
export const FILTERS = {
  action: r => !r.handledAt,
  interested: r => INTERESTED.includes(r.category),
  rate_card: r => r.category === 'rate_card',
  declined: r => r.category === 'declined',
  optout: r => OPT_OUT.includes(r.category),
  all: () => true
}
export const LABELS = { action: 'Needs action', interested: 'Interested', rate_card: 'Rate card', declined: 'Declined', optout: 'Opt-out and scam', all: 'All' }
export const catTone = c => (OPT_OUT.includes(c) ? 'danger' : 'neutral')
