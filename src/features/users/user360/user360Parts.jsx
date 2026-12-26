import { useContext, useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { deleteAdminEntity, getClipPlayUrl } from 'src/services/user360Api'
import { getImageUrl } from 'src/utils/utils'
import { AbilityContext } from 'src/layouts/components/acl/Can'
import { NO_CLIP_DELETE_PERMISSION, useAccountPermissions } from 'src/hooks/useAccountPermissions'
import { ops } from 'src/styles/opsSurface'
import { Box, Button, Chip, CircularProgress, Dialog, DialogContent, DialogTitle, Grid, IconButton, Stack, Typography, useMediaQuery, useTheme } from 'src/components/ui/muiBridge'
import { muiIcon } from 'src/components/ui/icons'
const CloseIcon = muiIcon('Close')

export const timelineDotColor = (typeOrCategory) => {
  const t = String(typeOrCategory || '').toLowerCase()
  if (t === 'wallet' || t.includes('auto_topup') || t.includes('financial')) return 'info'
  if (t === 'support' || t.includes('support_ticket')) return 'warning'
  if (t === 'verification') return 'secondary'
  if (t === 'security' || t.includes('login') || t.includes('pin_')) return 'success'
  if (t === 'social' || t.includes('clip') || t.includes('report') || t.includes('review')) return 'secondary'
  if (t === 'profile') return 'default'
  if (t.includes('admin')) return 'error'
  if (t.includes('booking')) return 'primary'
  if (t.includes('saved')) return 'info'
  if (t.includes('online')) return 'warning'
  return 'default'
}

export const timelineDotBg = (typeOrCategory, theme) => {
  const c = timelineDotColor(typeOrCategory)
  if (c === 'error') return theme.palette.error.main
  if (c === 'primary') return theme.palette.primary.main
  if (c === 'secondary') return theme.palette.secondary.main
  if (c === 'success') return theme.palette.success.main
  if (c === 'info') return theme.palette.info.main
  if (c === 'warning') return theme.palette.warning.main
  return theme.palette.grey[500]
}

export const DeleteActions = ({ entityType, entityId, onDeleted, hardDeletePolicy }) => {
  const ability = useContext(AbilityContext)
  const canSoft = ability?.can('update', 'admin-action-soft-delete') ?? true
  const canHard = ability?.can('delete', 'admin-action-hard-delete') ?? true
  const { canHardDelete } = useAccountPermissions()
  const [loadingMode, setLoadingMode] = useState('')
  // The server removes a clip for good whichever mode is asked for, so a clip gets one button that says so.
  const isClip = entityType === 'clip'

  const handleDelete = async mode => {
    if (!entityId) return
    let confirmMessage = 'Type DELETE to soft delete this record'
    if (mode === 'hard') confirmMessage = 'Type HARD to permanently delete this record'
    if (isClip) confirmMessage = 'This permanently deletes the video clip and cannot be undone. Type DELETE to confirm.'
    const expected = mode === 'hard' && !isClip ? 'HARD' : 'DELETE'
    const value = window.prompt(confirmMessage, '')
    if (value !== expected) return
    // The server's hard delete policy does not cover clips; the permission does.
    if (mode === 'hard' && !isClip && !hardDeletePolicy?.hardDeleteEnabled) {
      toast.error('Hard delete policy is disabled for this admin account')
      return
    }
    setLoadingMode(mode)
    try {
      await deleteAdminEntity({ entityType, entityId, mode })
      toast.success(isClip || mode === 'hard' ? 'Deleted permanently' : 'Deleted')
      onDeleted?.(entityType, entityId, mode)
    } catch (error) {
      toast.error(error?.message || 'Delete failed')
    } finally {
      setLoadingMode('')
    }
  }

  if (isClip) {
    return (
      <Stack spacing={0.5} alignItems='flex-start'>
        <Button size='small' color='error' variant='outlined' disabled={!canHardDelete || loadingMode !== ''} onClick={() => handleDelete('hard')}>
          {loadingMode ? '…' : 'Delete permanently'}
        </Button>
        <Typography variant='caption' color='text.secondary'>
          {canHardDelete ? 'Cannot be undone' : NO_CLIP_DELETE_PERMISSION}
        </Typography>
      </Stack>
    )
  }

  if (!canSoft && !canHard) return null

  return (
    <Stack direction='row' spacing={0.75} flexWrap='wrap' useFlexGap>
      {canSoft ? (
        <Button size='small' color='warning' variant='outlined' disabled={loadingMode !== ''} onClick={() => handleDelete('soft')}>
          {loadingMode === 'soft' ? '…' : 'Soft delete'}
        </Button>
      ) : null}
      {canHard ? (
        <Button size='small' color='error' variant='outlined' disabled={loadingMode !== ''} onClick={() => handleDelete('hard')}>
          {loadingMode === 'hard' ? '…' : 'Hard delete'}
        </Button>
      ) : null}
    </Stack>
  )
}

export const renderParty = party => (party ? `${party?.fullname || ''} (${party?.account_type || '—'})` : '—')

export const safeImg = path => {
  const u = getImageUrl(path)
  return typeof u === 'string' ? u : undefined
}

export const formatPrimitive = val => {
  if (val === null || val === undefined) return '—'
  if (typeof val === 'boolean') return val ? 'Yes' : 'No'
  if (typeof val === 'number') return String(val)
  if (typeof val === 'string') return val.trim() === '' ? '—' : val
  if (val instanceof Date) return val.toLocaleString()
  try {
    return JSON.stringify(val)
  } catch {
    return String(val)
  }
}

const RATING_FIELD_LABELS = {
  sessionRating: 'Session',
  audioVideoRating: 'Audio & video',
  recommendRating: 'Would recommend',
  title: 'Title',
  remarksInfo: 'Remarks',
  booking_id: 'Booking',
  session_id: 'Session'
}

const RatingSideCard = ({ label, data }) => {
  if (!data || typeof data !== 'object' || Array.isArray(data)) return null

  const numericKeys = ['sessionRating', 'audioVideoRating', 'recommendRating']
  const chips = []
  numericKeys.forEach(key => {
    const v = data[key]
    if (v == null || v === '') return
    const lbl = RATING_FIELD_LABELS[key] || key
    chips.push(
      <Chip
        key={key}
        size='small'
        label={`${lbl}: ${v}/5`}
        sx={{ fontFamily: ops.mono, fontSize: 11, bgcolor: ops.canvasSoft2, color: ops.ink }}
      />
    )
  })

  const textBits = []
  if (data.title) textBits.push({ k: 'Title', v: data.title })
  if (data.remarksInfo) textBits.push({ k: 'Remarks', v: data.remarksInfo })
  if (data.booking_id) textBits.push({ k: 'Booking ID', v: String(data.booking_id) })
  if (data.session_id) textBits.push({ k: 'Session ID', v: String(data.session_id) })

  const restKeys = Object.keys(data).filter(
    k => !numericKeys.includes(k) && !['title', 'remarksInfo', 'booking_id', 'session_id'].includes(k)
  )

  return (
    <Box sx={{ p: 1.25, borderRadius: ops.radiusMd, bgcolor: ops.canvas, boxShadow: ops.shadowCard }}>
      <Typography
        sx={{
          fontFamily: ops.mono,
          fontSize: 11,
          fontWeight: 500,
          textTransform: 'uppercase',
          letterSpacing: '0.06em',
          color: ops.indigo
        }}
      >
        {label}
      </Typography>
      {chips.length ? (
        <Stack direction='row' flexWrap='wrap' useFlexGap spacing={0.75} sx={{ mt: 1 }}>
          {chips}
        </Stack>
      ) : null}
      {textBits.length ? (
        <Stack spacing={0.5} sx={{ mt: chips.length ? 1 : 0.5 }}>
          {textBits.map(({ k, v }) => (
            <Box key={k}>
              <Typography sx={{ fontSize: 11, color: ops.mute, fontWeight: 600 }}>{k}</Typography>
              <Typography sx={{ fontSize: 13, wordBreak: 'break-word' }}>{v}</Typography>
            </Box>
          ))}
        </Stack>
      ) : null}
      {restKeys.length ? (
        <Stack spacing={0.25} sx={{ mt: 1, pt: 1, borderTop: `1px solid ${ops.hairline}` }}>
          {restKeys.map(k => (
            <Typography key={k} sx={{ fontFamily: ops.mono, fontSize: 11, wordBreak: 'break-all', color: ops.body }}>
              {k}: {formatPrimitive(data[k])}
            </Typography>
          ))}
        </Stack>
      ) : null}
    </Box>
  )
}

export const ReviewRatingsCell = ({ ratings }) => {
  if (!ratings || typeof ratings !== 'object') {
    return <Typography variant='body2' color='text.secondary'>—</Typography>
  }

  const roleLabels = {
    trainee: 'Trainee review',
    trainer: 'Trainer review'
  }

  const entries = Object.entries(ratings).filter(([, v]) => v && typeof v === 'object' && !Array.isArray(v))

  if (!entries.length) {
    return <Typography variant='body2' color='text.secondary'>No structured ratings</Typography>
  }

  return (
    <Stack spacing={1.25} sx={{ minWidth: { sm: 260 }, maxWidth: 420 }}>
      {entries.map(([role, data]) => (
        <RatingSideCard key={role} label={roleLabels[role] || role.charAt(0).toUpperCase() + role.slice(1)} data={data} />
      ))}
    </Stack>
  )
}

export const NotificationPreferencesPanel = ({ notifications }) => {
  if (!notifications || typeof notifications !== 'object') {
    return <Typography variant='body2' color='text.secondary'>No notification preferences stored.</Typography>
  }

  const channels = notifications.channels && typeof notifications.channels === 'object' ? notifications.channels : null
  const muteUntil = notifications.mute_until ? new Date(notifications.mute_until) : null
  const quietHours = notifications.quiet_hours && typeof notifications.quiet_hours === 'object' ? notifications.quiet_hours : null
  const cadence = notifications.bookingReminderCadence
  const legacyGroups = ['promotional', 'transactional'].filter(g => notifications[g] && typeof notifications[g] === 'object')

  const formatMinutes = (m) => {
    const mins = Number(m)
    if (!Number.isFinite(mins)) return '—'
    const h = Math.floor(mins / 60)
    const mm = mins % 60
    const ampm = h >= 12 ? 'PM' : 'AM'
    const h12 = ((h + 11) % 12) + 1
    return `${h12}:${String(mm).padStart(2, '0')} ${ampm}`
  }

  const hasStructuredPrefs = channels || muteUntil || quietHours || cadence || legacyGroups.length

  if (!hasStructuredPrefs) {
    return (
      <Typography variant='body2' color='text.secondary'>
        Preferences are in an unexpected shape; use “Technical (raw)” below if needed.
      </Typography>
    )
  }

  return (
    <Stack spacing={2}>
      {cadence ? (
        <Box>
          <Typography variant='subtitle2' sx={{ mb: 0.75, fontWeight: 700 }}>
            Session reminder cadence
          </Typography>
          <Chip size='small' label={String(cadence)} color='primary' variant='outlined' sx={{ fontWeight: 600 }} />
        </Box>
      ) : null}

      {muteUntil && muteUntil.getTime() > Date.now() ? (
        <Box>
          <Typography variant='subtitle2' sx={{ mb: 0.75, fontWeight: 700 }}>
            Muted until
          </Typography>
          <Chip
            size='small'
            label={muteUntil.toLocaleString()}
            color='warning'
            variant='filled'
            sx={{ fontWeight: 600 }}
          />
        </Box>
      ) : null}

      {quietHours ? (
        <Box>
          <Typography variant='subtitle2' sx={{ mb: 0.75, fontWeight: 700 }}>
            Quiet hours
          </Typography>
          <Typography variant='body2' color='text.secondary'>
            {quietHours.enabled
              ? `${formatMinutes(quietHours.start_minutes)} – ${formatMinutes(quietHours.end_minutes)} (${quietHours.timezone || 'UTC'})`
              : 'Off'}
          </Typography>
        </Box>
      ) : null}

      {channels ? (
        <Box>
          <Typography variant='subtitle2' sx={{ mb: 1, fontWeight: 700 }}>
            Channel matrix
          </Typography>
          <Grid container spacing={2}>
            {Object.entries(channels).map(([category, row]) => (
              <Grid item xs={12} md={6} key={category}>
                <Typography variant='caption' sx={{ fontWeight: 700, textTransform: 'capitalize', display: 'block', mb: 0.5 }}>
                  {category}
                </Typography>
                <Stack direction='row' flexWrap='wrap' useFlexGap spacing={1}>
                  {Object.entries(row || {}).map(([channel, on]) => (
                    <Chip
                      key={`${category}-${channel}`}
                      size='small'
                      label={`${channel}: ${on ? 'On' : 'Off'}`}
                      color={on ? 'success' : 'default'}
                      variant={on ? 'filled' : 'outlined'}
                      sx={{ fontWeight: 600 }}
                    />
                  ))}
                </Stack>
              </Grid>
            ))}
          </Grid>
        </Box>
      ) : null}

      {legacyGroups.length ? (
        <Grid container spacing={2}>
          {legacyGroups.map(group => (
            <Grid item xs={12} md={6} key={group}>
              <Typography variant='subtitle2' sx={{ mb: 1, fontWeight: 700, textTransform: 'capitalize' }}>
                {group}
              </Typography>
              <Stack direction='row' flexWrap='wrap' useFlexGap spacing={1}>
                {Object.entries(notifications[group]).map(([channel, on]) => (
                  <Chip
                    key={`${group}-${channel}`}
                    size='small'
                    label={`${channel}: ${on ? 'On' : 'Off'}`}
                    color={on ? 'success' : 'default'}
                    variant={on ? 'filled' : 'outlined'}
                    sx={{ fontWeight: 600 }}
                  />
                ))}
              </Stack>
            </Grid>
          ))}
        </Grid>
      ) : null}
    </Stack>
  )
}

export const ExtraInfoTree = ({ data, depth = 0 }) => {
  const theme = useTheme()
  if (data == null) return <Typography variant='body2' color='text.secondary'>—</Typography>
  if (typeof data !== 'object') {
    return <Typography variant='body2' sx={{ wordBreak: 'break-word' }}>{formatPrimitive(data)}</Typography>
  }
  if (Array.isArray(data)) {
    if (!data.length) return <Typography variant='body2' color='text.secondary'>Empty list</Typography>
    return (
      <Stack component='ul' sx={{ m: 0, pl: 2 }}>
        {data.map((item, i) => (
          <Box component='li' key={i} sx={{ mb: 0.5 }}>
            {typeof item === 'object' && item !== null ? <ExtraInfoTree data={item} depth={depth + 1} /> : <Typography variant='body2'>{formatPrimitive(item)}</Typography>}
          </Box>
        ))}
      </Stack>
    )
  }

  const keys = Object.keys(data)
  if (!keys.length) return <Typography variant='body2' color='text.secondary'>Empty</Typography>

  return (
    <Grid container spacing={1.25}>
      {keys.map(key => {
        const val = data[key]
        const isNested = val && typeof val === 'object' && !Array.isArray(val) && Object.keys(val).length > 0
        return (
          <Grid item xs={12} key={key}>
            <Typography variant='caption' color='text.secondary' sx={{ fontWeight: 700, display: 'block', mb: 0.25 }}>
              {key.replace(/_/g, ' ')}
            </Typography>
            {isNested && depth < 4 ? (
              <Box sx={{ pl: 1.5, borderLeft: `3px solid ${theme.palette.divider}`, py: 0.5 }}>
                <ExtraInfoTree data={val} depth={depth + 1} />
              </Box>
            ) : (
              <Box sx={{ pl: 0.5 }}>
                {typeof val === 'object' && val !== null ? (
                  <ExtraInfoTree data={val} depth={depth + 1} />
                ) : (
                  <Typography variant='body2' sx={{ wordBreak: 'break-word' }}>{formatPrimitive(val)}</Typography>
                )}
              </Box>
            )}
          </Grid>
        )
      })}
    </Grid>
  )
}

export function ClipPlayDialog({ clipId, open, onClose }) {
  const theme = useTheme()
  const isPhone = useMediaQuery(theme.breakpoints.down('sm'))
  const [url, setUrl] = useState('')
  const [poster, setPoster] = useState('')
  const [loading, setLoading] = useState(false)
  const [err, setErr] = useState('')

  useEffect(() => {
    if (!open || !clipId) return
    let cancelled = false
    ;(async () => {
      setLoading(true)
      setErr('')
      setUrl('')
      setPoster('')
      try {
        const u = await getClipPlayUrl(clipId)
        if (!cancelled) {
          setUrl(u.videoUrl || u.cdnFallbackVideo || '')
          setPoster(u.thumbnailUrl || '')
        }
      } catch (e) {
        if (!cancelled) setErr(e?.message || 'Failed to load video')
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [open, clipId])

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth='md'
      fullWidth
      fullScreen={isPhone}
      PaperProps={{ sx: { borderRadius: isPhone ? 0 : ops.radiusLg, boxShadow: ops.shadowDrawer } }}
    >
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', pr: 1 }}>
        Preview clip
        <IconButton aria-label='close' onClick={onClose} size='small'>
          <CloseIcon />
        </IconButton>
      </DialogTitle>
      <DialogContent>
        {loading ? (
          <Box sx={{ py: 6, display: 'flex', justifyContent: 'center' }}><CircularProgress size={32} /></Box>
        ) : null}
        {err ? <Typography color='error' sx={{ py: 2 }}>{err}</Typography> : null}
        {!loading && url ? (
          <video
            controls
            playsInline
            style={{ width: '100%', maxHeight: isPhone ? 'calc(100vh - 120px)' : '70vh', background: '#000', borderRadius: 8 }}
            src={url}
            poster={poster || undefined}
          />
        ) : null}
      </DialogContent>
    </Dialog>
  )
}

export const KeyValueRow = (label, value) => (
  <Grid item xs={12} sm={6} md={4}>
    <Typography variant='caption' color='text.secondary' sx={{ fontWeight: 600 }}>{label}</Typography>
    <Typography variant='body2' sx={{ wordBreak: 'break-word', mt: 0.25 }}>{value ?? '—'}</Typography>
  </Grid>
)
