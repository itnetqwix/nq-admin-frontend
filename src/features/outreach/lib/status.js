/** Pipeline, channel and status vocabulary shared by every outreach module. */
export const CHANNELS = ['magazine', 'newsletter', 'podcast', 'website', 'directory', 'association', 'instagram', 'influencer', 'other']
export const CHANNEL_LABEL = { magazine: 'Magazines', newsletter: 'Newsletters', podcast: 'Podcasts', website: 'Websites', directory: 'Directories', association: 'Associations', instagram: 'Instagram pages', influencer: 'Influencers', other: 'Other' }
export const MANUAL_CHANNELS = ['instagram', 'influencer'] // a person sends these by hand
export const PIPELINE = ['not_contacted', 'contacted', 'follow_up_1', 'follow_up_2', 'replied', 'in_discussion', 'rate_card_received', 'booked', 'live', 'declined', 'no_response', 'do_not_contact']
/** Statuses a person may set by hand (the early ones are set by sending). */
export const HUMAN_STATUSES = ['replied', 'in_discussion', 'rate_card_received', 'booked', 'live', 'declined', 'no_response', 'do_not_contact']

const TONE = { blocked: 'danger', do_not_contact: 'danger', declined: 'danger', failed: 'danger', approved: 'success', sent: 'success', live: 'success', booked: 'success', needs_review: 'warning', replied: 'warning', rate_card_received: 'warning', queued: 'info', sending: 'info' }
export const statusTone = s => TONE[s] || 'neutral'

/** What the "Ready to contact?" cell shows: 'ready', 'do_not_contact', or 'missing' (a chip per missing item). */
export const readiness = (missing = []) => {
  if (!missing.length) return 'ready'
  return missing.includes('do not contact') ? 'do_not_contact' : 'missing'
}

/** The three launch gates the server reports; shared by Playbook and Rules. */
export const GATES = [['quotes', 'Founder quotes approved by Phil'], ['safety', 'Child-safety wording approved'], ['refund', 'Refund wording approved']]
