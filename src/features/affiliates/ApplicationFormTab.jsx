import { useEffect, useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import Link from 'next/link'
import AdminErrorAlert from 'src/components/admin/AdminErrorAlert'
import { Alert, Box, Button, Checkbox, FormControlLabel, MenuItem, Stack, TextField, Typography } from 'src/components/ui/muiBridge'
import { getApplicationForm, saveApplicationForm } from 'src/services/affiliateApi'
import { isVersionConflict, newKey, toPayload } from './affiliateHelpers'

const TYPES = [
  { value: 'text', label: 'Short text' },
  { value: 'longtext', label: 'Long text' },
  { value: 'yesno', label: 'Yes / No' },
  { value: 'select', label: 'Pick one' },
  { value: 'multiselect', label: 'Pick several' },
  { value: 'number', label: 'Number' },
  { value: 'url', label: 'Web address' }
]

/** Admin controls the questions every applicant must answer. Each save bumps a version stored on applications. */
export default function ApplicationFormTab({ perms }) {
  const qc = useQueryClient()
  const q = useQuery({ queryKey: ['affiliates', 'application-form'], queryFn: getApplicationForm })
  const [rows, setRows] = useState([])
  const [version, setVersion] = useState(0)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    if (q.data) {
      setRows(q.data.form.questions.map(x => ({ ...x, optionsText: (x.options || []).join('\n') })))
      setVersion(q.data.form.version)
    }
  }, [q.data])

  const edit = (i, patch) => setRows(rs => rs.map((r, j) => (j === i ? { ...r, ...patch } : r)))
  const move = (i, d) =>
    setRows(rs => {
      const j = i + d
      if (j < 0 || j >= rs.length) return rs
      const c = [...rs]
      ;[c[i], c[j]] = [c[j], c[i]]
      return c
    })
  const remove = i => setRows(rs => rs.filter((_, j) => j !== i))
  const add = () => setRows(rs => [...rs, { key: newKey('New question', rs), label: '', help: '', type: 'text', required: true, active: true, optionsText: '' }])

  const canSave = perms.write && rows.length > 0 && rows.every(r => r.label.trim() && (!['select', 'multiselect'].includes(r.type) || r.optionsText.split('\n').filter(s => s.trim()).length >= 2))

  const save = async () => {
    setBusy(true)
    setError(null)
    setSaved(false)
    try {
      await saveApplicationForm(toPayload(rows), version)
      setSaved(true)
      await qc.invalidateQueries({ queryKey: ['affiliates', 'application-form'] })
    } catch (e) {
      setError(e)
    } finally {
      setBusy(false)
    }
  }

  const policyVersion = q.data?.policy?.version
  return (
    <div>
      <Typography variant='body2' sx={{ mb: 2, color: 'var(--nq-mute)' }}>
        Everyone who applies to be an affiliate member must read the affiliate terms and answer these questions. Answers are saved exactly as asked, so changing a question later never rewrites old applications. Hide a question instead of deleting it if you only want to stop asking it.
      </Typography>
      <Alert severity='info' sx={{ mb: 2 }}>
        Affiliate terms: {policyVersion === 0 ? 'built-in default (not published yet)' : `published version ${policyVersion}`}. Edit and publish them under{' '}
        <Link href='/apps/cms-legal' style={{ textDecoration: 'underline' }}>
          Content → Legal documents → Affiliate terms
        </Link>
        . If you publish a new version while someone is applying, they are asked to read it again.
      </Alert>
      <AdminErrorAlert error={q.error} onRetry={() => q.refetch()} sx={{ mb: 2 }} />
      {error ? (
        isVersionConflict(error) || error?.code === 'VERSION_CONFLICT' ? (
          <Alert severity='warning' sx={{ mb: 2 }}>
            Someone else changed this form. Reload the page to see their version, then redo your edit.
          </Alert>
        ) : (
          <AdminErrorAlert error={error} sx={{ mb: 2 }} />
        )
      ) : null}
      {saved ? (
        <Alert severity='success' sx={{ mb: 2 }}>
          Saved. New applicants see this form now.
        </Alert>
      ) : null}
      <Stack spacing={2}>
        {rows.map((r, i) => (
          <Box key={r.key} sx={{ p: 2, border: '1px solid var(--nq-hairline)', borderRadius: 1, opacity: r.active ? 1 : 0.6 }}>
            <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} sx={{ mb: 1 }}>
              <Typography variant='subtitle2' sx={{ minWidth: 28 }}>
                {i + 1}.
              </Typography>
              <TextField fullWidth multiline label='Question' value={r.label} onChange={e => edit(i, { label: e.target.value })} disabled={!perms.write} />
              <TextField select label='Answer type' value={r.type} onChange={e => edit(i, { type: e.target.value })} sx={{ minWidth: 160 }} disabled={!perms.write}>
                {TYPES.map(t => (
                  <MenuItem key={t.value} value={t.value}>
                    {t.label}
                  </MenuItem>
                ))}
              </TextField>
            </Stack>
            <TextField fullWidth label='Help text (optional)' value={r.help || ''} onChange={e => edit(i, { help: e.target.value })} sx={{ mb: 1 }} disabled={!perms.write} />
            {r.type === 'select' || r.type === 'multiselect' ? (
              <TextField fullWidth multiline label='Choices (one per line, at least 2)' value={r.optionsText} onChange={e => edit(i, { optionsText: e.target.value })} sx={{ mb: 1 }} disabled={!perms.write} />
            ) : null}
            <Stack direction='row' spacing={2} alignItems='center' flexWrap='wrap'>
              <FormControlLabel control={<Checkbox checked={r.required !== false} onChange={e => edit(i, { required: e.target.checked })} disabled={!perms.write} />} label='Required' />
              <FormControlLabel control={<Checkbox checked={r.active !== false} onChange={e => edit(i, { active: e.target.checked })} disabled={!perms.write} />} label='Shown' />
              <TextField size='small' label='Flag answer if equals' placeholder={r.type === 'yesno' ? 'yes' : ''} value={r.flag_value || ''} onChange={e => edit(i, { flag_value: e.target.value })} sx={{ width: 190 }} disabled={!perms.write} />
              {perms.write ? (
                <>
                  <Button size='small' onClick={() => move(i, -1)} disabled={i === 0}>
                    Up
                  </Button>
                  <Button size='small' onClick={() => move(i, 1)} disabled={i === rows.length - 1}>
                    Down
                  </Button>
                  <Button size='small' color='error' onClick={() => remove(i)}>
                    Delete
                  </Button>
                </>
              ) : null}
            </Stack>
          </Box>
        ))}
      </Stack>
      {perms.write ? (
        <Stack direction='row' spacing={2} sx={{ mt: 2 }}>
          <Button variant='outlined' onClick={add} disabled={rows.length >= 25}>
            Add question
          </Button>
          <Button variant='contained' onClick={save} disabled={!canSave || busy}>
            {busy ? 'Saving…' : 'Save form'}
          </Button>
        </Stack>
      ) : null}
    </div>
  )
}
