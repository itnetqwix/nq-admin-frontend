import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useRouter } from 'next/router'
import BlankLayout from 'src/@core/layouts/BlankLayout'
import { useAuth } from 'src/hooks/useAuth'
import adminApi from 'src/services/adminApi'
import { qrDataUrl } from 'src/utils/qrDataUrl'
import { readStoredToken } from 'src/utils/authStorage'
import toast from 'react-hot-toast'
import { OpsAuthShell } from 'src/components/admin'
import { ops } from 'src/styles/opsSurface'
import { Box, Button, TextField, Typography, Alert } from 'src/components/ui/muiBridge'

const codeFieldSx = {
  mb: 2.5,
  bgcolor: 'rgba(15, 23, 42, 0.8)',
  borderRadius: '12px',
  '& .MuiOutlinedInput-root': {
    bgcolor: 'rgba(15, 23, 42, 0.8)',
    borderRadius: '12px',
    color: '#F8FAFC',
    transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
    '& fieldset': { borderColor: 'rgba(51, 65, 85, 0.6)', borderWidth: '1px' },
    '&:hover fieldset': { borderColor: 'rgba(71, 85, 105, 0.85)' },
    '&.Mui-focused fieldset': {
      borderColor: '#6366F1',
      borderWidth: '2px',
      boxShadow: '0 0 0 3px rgba(99, 102, 241, 0.2)'
    },
    '&.Mui-error fieldset': {
      borderColor: 'rgba(244, 63, 94, 0.85) !important'
    }
  },
  '& input': {
    textAlign: 'center',
    letterSpacing: '0.42em',
    fontFamily: ops.mono,
    fontSize: 22,
    fontWeight: 700,
    py: 1.75,
    color: '#FFFFFF',
    caretColor: '#6366F1',
    '&::placeholder': {
      color: '#64748B',
      opacity: '1 !important',
      WebkitTextFillColor: '#64748B'
    }
  }
}

const primaryButtonSx = {
  height: 48,
  mb: 1.5,
  background: 'linear-gradient(135deg, #6366F1 0%, #3B82F6 100%)',
  color: '#FFFFFF',
  fontSize: '14px',
  fontWeight: 600,
  borderRadius: '12px',
  textTransform: 'none',
  boxShadow: '0 4px 14px 0 rgba(99, 102, 241, 0.35), inset 0 1px 0 rgba(255, 255, 255, 0.2)',
  transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
  '&:hover': {
    background: 'linear-gradient(135deg, #4F46E5 0%, #2563EB 100%)',
    boxShadow: '0 6px 20px 0 rgba(99, 102, 241, 0.5), inset 0 1px 0 rgba(255, 255, 255, 0.3)',
    transform: 'translateY(-1px)'
  },
  '&:active': { transform: 'translateY(0px)' },
  '&.Mui-disabled': { background: 'rgba(255, 255, 255, 0.08)', color: 'rgba(255, 255, 255, 0.35)', boxShadow: 'none' }
}

