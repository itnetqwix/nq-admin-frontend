import { useState } from 'react'
import * as Sentry from '@sentry/nextjs'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Collapse from '@mui/material/Collapse'
import Paper from '@mui/material/Paper'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import Icon from 'src/@core/components/icon'
import { formatUserError } from 'src/utils/userFriendlyError'

const Fallback = ({ error, eventId, resetError }) => {
  const [showTech, setShowTech] = useState(false)
  const [copied, setCopied] = useState(false)
  const info = formatUserError(error, 'This screen ran into an unexpected problem.')

  const copyRef = async () => {
    const text = [eventId ? `Sentry Ref: ${eventId}` : null, info.technical ? `Error: ${info.technical}` : null]
      .filter(Boolean)
      .join('\n')
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      /* ignore */
    }
  }

  return (
    <Box sx={{ p: { xs: 2, sm: 4 }, maxWidth: 560, mx: 'auto', mt: { xs: 2, sm: 6 } }}>
      <Paper
        elevation={0}
        sx={{
          p: { xs: 3, sm: 4 },
          borderRadius: '14px',
          border: theme => `1px solid ${theme.palette.divider}`,
          textAlign: 'center'
        }}
      >
        <Box
          sx={{
            width: 48,
            height: 48,
            borderRadius: '12px',
            bgcolor: 'rgba(239, 68, 68, 0.12)',
            color: '#EF4444',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            mb: 2
          }}
        >
          <Icon icon='mdi:alert-circle-outline' fontSize={26} />
        </Box>
        <Typography variant='h6' sx={{ fontWeight: 700, mb: 0.75 }}>
          Something went wrong on this screen
        </Typography>
        <Typography variant='body2' color='text.secondary' sx={{ mb: 2.5, lineHeight: 1.6 }}>
          {info.message} The issue has been reported automatically. Try refreshing this view or returning to Command
          Center.
        </Typography>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.25} justifyContent='center'>
          <Button variant='contained' onClick={resetError} startIcon={<Icon icon='mdi:refresh' fontSize={18} />}>
            Try again
          </Button>
          <Button variant='outlined' onClick={() => window.location.assign('/home')}>
            Back to Command Center
          </Button>
          <Button variant='text' color='inherit' onClick={() => window.location.reload()}>
            Reload page
          </Button>
        </Stack>

        {eventId || info.technical ? (
          <Box sx={{ mt: 2.5 }}>
            <Button
              size='small'
              color='inherit'
              onClick={() => setShowTech(v => !v)}
              endIcon={<Icon icon={showTech ? 'mdi:chevron-up' : 'mdi:chevron-down'} fontSize={16} />}
              sx={{ textTransform: 'none', fontSize: 12, color: 'text.secondary' }}
            >
              {showTech ? 'Hide technical details' : 'Technical details'}
            </Button>
            <Collapse in={showTech}>
              <Box
                sx={{
                  mt: 1,
                  p: 1.5,
                  borderRadius: '8px',
                  bgcolor: theme => (theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.04)'),
                  textAlign: 'left',
                  fontFamily: 'monospace',
                  fontSize: 11.5,
                  wordBreak: 'break-word'
                }}
              >
                {eventId ? <div>Reference: {eventId}</div> : null}
                {info.technical ? <div>Error: {info.technical}</div> : null}
                <Button size='small' onClick={copyRef} sx={{ mt: 0.75, p: 0, minWidth: 0, fontSize: 11.5 }}>
                  {copied ? 'Copied' : 'Copy reference'}
                </Button>
              </Box>
            </Collapse>
          </Box>
        ) : null}
      </Paper>
    </Box>
  )
}

/** Catches render errors in a page and reports them to Sentry. */
export default function AppErrorBoundary({ children }) {
  return (
    <Sentry.ErrorBoundary fallback={props => <Fallback {...props} />} showDialog={false}>
      {children}
    </Sentry.ErrorBoundary>
  )
}
