import { useQuery } from '@tanstack/react-query'
import AdminErrorAlert from 'src/components/admin/AdminErrorAlert'
import { Alert, Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, Typography } from 'src/components/ui/muiBridge'
import { getPartner } from 'src/services/affiliateApi'
import { UtcTime } from './shared'

/** What a member answered when they applied, exactly as it was asked, plus the policy version they accepted. */
export default function ApplicationDialog({ partnerId, onClose }) {
  const q = useQuery({ queryKey: ['affiliates', 'partner', partnerId], queryFn: () => getPartner(partnerId), enabled: Boolean(partnerId) })
  const p = q.data
  const app = p?.application
  const flagged = (app?.answers || []).filter(a => a.flagged)
  return (
    <Dialog open={Boolean(partnerId)} onClose={onClose} fullWidth maxWidth='sm'>
      <DialogTitle>{p ? `${p.name}'s application` : 'Application'}</DialogTitle>
      <DialogContent dividers>
        <AdminErrorAlert error={q.error} onRetry={() => q.refetch()} sx={{ mb: 2 }} />
        {q.isLoading ? <Typography variant='body2'>Loading…</Typography> : null}
        {p && !app ? <Typography variant='body2'>No answers on file (this partner was added before the application form existed).</Typography> : null}
        {app ? (
          <>
            <Typography variant='body2' sx={{ color: 'var(--nq-mute)', mb: 2 }}>
              Accepted affiliate terms version {app.policy_version} on <UtcTime value={app.accepted_at} /> · form version {app.form_version}
            </Typography>
            {flagged.length ? (
              <Alert severity='warning' sx={{ mb: 2 }}>
                {flagged.length} answer{flagged.length > 1 ? 's' : ''} flagged for review: {flagged.map(a => a.label).join(' · ')}
              </Alert>
            ) : null}
            {(app.answers || []).map(a => (
              <Box key={a.key} sx={{ mb: 2, p: 1.5, borderRadius: 1, border: '1px solid var(--nq-hairline)', background: a.flagged ? 'var(--nq-warning-bg)' : 'transparent' }}>
                <Typography variant='caption' sx={{ color: 'var(--nq-mute)' }}>
                  {a.label}
                </Typography>
                <Typography variant='body2' sx={{ whiteSpace: 'pre-wrap', fontWeight: a.flagged ? 700 : 400, wordBreak: 'break-word' }}>
                  {a.type === 'yesno' ? (a.value === 'yes' ? 'Yes' : a.value === 'no' ? 'No' : a.value) : a.value}
                </Typography>
              </Box>
            ))}
          </>
        ) : null}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Close</Button>
      </DialogActions>
    </Dialog>
  )
}
