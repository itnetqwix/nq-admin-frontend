import { useState } from 'react'
import Alert from '@mui/material/Alert'
import AlertTitle from '@mui/material/AlertTitle'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Collapse from '@mui/material/Collapse'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import Icon from 'src/@core/components/icon'
import { formatUserError } from 'src/utils/userFriendlyError'

/**
 * Real-user friendly error alert with optional Retry button and collapsible technical details
 * (status code + requestId copy) for engineering escalations.
 */
export default function AdminErrorAlert({ error, fallback, onRetry, darkSurface = false, sx }) {
  const [showDetails, setShowDetails] = useState(false)
  const [copied, setCopied] = useState(false)

  if (!error) return null

  const info = formatUserError(error, fallback)
  const hasDetails = Boolean(info.requestId || info.status || (info.technical && info.technical !== info.message))

  const detailText = [
    info.status ? `Status: ${info.status}` : null,
    info.code ? `Code: ${info.code}` : null,
    info.requestId ? `Request ID: ${info.requestId}` : null,
    info.technical ? `Detail: ${info.technical}` : null
  ]
    .filter(Boolean)
    .join('\n')

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(detailText)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      /* ignore */
    }
  }

  return (
    <Alert
      severity='error'
      sx={{
        borderRadius: '10px',
        alignItems: 'flex-start',
        ...(darkSurface
          ? {
              bgcolor: 'rgba(239, 68, 68, 0.12)',
              border: '1px solid rgba(239, 68, 68, 0.28)',
              color: '#FCA5A5',
              '& .MuiAlert-icon': { color: '#F87171', mt: 0.25 }
            }
          : {}),
        ...sx
      }}
      action={
        onRetry ? (
          <Button color='inherit' size='small' variant='outlined' onClick={onRetry} sx={{ flexShrink: 0, ml: 1 }}>
            Retry
          </Button>
        ) : undefined
      }
    >
      <AlertTitle sx={{ fontWeight: 600, fontSize: 13.5, mb: 0.25 }}>{info.title}</AlertTitle>
      <Typography variant='body2' sx={{ color: 'inherit', fontSize: 13, lineHeight: 1.5 }}>
        {info.message}
      </Typography>

      {hasDetails ? (
        <Box sx={{ mt: 1 }}>
          <Stack direction='row' spacing={1} alignItems='center'>
            <Button
              size='small'
              color='inherit'
              onClick={() => setShowDetails(v => !v)}
              endIcon={<Icon icon={showDetails ? 'mdi:chevron-up' : 'mdi:chevron-down'} fontSize={15} />}
              sx={{
                p: 0,
                minWidth: 0,
                fontSize: 11.5,
                textTransform: 'none',
                opacity: 0.8,
                '&:hover': { opacity: 1, bgcolor: 'transparent' }
              }}
            >
              {showDetails ? 'Hide technical details' : 'Technical details'}
            </Button>
            {info.requestId ? (
              <Typography variant='caption' sx={{ fontFamily: 'monospace', opacity: 0.75, fontSize: 11 }}>
                Ref: {info.requestId}
              </Typography>
            ) : null}
          </Stack>
          <Collapse in={showDetails}>
            <Box
              sx={{
                mt: 1,
                p: 1.25,
                borderRadius: '8px',
                bgcolor: darkSurface ? 'rgba(0,0,0,0.3)' : 'rgba(0,0,0,0.06)',
                fontFamily: 'monospace',
                fontSize: 11.5,
                whiteSpace: 'pre-wrap',
                wordBreak: 'break-word'
              }}
            >
              {detailText}
              <Box sx={{ mt: 0.75 }}>
                <Button size='small' color='inherit' onClick={handleCopy} sx={{ fontSize: 11, p: 0, minWidth: 0 }}>
                  {copied ? 'Copied' : 'Copy reference'}
                </Button>
              </Box>
            </Box>
          </Collapse>
        </Box>
      ) : null}
    </Alert>
  )
}