const MfaEnrollPage = () => {
  const auth = useAuth()
  const router = useRouter()
  const [secret, setSecret] = useState('')
  const [otpauthUrl, setOtpauthUrl] = useState('')
  const [code, setCode] = useState('')
  const [recoveryCodes, setRecoveryCodes] = useState(null)
  const [busy, setBusy] = useState(false)
  const [setupError, setSetupError] = useState('')
  const [needsCurrentCode, setNeedsCurrentCode] = useState(false)
  const [currentCode, setCurrentCode] = useState('')

  const token = readStoredToken()

  // Each setup call replaces the pending secret, so a re-run after the admin has scanned the code
  // would leave their authenticator holding a dead one. Run it once per visit.
  const setupStarted = useRef(false)
  const qrSrc = useMemo(() => qrDataUrl(otpauthUrl), [otpauthUrl])

  // Replacing an authenticator that is already active needs a code from the old one, so the API
  // answers the first, code-less call with a 400 and we ask for it.
  const startSetup = useCallback(proof => {
    setBusy(true)
    setSetupError('')
    adminApi
      .post('/user/2fa/totp/setup', proof ? { code: proof } : {})
      .then(data => {
        if (!data?.secret) throw new Error('Setup failed')
        setNeedsCurrentCode(false)
        setSecret(data.secret)
        setOtpauthUrl(data.otpauthUrl || data.otpauth_url || '')
      })
      .catch(e => {
        const msg = e.message || 'Could not start MFA setup'
        setSetupError(msg)
        setNeedsCurrentCode(e.status === 400)
        if (proof || e.status !== 400) toast.error(msg)
      })
      .finally(() => setBusy(false))
  }, [])

  useEffect(() => {
    if (!auth.bootstrapped || setupStarted.current) return
    if (!token) {
      void router.replace('/login')
      return
    }
    setupStarted.current = true
    startSetup()
  }, [token, router, auth.bootstrapped, startSetup])

  const confirm = e => {
    e.preventDefault()
    if (!token) return
    setBusy(true)
    // adminApi throws on every failure, including a 429 that would otherwise read as success.
    adminApi
      .post('/user/2fa/totp/confirm', { code: code.trim() })
      .then(data => {
        setRecoveryCodes(data?.recoveryCodes || data?.recovery_codes || [])
        auth.clearMfaEnrollment?.()
        toast.success('MFA enabled')
      })
      .catch(err => toast.error(err.message || 'Confirm failed'))
      .finally(() => setBusy(false))
  }

  return (
    <OpsAuthShell
      eyebrow='Security'
      title='Enable authenticator MFA'
      subtitle='Required only for the main SuperAdmin. Scan the QR or enter the secret, then confirm with a code.'
    >
      {recoveryCodes ? (
        <Box>
          <Alert
            severity='success'
            sx={{
              mb: 2,
              borderRadius: '10px',
              bgcolor: 'rgba(16, 185, 129, 0.12)',
              border: '1px solid rgba(16, 185, 129, 0.25)',
              color: '#A7F3D0',
              '& .MuiAlert-icon': { color: '#34D399' }
            }}
          >
            Store these recovery codes offline. They are shown once.
          </Alert>
          <Box
            component='ul'
            data-private
            data-clarity-mask='True'
            sx={{
              fontFamily: ops.mono,
              fontSize: 13,
              pl: 2.5,
              mb: 2.5,
              color: '#E2E8F0',
              bgcolor: 'rgba(11, 15, 23, 0.5)',
              p: 2,
              borderRadius: '10px',
              border: '1px solid rgba(255, 255, 255, 0.08)'
            }}
          >
            {(recoveryCodes.length ? recoveryCodes : ['(none returned)']).map(c => (
              <li key={c}>{c}</li>
            ))}
          </Box>
          <Button
            fullWidth
            size='large'
            variant='contained'
            onClick={() => {
              auth.clearMfaEnrollment?.()
              void router.replace('/home')
            }}
            sx={{
              height: 48,
              background: 'linear-gradient(135deg, #6366F1 0%, #3B82F6 100%)',
              color: '#FFFFFF',
              fontSize: '14px',
              fontWeight: 600,
              borderRadius: '12px',
              textTransform: 'none',
              boxShadow: '0 4px 14px 0 rgba(99, 102, 241, 0.35), inset 0 1px 0 rgba(255, 255, 255, 0.2)',
              transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
              '&:hover': {
                background: 'linear-gradient(135deg, #4F46E5 0%, #2563EB 100%)',
                boxShadow: '0 6px 20px 0 rgba(99, 102, 241, 0.5), inset 0 1px 0 rgba(255, 255, 255, 0.3)',
                transform: 'translateY(-1px)'
              },
              '&:active': { transform: 'translateY(0px)' }
            }}
          >
            Continue to admin
          </Button>
        </Box>
      ) : needsCurrentCode ? (
        <form
          onSubmit={e => {
            e.preventDefault()
            startSetup(currentCode.trim())
          }}
        >
          <Typography role='alert' sx={{ mb: 2, fontSize: 13, color: '#FCD34D', textAlign: 'center' }}>
            {setupError}
          </Typography>
          <TextField
            fullWidth
            value={currentCode}
            onChange={e => setCurrentCode(e.target.value.replace(/\s/g, ''))}
            placeholder='Current code'
            inputProps={{ autoComplete: 'one-time-code', 'aria-label': 'Current authenticator or recovery code' }}
            sx={codeFieldSx}
          />
          <Button
            fullWidth
            size='large'
            type='submit'
            variant='contained'
            disabled={busy || currentCode.trim().length < 6}
            sx={primaryButtonSx}
          >
            {busy ? 'Working…' : 'Continue'}
          </Button>
        </form>
      ) : (
        <form onSubmit={confirm}>
          {setupError ? (
            <Alert
              severity='error'
              sx={{
                mb: 2,
                borderRadius: '10px',
                bgcolor: 'rgba(239, 68, 68, 0.12)',
                border: '1px solid rgba(239, 68, 68, 0.25)',
                color: '#FCA5A5',
                '& .MuiAlert-icon': { color: '#F87171' }
              }}
            >
              {setupError}
            </Alert>
          ) : null}
          {qrSrc ? (
            <Box data-private data-clarity-mask='True' sx={{ textAlign: 'center', mb: 2 }}>
              <Box
                sx={{
                  display: 'inline-block',
                  p: 1.5,
                  bgcolor: '#FFFFFF',
                  borderRadius: '12px',
                  boxShadow: '0 8px 24px -4px rgba(0, 0, 0, 0.4)'
                }}
              >
                <Box
                  component='img'
                  alt='Authenticator QR'
                  src={qrSrc}
                  sx={{ width: 180, height: 180, display: 'block', borderRadius: '4px' }}
                />
              </Box>
            </Box>
          ) : null}
          {secret ? (
            <Typography
              data-private
              data-clarity-mask='True'
              sx={{ mb: 2, fontFamily: ops.mono, fontSize: 12, color: '#A5B4FC', wordBreak: 'break-all', textAlign: 'center' }}
            >
              Secret: {secret}
            </Typography>
          ) : null}
          {busy && !secret && !setupError ? (
            <Typography sx={{ mb: 2, color: '#94A3B8', fontSize: 13, textAlign: 'center' }}>Starting authenticator setup…</Typography>
          ) : null}
          <TextField
            fullWidth
            value={code}
            onChange={e => setCode(e.target.value.replace(/\s/g, ''))}
            placeholder='123456'
            inputProps={{ autoComplete: 'one-time-code', inputMode: 'numeric' }}
            sx={codeFieldSx}
          />
          <Button
            fullWidth
            size='large'
            type='submit'
            variant='contained'
            disabled={busy || code.trim().length < 6 || !secret}
            sx={primaryButtonSx}
          >
            {busy ? 'Working…' : 'Confirm and enable'}
          </Button>
        </form>
      )}
      <Button
        fullWidth
        size='large'
        variant='outlined'
        onClick={() => auth.logout?.()}
        sx={{
          height: 46,
          mt: 1,
          textTransform: 'none',
          fontSize: '14px',
          fontWeight: 600,
          letterSpacing: '-0.01em',
          borderColor: 'rgba(255, 255, 255, 0.12)',
          color: '#F1F5F9',
          bgcolor: 'rgba(255, 255, 255, 0.05)',
          borderRadius: '12px',
          boxShadow: '0 2px 4px 0 rgba(0, 0, 0, 0.2), inset 0 1px 0 rgba(255, 255, 255, 0.05)',
          transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
          '&:hover': {
            borderColor: 'rgba(255, 255, 255, 0.25)',
            bgcolor: 'rgba(255, 255, 255, 0.09)',
            color: '#FFFFFF',
            transform: 'translateY(-1px)',
            boxShadow: '0 4px 12px 0 rgba(0, 0, 0, 0.35)'
          },
          '&:active': { transform: 'translateY(0)' }
        }}
      >
        Sign out
      </Button>
    </OpsAuthShell>
  )
}

MfaEnrollPage.getLayout = page => <BlankLayout>{page}</BlankLayout>
MfaEnrollPage.authGuard = true

export default MfaEnrollPage
