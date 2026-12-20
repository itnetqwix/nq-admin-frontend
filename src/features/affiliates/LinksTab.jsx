import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import AdminErrorAlert from 'src/components/admin/AdminErrorAlert'
import { Button, Dialog, DialogActions, DialogContent, DialogTitle, MenuItem, Stack, TextField, Typography } from 'src/components/ui/muiBridge'
import { createLink, listLinks, listPartners, setLinkStatus, updateLink } from 'src/services/affiliateApi'
import { DESTINATIONS, normalizeSlugInput, pruneEmpty, validateSlug } from './affiliateHelpers'
import { ConfirmDialog, CopyButton, EmptyRow, FormError, ScrollBody, StatusChip, Th, UtcTime } from './shared'

const ROLES = [
  { value: '', label: 'No lock' },
  { value: 'expert', label: 'Expert' },
  { value: 'enthusiast', label: 'Enthusiast' }
]
const LINK_STATUSES = ['', 'active', 'paused', 'archived']
const blank = { partner_id: '', slug: '', label: '', destination: 'signup', role_lock: '', utm_source: '', utm_medium: '', utm_campaign: '', utm_content: '', valid_to: '' }

const selectStyle = { border: '1px solid var(--nq-hairline)', background: 'var(--nq-canvas)', color: 'var(--nq-ink)', borderRadius: 8, padding: '10px 12px', fontSize: 14, minWidth: 220 }

function PartnerSelect({ value, onChange, partners, allowAll, disabled }) {
  return (
    <label style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
      <span style={{ fontSize: 12, color: 'var(--nq-mute)' }}>Partner</span>
      <select value={value} onChange={e => onChange(e.target.value)} style={selectStyle} disabled={disabled}>
        <option value=''>{allowAll ? 'All partners' : 'Select a partner'}</option>
        {partners.map(p => (
          <option key={p._id} value={p._id}>
            {p.name} ({p.code})
          </option>
        ))}
      </select>
    </label>
  )
}

