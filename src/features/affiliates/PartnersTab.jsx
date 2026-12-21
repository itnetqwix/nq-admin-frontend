import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import AdminErrorAlert from 'src/components/admin/AdminErrorAlert'
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  MenuItem,
  Stack,
  TextField
} from 'src/components/ui/muiBridge'
import {
  approveApplication,
  createPartner,
  listPartners,
  rejectApplication,
  setPartnerStatus,
  updatePartner
} from 'src/services/affiliateApi'
import { formatUsd, pruneEmpty, validatePartnerCode } from './affiliateHelpers'
import ApplicationDialog from './ApplicationDialog'
import ReferralsDialog from './ReferralsDialog'
import { ConfirmDialog, EmptyRow, FormError, ScrollBody, StatusChip, Th } from './shared'

const STATUSES = ['', 'applied', 'rejected', 'invited', 'active', 'paused', 'ended']
const KINDS = [
  { value: '', label: 'All' },
  { value: 'member', label: 'Members' },
  { value: 'external', label: 'External partners' }
]
const blank = {
  name: '',
  display_name: '',
  code: '',
  email: '',
  phone: '',
  website: '',
  country: '',
  tier: '',
  notes: ''
}

function PartnerForm({ partner, onClose }) {
  const qc = useQueryClient()
  const editing = Boolean(partner)
  const [f, setF] = useState(editing ? { ...blank, ...partner } : blank)
  const set = k => e => setF(p => ({ ...p, [k]: e.target.value }))
  const codeErr = editing ? '' : validatePartnerCode(f.code.toUpperCase())
  const valid = f.name.trim() && /.+@.+\..+/.test(f.email.trim()) && !codeErr

  const m = useMutation({
    mutationFn: () => {
      const fields = pruneEmpty({
        name: f.name,
        display_name: f.display_name,
        email: f.email,
        phone: f.phone,
        website: f.website,
        country: f.country,
        tier: f.tier,
        notes: f.notes
      })
      return editing
        ? updatePartner(partner._id, { ...fields, version: partner.version })
        : createPartner({ ...fields, ...(f.code ? { code: f.code.trim().toUpperCase() } : {}) })
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['affiliates'] })
      onClose()
    }
  })

  return (
    <Dialog open onClose={onClose}>
      <DialogTitle>{editing ? `Edit ${partner.name}` : 'New partner'}</DialogTitle>
      <DialogContent>
        <ScrollBody>
          <Stack spacing={2}>
            <TextField label='Name' value={f.name} onChange={set('name')} fullWidth />
            <TextField
              label='Display name (optional, shown to members)'
              value={f.display_name}
              onChange={set('display_name')}
              fullWidth
            />
            <TextField
              label={
                editing ? 'Referral code (locked once created)' : 'Referral code (optional, auto-generated if blank)'
              }
              value={f.code}
              onChange={e => setF(p => ({ ...p, code: e.target.value.toUpperCase() }))}
              disabled={editing}
              error={Boolean(codeErr)}
              helperText={codeErr}
              fullWidth
            />
            <TextField label='Email' value={f.email} onChange={set('email')} fullWidth />
            <TextField label='Phone' value={f.phone} onChange={set('phone')} fullWidth />
            <TextField label='Website' value={f.website} onChange={set('website')} fullWidth />
            <TextField label='Country' value={f.country} onChange={set('country')} fullWidth />
            <TextField label='Tier' value={f.tier} onChange={set('tier')} fullWidth />
            <TextField label='Internal notes' value={f.notes} onChange={set('notes')} multiline rows={3} fullWidth />
            <FormError error={m.error} />
          </Stack>
        </ScrollBody>
      </DialogContent>
      <DialogActions>
        <Button variant='outlined' onClick={onClose}>
          Cancel
        </Button>
        <Button onClick={() => m.mutate()} disabled={!valid || m.isPending}>
          {m.isPending ? 'Saving…' : editing ? 'Save changes' : 'Create partner'}
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default function PartnersTab({ perms }) {
  const qc = useQueryClient()
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')
  const [kind, setKind] = useState('')
  const [viewApp, setViewApp] = useState(null)
  const [viewMembers, setViewMembers] = useState(null)
  const [appAction, setAppAction] = useState(null) // { partner, kind: approve|reject }
  const [form, setForm] = useState(null) // null | 'new' | partner
  const [statusAction, setStatusAction] = useState(null) // { partner, status }
  const params = { q: search.trim() || undefined, status: status || undefined, kind: kind || undefined, pageSize: 100 }
  const q = useQuery({ queryKey: ['affiliates', 'partners', params], queryFn: () => listPartners(params) })
  const rows = q.data?.items || []

  const changeStatus = async reason => {
    await setPartnerStatus(statusAction.partner._id, statusAction.status, reason)
    qc.invalidateQueries({ queryKey: ['affiliates'] })
  }

  const decide = async reason => {
    if (appAction.kind === 'approve') await approveApplication(appAction.partner._id)
    else await rejectApplication(appAction.partner._id, reason)
    qc.invalidateQueries({ queryKey: ['affiliates'] })
  }

  return (
    <div>
      <Stack direction='row' spacing={2} alignItems='flex-end' flexWrap='wrap' sx={{ mb: 2 }}>
        <TextField label='Search name, email or code' value={search} onChange={e => setSearch(e.target.value)} />
        <TextField select label='Status' value={status} onChange={e => setStatus(e.target.value)}>
          {STATUSES.map(s => (
            <MenuItem key={s || 'all'} value={s}>
              {s || 'All'}
            </MenuItem>
          ))}
        </TextField>
        <TextField select label='Type' value={kind} onChange={e => setKind(e.target.value)}>
          {KINDS.map(k => (
            <MenuItem key={k.value || 'all'} value={k.value}>
              {k.label}
            </MenuItem>
          ))}
        </TextField>
        {perms.write ? <Button onClick={() => setForm('new')}>New partner</Button> : null}
      </Stack>
      <AdminErrorAlert error={q.error} onRetry={() => q.refetch()} sx={{ mb: 2 }} />
      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr>
              <Th>Partner</Th>
              <Th>Code</Th>
              <Th>Status</Th>
              <Th align='right'>Clicks</Th>
              <Th align='right'>Sign-ups</Th>
              <Th align='right'>Qualified</Th>
              <Th align='right'>Approved</Th>
              <Th align='right'>Paid</Th>
              <Th align='right'>Owed (approved)</Th>
              <Th> </Th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? <EmptyRow cols={10} loading={q.isLoading} text='No partners match.' /> : null}
            {rows.map(p => {
              const st = p.stats || {}
              return (
                <tr key={p._id} style={{ borderBottom: '1px solid var(--nq-hairline)' }}>
                  <td style={{ padding: '8px 12px' }}>
                    <div style={{ fontWeight: 600 }}>
                      {p.name}{' '}
                      {p.kind === 'member' ? (
                        <span style={{ fontSize: 11, fontWeight: 500, color: 'var(--nq-mute)' }}>member</span>
                      ) : null}
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--nq-mute)' }}>{p.email}</div>
                  </td>
                  <td style={{ padding: '8px 12px', fontFamily: 'monospace' }}>{p.code}</td>
                  <td style={{ padding: '8px 12px' }}>
                    <StatusChip status={p.status} />
                    {p.paused_reason ? (
                      <div style={{ fontSize: 11, color: 'var(--nq-mute)' }}>{p.paused_reason}</div>
                    ) : null}
                    {p.status === 'applied' && p.application_note ? (
                      <div style={{ fontSize: 11, color: 'var(--nq-mute)', maxWidth: 240 }}>{p.application_note}</div>
                    ) : null}
                    {p.status === 'rejected' && p.reject_reason ? (
                      <div style={{ fontSize: 11, color: 'var(--nq-mute)' }}>{p.reject_reason}</div>
                    ) : null}
                  </td>
                  <td style={{ padding: '8px 12px', textAlign: 'right' }}>{st.clicks ?? 0}</td>
                  <td style={{ padding: '8px 12px', textAlign: 'right' }}>{st.signups ?? 0}</td>
                  <td style={{ padding: '8px 12px', textAlign: 'right' }}>{st.qualified ?? 0}</td>
                  <td style={{ padding: '8px 12px', textAlign: 'right' }}>{st.approved ?? 0}</td>
                  <td style={{ padding: '8px 12px', textAlign: 'right' }}>{st.paid ?? 0}</td>
                  <td style={{ padding: '8px 12px', textAlign: 'right' }}>{formatUsd(st.approved_reward_minor)}</td>
                  <td style={{ padding: '8px 12px', whiteSpace: 'nowrap' }}>
                    <Stack direction='row' spacing={1}>
                      {p.status !== 'applied' && p.status !== 'rejected' ? (
                        <Button size='small' variant='outlined' onClick={() => setViewMembers(p._id)}>
                          Members
                        </Button>
                      ) : null}
                      {perms.write ? (
                        <>
                          {p.kind === 'member' ? (
                            <Button size='small' variant='outlined' onClick={() => setViewApp(p._id)}>
                              Answers
                            </Button>
                          ) : null}
                          {p.status === 'applied' && perms.approve ? (
                            <>
                              <Button size='small' onClick={() => setAppAction({ partner: p, kind: 'approve' })}>
                                Approve
                              </Button>
                              <Button
                                size='small'
                                variant='outlined'
                                onClick={() => setAppAction({ partner: p, kind: 'reject' })}
                              >
                                Reject
                              </Button>
                            </>
                          ) : null}
                          <Button size='small' variant='outlined' onClick={() => setForm(p)}>
                            Edit
                          </Button>
                          {p.status === 'invited' || p.status === 'paused' ? (
                            <Button
                              size='small'
                              variant='outlined'
                              onClick={() => setStatusAction({ partner: p, status: 'active' })}
                            >
                              Activate
                            </Button>
                          ) : null}
                          {p.status === 'active' ? (
                            <Button
                              size='small'
                              variant='outlined'
                              onClick={() => setStatusAction({ partner: p, status: 'paused' })}
                            >
                              Pause
                            </Button>
                          ) : null}
                          {p.status !== 'ended' && p.status !== 'applied' && p.status !== 'rejected' ? (
                            <Button
                              size='small'
                              variant='outlined'
                              onClick={() => setStatusAction({ partner: p, status: 'ended' })}
                            >
                              End
                            </Button>
                          ) : null}
                        </>
                      ) : null}
                    </Stack>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      <ConfirmDialog
        open={Boolean(appAction)}
        title={
          appAction
            ? `${appAction.kind === 'approve' ? 'Approve' : 'Reject'} ${appAction.partner.name}'s application?`
            : ''
        }
        body={
          appAction?.kind === 'approve'
            ? 'They become an active partner, get their code and a first share link, and start earning under the current rule.'
            : 'They are told no and can apply again after 30 days.'
        }
        fieldLabel={appAction?.kind === 'reject' ? 'Reason' : undefined}
        fieldRequired={appAction?.kind === 'reject'}
        confirmLabel={appAction?.kind === 'approve' ? 'Approve' : 'Reject'}
        danger={appAction?.kind === 'reject'}
        onClose={() => setAppAction(null)}
        onConfirm={decide}
      />
      {viewMembers ? <ReferralsDialog partnerId={viewMembers} onClose={() => setViewMembers(null)} /> : null}
      {viewApp ? <ApplicationDialog partnerId={viewApp} onClose={() => setViewApp(null)} /> : null}
      {form ? <PartnerForm partner={form === 'new' ? null : form} onClose={() => setForm(null)} /> : null}
      <ConfirmDialog
        open={Boolean(statusAction)}
        title={
          statusAction
            ? `${statusAction.status === 'active' ? 'Activate' : statusAction.status === 'paused' ? 'Pause' : 'End'} ${
                statusAction.partner.name
              }?`
            : ''
        }
        body={
          statusAction?.status === 'ended'
            ? 'Ending a partner stops all of their links and new attribution. This cannot be undone from this screen.'
            : statusAction?.status === 'paused'
            ? 'Their links stop attributing new sign-ups until you activate them again. Existing conversions are kept.'
            : 'Their active links start attributing again.'
        }
        fieldLabel={statusAction?.status === 'active' ? undefined : 'Reason'}
        fieldRequired={statusAction?.status !== 'active'}
        confirmLabel='Confirm'
        danger={statusAction?.status === 'ended'}
        onClose={() => setStatusAction(null)}
        onConfirm={changeStatus}
      />
    </div>
  )
}
