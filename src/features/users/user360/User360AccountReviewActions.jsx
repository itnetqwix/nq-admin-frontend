import { useState } from 'react'
import toast from 'react-hot-toast'
import { Button, Stack, TextField, Typography } from 'src/components/ui/muiBridge'
import {
  approveTraineeAccount,
  rejectTraineeAccount
} from 'src/services/clipsAdminApi'
import {
  approveTrainerVerification,
  rejectTrainerVerification
} from 'src/services/verificationApi'
import { NO_REVIEW_PERMISSION, useAccountPermissions } from 'src/hooks/useAccountPermissions'

export default function User360AccountReviewActions({ userId, accountType, status, onUpdated }) {
  const [reason, setReason] = useState('')
  const [busy, setBusy] = useState(false)
  const { canReview } = useAccountPermissions()
  const normalized = String(status || '').toLowerCase()
  const isTrainer = String(accountType || '').toLowerCase() === 'trainer'
  const showActions = normalized === 'pending' || normalized === 'rejected'

  if (!userId || !showActions) return null

  const note = text => (
    <Typography variant='body2' color='text.secondary' sx={{ mt: 2 }}>
      {text}
    </Typography>
  )

  if (!canReview) return note(NO_REVIEW_PERMISSION)

  // The API refuses to confirm a rejected expert until they reapply, and a second rejection only
  // re-sends the email.
  if (isTrainer && normalized === 'rejected') {
    return note('This expert was rejected. They must reapply before they can be approved.')
  }

  const approve = async () => {
    setBusy(true)
    try {
      if (isTrainer) {
        await approveTrainerVerification(userId)
      } else {
        await approveTraineeAccount(userId)
      }
      toast.success('Account approved')
      onUpdated?.()
    } catch (e) {
      toast.error(e?.message || 'Approve failed')
    } finally {
      setBusy(false)
    }
  }

  const reject = async () => {
    if (!reason.trim()) {
      toast.error('Rejection reason required')
      return
    }
    setBusy(true)
    try {
      if (isTrainer) {
        await rejectTrainerVerification(userId, reason.trim())
      } else {
        await rejectTraineeAccount(userId, reason.trim())
      }
      toast.success('Account rejected')
      setReason('')
      onUpdated?.()
    } catch (e) {
      toast.error(e?.message || 'Reject failed')
    } finally {
      setBusy(false)
    }
  }

  return (
    <Stack spacing={1.5} sx={{ mt: 2, maxWidth: 480 }}>
      {normalized === 'rejected' ? null : (
        <TextField
          label='Rejection reason'
          size='small'
          multiline
          minRows={2}
          value={reason}
          onChange={e => setReason(e.target.value)}
        />
      )}
      <Stack direction='row' spacing={1}>
        <Button variant='contained' size='small' disabled={busy} onClick={() => void approve()}>
          Approve account
        </Button>
        {normalized === 'rejected' ? null : (
          <Button variant='outlined' color='error' size='small' disabled={busy} onClick={() => void reject()}>
            Reject account
          </Button>
        )}
      </Stack>
    </Stack>
  )
}