function LinkForm({ link, partners, defaultPartner, onClose }) {
  const qc = useQueryClient()
  const editing = Boolean(link)
  const [f, setF] = useState(
    editing ? { ...blank, ...link, valid_to: link.valid_to ? String(link.valid_to).slice(0, 10) : '' } : { ...blank, partner_id: defaultPartner || '' }
  )
  const set = k => e => setF(p => ({ ...p, [k]: e.target.value }))
  const slugErr = validateSlug(f.slug)
  const valid = f.partner_id && !slugErr && (f.destination === 'signup' || f.destination === 'home')

  const m = useMutation({
    mutationFn: () => {
      const body = pruneEmpty({
        slug: f.slug,
        label: f.label,
        destination: f.destination,
        role_lock: f.role_lock,
        utm_source: f.utm_source,
        utm_medium: f.utm_medium,
        utm_campaign: f.utm_campaign,
        utm_content: f.utm_content,
        valid_to: f.valid_to ? new Date(`${f.valid_to}T23:59:59.000Z`).toISOString() : ''
      })
      return editing ? updateLink(link._id, { ...body, role_lock: f.role_lock || null, version: link.version }) : createLink({ partner_id: f.partner_id, ...body })
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['affiliates'] })
      onClose()
    }
  })

  return (
    <Dialog open onClose={onClose}>
      <DialogTitle>{editing ? 'Edit link' : 'New link'}</DialogTitle>
      <DialogContent>
        <ScrollBody>
          <Stack spacing={2}>
            <PartnerSelect value={f.partner_id} onChange={v => setF(p => ({ ...p, partner_id: v }))} partners={partners} disabled={editing} />
            <TextField
              label='Slug (optional, auto-generated if blank)'
              value={f.slug}
              onChange={e => setF(p => ({ ...p, slug: normalizeSlugInput(e.target.value) }))}
              error={Boolean(slugErr)}
              helperText={slugErr || 'Lowercase letters, digits and hyphens, 3 to 40 characters. Short URL is /a/<slug>.'}
              fullWidth
            />
            <TextField label='Label (internal)' value={f.label} onChange={set('label')} fullWidth />
            <TextField select label='Destination' value={f.destination} onChange={set('destination')}>
              {DESTINATIONS.map(d => (
                <MenuItem key={d.value} value={d.value}>
                  {d.label}
                </MenuItem>
              ))}
            </TextField>
            <TextField select label='Role lock' value={f.role_lock || ''} onChange={set('role_lock')}>
              {ROLES.map(r => (
                <MenuItem key={r.value || 'none'} value={r.value}>
                  {r.label}
                </MenuItem>
              ))}
            </TextField>
            <TextField label='utm_source' value={f.utm_source} onChange={set('utm_source')} fullWidth />
            <TextField label='utm_medium' value={f.utm_medium} onChange={set('utm_medium')} fullWidth />
            <TextField label='utm_campaign' value={f.utm_campaign} onChange={set('utm_campaign')} fullWidth />
            <TextField label='utm_content' value={f.utm_content} onChange={set('utm_content')} fullWidth />
            <TextField label='Expires (UTC, end of day)' type='date' value={f.valid_to} onChange={set('valid_to')} fullWidth />
            <FormError error={m.error} />
          </Stack>
        </ScrollBody>
      </DialogContent>
      <DialogActions>
        <Button variant='outlined' onClick={onClose}>
          Cancel
        </Button>
        <Button onClick={() => m.mutate()} disabled={!valid || m.isPending}>
          {m.isPending ? 'Saving…' : editing ? 'Save changes' : 'Create link'}
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default function LinksTab({ perms }) {
  const qc = useQueryClient()
  const [partnerId, setPartnerId] = useState('')
  const [status, setStatus] = useState('')
  const [search, setSearch] = useState('')
  const [form, setForm] = useState(null)
  const [action, setAction] = useState(null) // { link, status }
  const partnersQ = useQuery({ queryKey: ['affiliates', 'partners', 'all'], queryFn: () => listPartners({ pageSize: 200 }) })
  const partners = partnersQ.data?.items || []
  const params = { partner_id: partnerId || undefined, status: status || undefined, q: search.trim() || undefined, pageSize: 100 }
  const q = useQuery({ queryKey: ['affiliates', 'links', params], queryFn: () => listLinks(params) })
  const rows = q.data?.items || []

  const changeStatus = async () => {
    await setLinkStatus(action.link._id, action.status)
    qc.invalidateQueries({ queryKey: ['affiliates'] })
  }

  return (
    <div>
      <Stack direction='row' spacing={2} alignItems='flex-end' flexWrap='wrap' sx={{ mb: 2 }}>
        <PartnerSelect value={partnerId} onChange={setPartnerId} partners={partners} allowAll />
        <TextField label='Search slug or label' value={search} onChange={e => setSearch(e.target.value)} />
        <TextField select label='Status' value={status} onChange={e => setStatus(e.target.value)}>
          {LINK_STATUSES.map(s => (
            <MenuItem key={s || 'all'} value={s}>
              {s || 'All'}
            </MenuItem>
          ))}
        </TextField>
        {perms.write ? <Button onClick={() => setForm('new')}>New link</Button> : null}
      </Stack>
      <Typography variant='body2' sx={{ mb: 2, color: 'var(--nq-mute)' }}>
        Links can only point to the Sign-up page or the Home page. QR codes are not generated here; use the copied short URL in your QR tool.
      </Typography>
      <AdminErrorAlert error={q.error} onRetry={() => q.refetch()} sx={{ mb: 2 }} />
      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr>
              <Th>Partner</Th>
              <Th>Short URL</Th>
              <Th>Destination</Th>
              <Th>Status</Th>
              <Th align='right'>Clicks</Th>
              <Th align='right'>Sign-ups</Th>
              <Th>Expires</Th>
              <Th> </Th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? <EmptyRow cols={8} loading={q.isLoading} text='No links yet.' /> : null}
            {rows.map(l => (
              <tr key={l._id} style={{ borderBottom: '1px solid var(--nq-hairline)' }}>
                <td style={{ padding: '8px 12px' }}>
                  {l.partner_name || '—'}
                  {l.label ? <div style={{ fontSize: 12, color: 'var(--nq-mute)' }}>{l.label}</div> : null}
                </td>
                <td style={{ padding: '8px 12px', fontSize: 12 }}>
                  <div style={{ fontFamily: 'monospace' }}>{l.short_url}</div>
                  <div style={{ color: 'var(--nq-mute)', wordBreak: 'break-all', maxWidth: 320 }}>{l.full_url}</div>
                  <Stack direction='row' spacing={1} sx={{ mt: 0.5 }}>
                    <CopyButton text={l.short_url} label='Copy short' />
                    <CopyButton text={l.full_url} label='Copy full' />
                  </Stack>
                </td>
                <td style={{ padding: '8px 12px' }}>
                  {DESTINATIONS.find(d => d.value === l.destination)?.label || l.destination}
                  {l.role_lock ? <div style={{ fontSize: 12, color: 'var(--nq-mute)' }}>Locked to {l.role_lock}</div> : null}
                </td>
                <td style={{ padding: '8px 12px' }}>
                  <StatusChip status={l.status} />
                </td>
                <td style={{ padding: '8px 12px', textAlign: 'right' }}>{l.clicks ?? 0}</td>
                <td style={{ padding: '8px 12px', textAlign: 'right' }}>{l.signups ?? 0}</td>
                <td style={{ padding: '8px 12px', fontSize: 12 }}>{l.valid_to ? <UtcTime value={l.valid_to} /> : 'Never'}</td>
                <td style={{ padding: '8px 12px', whiteSpace: 'nowrap' }}>
                  {perms.write ? (
                    <Stack direction='row' spacing={1}>
                      <Button size='small' variant='outlined' onClick={() => setForm(l)}>
                        Edit
                      </Button>
                      {l.status === 'active' ? (
                        <Button size='small' variant='outlined' onClick={() => setAction({ link: l, status: 'paused' })}>
                          Pause
                        </Button>
                      ) : null}
                      {l.status === 'paused' ? (
                        <Button size='small' variant='outlined' onClick={() => setAction({ link: l, status: 'active' })}>
                          Resume
                        </Button>
                      ) : null}
                      {l.status !== 'archived' ? (
                        <Button size='small' variant='outlined' onClick={() => setAction({ link: l, status: 'archived' })}>
                          Archive
                        </Button>
                      ) : null}
                    </Stack>
                  ) : null}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {form ? <LinkForm link={form === 'new' ? null : form} partners={partners} defaultPartner={partnerId} onClose={() => setForm(null)} /> : null}
      <ConfirmDialog
        open={Boolean(action)}
        title={action ? `${action.status === 'archived' ? 'Archive' : action.status === 'paused' ? 'Pause' : 'Resume'} /a/${action.link.slug}?` : ''}
        body={action?.status === 'active' ? 'The link will attribute sign-ups again.' : 'Visitors will be sent to the home page and nothing will be attributed.'}
        confirmLabel='Confirm'
        onClose={() => setAction(null)}
        onConfirm={changeStatus}
      />
    </div>
  )
}
