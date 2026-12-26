/** Every setting an outreach admin can change. Secret keys are not here: they stay on the server. */
const text = (key, label, help) => ({ key, label, help, type: 'text' })
const number = (key, label, help) => ({ key, label, help, type: 'number' })
const bool = (key, label, help) => ({ key, label, help, type: 'bool' })
const select = (key, label, options, help) => ({ key, label, help, type: 'select', options })

const EFFORT = [['low', 'Low'], ['medium', 'Medium'], ['high', 'High']]

export const GROUPS = [
  {
    title: 'Sending',
    fields: [
      select('EMAIL_DRIVER', 'Email mode', [['dry-run', 'Practice (nothing is sent)'], ['gmail', 'Real email']]),
      text('SENDER_NAME', 'Sender name'),
      text('SENDER_ADDRESS', 'Sender email address'),
      text('PHYSICAL_ADDRESS', 'Postal address shown in emails'),
      text('UNSUBSCRIBE_MAILTO', 'Unsubscribe email address', 'Optional. Leave empty for none.'),
      number('MAX_NEW_PITCHES_PER_DAY', 'New pitches per day, at most'),
      number('COOLDOWN_DAYS_PER_OUTLET', 'Days to wait before pitching the same outlet again'),
      number('MAX_TOUCHES_PER_OUTLET', 'Emails per outlet, at most'),
      number('SEND_HOUR_START', 'Start sending at (hour, 0 to 23)', "In the recipient's local time."),
      number('SEND_HOUR_END', 'Stop sending at (hour, 0 to 23)', "In the recipient's local time."),
      { key: 'SEND_WEEKDAYS', label: 'Days to send on', type: 'weekdays' },
      bool('SCHEDULER_ENABLED', 'Send queued emails and check replies automatically every 5 minutes')
    ]
  },
  {
    title: 'Launch approvals',
    note: 'Open these only after Phil approves each item.',
    fields: [
      bool('GATE_QUOTES_APPROVED', 'Founder quotes approved by Phil'),
      bool('GATE_SAFETY_WORDING_APPROVED', 'Child-safety wording approved'),
      bool('GATE_REFUND_WORDING_APPROVED', 'Refund wording approved')
    ]
  },
  {
    title: 'AI',
    fields: [
      text('AI_MODEL_DRAFT', 'Model that writes drafts'),
      text('AI_MODEL_CLASSIFY', 'Model that sorts replies'),
      select('AI_EFFORT_DRAFT', 'How hard it thinks when drafting', EFFORT),
      select('AI_EFFORT_CLASSIFY', 'How hard it thinks when sorting replies', EFFORT),
      bool('AI_REFUSAL_FALLBACK', 'Try a backup model if the first one refuses')
    ]
  },
  {
    title: 'Agents',
    note: 'Agents look things up and propose. They never send.',
    fields: [
      bool('AGENTS_ENABLED', 'Agents switched on'),
      bool('AGENT_WEB_RESEARCH', 'Agents may read public web pages'),
      bool('AGENT_BRIEF_DAILY', 'Write a daily brief'),
      bool('AGENT_PROMPT_CACHE', 'Reuse earlier AI context to lower cost'),
      text('AGENT_MODEL', 'Model the agents use'),
      number('AGENT_WEB_MAX_USES', 'Web look-ups per run, at most'),
      number('AGENT_MAX_STEPS', 'Steps per run, at most'),
      number('AGENT_MAX_RUN_TOKENS', 'AI tokens per run, at most'),
      number('AGENT_MAX_RUNS_PER_DAY', 'Runs per day, at most'),
      number('AGENT_MAX_DRAFTS_PER_RUN', 'Drafts per run, at most'),
      number('AGENT_MAX_PROPOSALS_PER_RUN', 'Proposals per run, at most')
    ]
  },
  {
    title: 'Team',
    fields: [select('NEW_MEMBER_ROLE', 'Role given to an admin who opens outreach for the first time', [['viewer', 'Viewer'], ['marketer', 'Marketer'], ['approver', 'Approver']])]
  },
  {
    title: 'Social',
    fields: [
      text('META_GRAPH_VERSION', 'Meta API version'),
      text('META_IG_USER_ID', 'Instagram account ID'),
      text('META_PAGE_ID', 'Facebook Page ID')
    ]
  }
]

export const FIELDS = GROUPS.flatMap(g => g.fields)

export const SERVER_SECRETS = [
  ['anthropic', 'AI key (Anthropic)'],
  ['gmail', 'Gmail sign-in'],
  ['meta', 'Meta access token']
]
