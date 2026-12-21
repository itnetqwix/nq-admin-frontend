import { useState } from 'react'
import { Alert, Box, Button, Chip, Dialog, DialogActions, DialogContent, DialogTitle, Stack, TextField, Typography } from 'src/components/ui/muiBridge'
import { ops } from 'src/theme/tokens'
import AdminErrorAlert from 'src/components/admin/AdminErrorAlert'
import { formatUtc, CONVERSION_TONES, isVersionConflict } from './affiliateHelpers'

const toneColor = {
  default: 'var(--nq-mute)',
  info: 'var(--nq-indigo)',
  warning: ops.warningFg,
  success: ops.successFg,
  error: 'var(--nq-error)'
}

export const STATUS_TONE = {
  ...CONVERSION_TONES,
  applied: 'warning',
  rejected: 'error',
  credited: 'success',
  invited: 'info',
  active: 'success',
  paused: 'warning',
  ended: 'default',
  archived: 'default'
}

export function StatusChip({ status }) {
  const tone = STATUS_TONE[status] || 'default'
  return <Chip label={status || '—'} size='small' sx={{ color: toneColor[tone], fontWeight: 600, textTransform: 'capitalize' }} />
}

export function UtcTime({ value }) {
  return <span title='All times are UTC'>{formatUtc(value)}</span>
}

export async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    return false
  }
}

export function CopyButton({ text, label = 'Copy' }) {
  const [done, setDone] = useState(false)
  return (
    <Button
      variant='outlined'
      size='small'
      onClick={async () => {
        if (await copyText(text)) {
          setDone(true)
          setTimeout(() => setDone(false), 1500)
        }
      }}
    >
      {done ? 'Copied' : label}
    </Button>
  )
}

/** Scrollable dialog body so long forms fit small screens. */
export function ScrollBody({ children }) {
  return <Box sx={{ maxHeight: '70vh', overflowY: 'auto' }}>{children}</Box>
}

export function FormError({ error }) {
  if (!error) return null
  if (isVersionConflict(error)) {
    return (
      <Alert severity='warning' sx={{ mb: 2 }}>
        This record was changed by someone else. Close this form and reload the list, then try again.
      </Alert>
    )
  }
  return <AdminErrorAlert error={error} sx={{ mb: 2 }} />
}

/**
 * Confirm dialog with an optional required text field (reason / payment reference).
 * onConfirm(value) may throw; the error is shown inline and the dialog stays open.
 */
export function ConfirmDialog({ open, title, body, fieldLabel, fieldRequired = false, confirmLabel = 'Confirm', danger = false, onClose, onConfirm }) {
  const [value, setValue] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)

  const close = () => {
    if (busy) return
    setValue('')
    setError(null)
    onClose()
  }
  const disabled = busy || (fieldRequired && value.trim().length < 3)

  const submit = async () => {
    setBusy(true)
    setError(null)
    try {
      await onConfirm(value.trim())
      setValue('')
      onClose()
    } catch (e) {
      setError(e)
    } finally {
      setBusy(false)
    }
  }

  return (
    <Dialog open={open} onClose={close}>
      <DialogTitle>{title}</DialogTitle>
      <DialogContent>
        <Stack spacing={2}>
          {body ? <Typography variant='body2'>{body}</Typography> : null}
          {fieldLabel ? (
            <TextField
              label={`${fieldLabel}${fieldRequired ? ' (required)' : ''}`}
              value={value}
              onChange={e => setValue(e.target.value)}
              multiline
              rows={2}
              fullWidth
            />
          ) : null}
          <FormError error={error} />
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button variant='outlined' onClick={close} disabled={busy}>
          Cancel
        </Button>
        <Button onClick={submit} disabled={disabled} sx={danger ? { background: 'var(--nq-error)' } : undefined}>
          {busy ? 'Working…' : confirmLabel}
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export function Th({ children, align }) {
  return (
    <th style={{ textAlign: align || 'left', padding: '8px 12px', fontSize: 12, color: 'var(--nq-mute)', fontWeight: 600, borderBottom: '1px solid var(--nq-hairline)', whiteSpace: 'nowrap' }}>
      {children}
    </th>
  )
}

export function EmptyRow({ cols, loading, text = 'Nothing here yet.' }) {
  return (
    <tr>
      <td colSpan={cols} style={{ padding: 24, textAlign: 'center', color: 'var(--nq-mute)', fontSize: 13 }}>
        {loading ? 'Loading…' : text}
      </td>
    </tr>
  )
}
