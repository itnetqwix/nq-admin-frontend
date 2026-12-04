import { useState, useEffect } from 'react'
import Link from 'next/link'
import Button from '@mui/material/Button'
import Checkbox from '@mui/material/Checkbox'
import Divider from '@mui/material/Divider'
import TextField from '@mui/material/TextField'
import InputLabel from '@mui/material/InputLabel'
import IconButton from '@mui/material/IconButton'
import Box from '@mui/material/Box'
import FormControl from '@mui/material/FormControl'
import OutlinedInput from '@mui/material/OutlinedInput'
import FormHelperText from '@mui/material/FormHelperText'
import InputAdornment from '@mui/material/InputAdornment'
import Typography from '@mui/material/Typography'
import FormControlLabel from '@mui/material/FormControlLabel'
import CircularProgress from '@mui/material/CircularProgress'
import Stack from '@mui/material/Stack'
import Icon from 'src/@core/components/icon'
import { showAdminMfaNotice } from 'src/configs/adminEnv'
import * as yup from 'yup'
import { useForm, Controller } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import { useAuth } from 'src/hooks/useAuth'
import BlankLayout from 'src/@core/layouts/BlankLayout'
import { OpsAuthShell } from 'src/components/admin'
import AdminGoogleSignIn from 'src/components/admin/AdminGoogleSignIn'
import AdminErrorAlert from 'src/components/admin/AdminErrorAlert'
import { ops } from 'src/styles/opsSurface'
import { isRememberMeEnabled } from 'src/utils/authStorage'

const schema = yup.object().shape({
  email: yup
    .string()
    .trim()
    .email('Please enter a valid email address.')
    .required('Please enter your admin email address.'),
  password: yup.string().min(5, 'Password must be at least 5 characters.').required('Please enter your password.')
})

const defaultValues = { password: '', email: '' }

const fieldSx = {
  bgcolor: 'rgba(15, 23, 42, 0.85)',
  borderRadius: '11px',
  '& .MuiInputLabel-root': {
    color: '#94A3B8',
    fontSize: '14px',
    '&.Mui-focused': { color: '#818CF8' },
    '&.Mui-error': { color: '#F43F5E' }
  },
  '& .MuiOutlinedInput-root': {
    bgcolor: 'rgba(15, 23, 42, 0.85)',
    borderRadius: '11px',
    color: '#F8FAFC',
    transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
    '& fieldset': { borderColor: 'rgba(71, 85, 105, 0.55)', borderWidth: '1px' },
    '&:hover fieldset': { borderColor: 'rgba(100, 116, 139, 0.85)' },
    '&.Mui-focused fieldset': {
      borderColor: '#6366F1',
      borderWidth: '2px',
      boxShadow: '0 0 0 3px rgba(99, 102, 241, 0.2)'
    },
    '&.Mui-error fieldset': { borderColor: 'rgba(244, 63, 94, 0.85) !important' }
  },
  '& input': {
    fontSize: '14px',
    lineHeight: '20px',
    py: 1.5,
    px: 1.75,
    color: '#F8FAFC',
    caretColor: '#6366F1',
    '&::placeholder': { color: '#64748B', opacity: '1 !important', WebkitTextFillColor: '#64748B' }
  },
  '& input:-webkit-autofill, & input:-webkit-autofill:hover, & input:-webkit-autofill:focus': {
    WebkitBoxShadow: '0 0 0 1000px #0F172A inset !important',
    WebkitTextFillColor: '#F8FAFC !important',
    caretColor: '#6366F1 !important',
    transition: 'background-color 9999s ease-out 0s'
  }
}

const LoginPage = () => {
  const [rememberMe, setRememberMe] = useState(true)
  const [showPassword, setShowPassword] = useState(false)
  const [capsLockOn, setCapsLockOn] = useState(false)
  const [formError, setFormError] = useState(null)
  const [googleError, setGoogleError] = useState(null)
  const auth = useAuth()

  useEffect(() => {
    setRememberMe(isRememberMeEnabled())
  }, [])

  const {
    control,
    handleSubmit,
    formState: { errors }
  } = useForm({
    defaultValues,
    mode: 'onBlur',
    resolver: yupResolver(schema)
  })

  const onSubmit = data => {
    setFormError(null)
    auth.login({ email: data.email.trim(), password: data.password, rememberMe }, err => {
      setFormError(err || { status: 401, message: 'Invalid email or password' })
    })
  }

  const onGoogle = async (payload, errMsg) => {
    setGoogleError(null)
    if (errMsg) {
      setGoogleError(errMsg)
      return
    }
    if (!payload) return
    await auth.loginWithGoogle({ ...payload, rememberMe }, err =>
      setGoogleError(err || 'Google sign-in could not be completed. Please try again.')
    )
  }

  return (
    <OpsAuthShell
      eyebrow='Sign in'
      title='Welcome back'
      subtitle='Sign in with Google or your invited NetQwix staff email to continue.'
    >
      <AdminGoogleSignIn onCredential={onGoogle} disabled={auth.loading} />
      {googleError ? <AdminErrorAlert error={googleError} darkSurface sx={{ mt: 2 }} /> : null}

      <Divider sx={{ my: 2.5, '&::before, &::after': { borderColor: 'rgba(255, 255, 255, 0.08)' } }}>
        <Typography
          sx={{
            fontFamily: ops.mono,
            fontSize: 11,
            fontWeight: 600,
            color: '#64748B',
            textTransform: 'uppercase',
            letterSpacing: '0.08em',
            px: 1.5
          }}
        >
          or continue with email
        </Typography>
      </Divider>

      <form noValidate autoComplete='on' onSubmit={handleSubmit(onSubmit)}>
        {formError ? <AdminErrorAlert error={formError} darkSurface sx={{ mb: 2.5 }} /> : null}

        <FormControl fullWidth sx={{ mb: 2.25 }}>
          <Controller
            name='email'
            control={control}
            render={({ field: { value, onChange, onBlur } }) => (
              <TextField
                label='Work email'
                type='email'
                value={value}
                onBlur={onBlur}
                onChange={onChange}
                disabled={auth.loading}
                error={Boolean(errors.email)}
                placeholder='name@netqwix.com'
                autoComplete='username'
                sx={fieldSx}
              />
            )}
          />
          {errors.email ? (
            <FormHelperText sx={{ color: '#FDA4AF', mx: 0.5, mt: 0.5 }}>{errors.email.message}</FormHelperText>
          ) : null}
        </FormControl>

        <FormControl fullWidth sx={{ mb: 1 }}>
          <InputLabel
            htmlFor='auth-login-password'
            error={Boolean(errors.password)}
            sx={{ color: '#94A3B8', '&.Mui-focused': { color: '#818CF8' } }}
          >
            Password
          </InputLabel>
          <Controller
            name='password'
            control={control}
            render={({ field: { value, onChange, onBlur } }) => (
              <OutlinedInput
                value={value}
                onBlur={onBlur}
                label='Password'
                placeholder='Enter your password'
                onChange={onChange}
                onKeyUp={e => setCapsLockOn(Boolean(e.getModifierState?.('CapsLock')))}
                disabled={auth.loading}
                id='auth-login-password'
                error={Boolean(errors.password)}
                type={showPassword ? 'text' : 'password'}
                autoComplete='current-password'
                sx={fieldSx}
                endAdornment={
                  <InputAdornment position='end'>
                    <IconButton
                      edge='end'
                      size='small'
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      onMouseDown={e => e.preventDefault()}
                      onClick={() => setShowPassword(v => !v)}
                      sx={{ color: '#94A3B8', '&:hover': { color: '#F8FAFC', bgcolor: 'rgba(255, 255, 255, 0.08)' } }}
                    >
                      <Icon icon={showPassword ? 'mdi:eye-outline' : 'mdi:eye-off-outline'} fontSize={20} />
                    </IconButton>
                  </InputAdornment>
                }
              />
            )}
          />
          {errors.password ? (
            <FormHelperText sx={{ color: '#FDA4AF', mx: 0.5, mt: 0.5 }}>{errors.password.message}</FormHelperText>
          ) : capsLockOn ? (
            <FormHelperText sx={{ color: '#FBBF24', mx: 0.5, mt: 0.5 }}>Caps Lock is on</FormHelperText>
          ) : null}
        </FormControl>

        <Box sx={{ my: 2.25, display: 'flex', alignItems: 'center', flexWrap: 'wrap', justifyContent: 'space-between', gap: 1 }}>
          <FormControlLabel
            label='Keep me signed in (14 days)'
            control={
              <Checkbox
                checked={rememberMe}
                disabled={auth.loading}
                onChange={e => setRememberMe(e.target.checked)}
                size='small'
                sx={{ color: 'rgba(255, 255, 255, 0.3)', '&.Mui-checked': { color: '#6366F1' } }}
              />
            }
            sx={{ '& .MuiFormControlLabel-label': { fontSize: 13, fontWeight: 500, color: '#94A3B8', userSelect: 'none' } }}
          />
          <Typography
            variant='body2'
            component={Link}
            href='/forgot-password'
            sx={{
              color: '#818CF8',
              textDecoration: 'none',
              fontSize: 13,
              fontWeight: 600,
              '&:hover': { color: '#A5B4FC', textDecoration: 'underline' }
            }}
          >
            Forgot password?
          </Typography>
        </Box>

        <Button
          fullWidth
          size='large'
          type='submit'
          variant='contained'
          disabled={auth.loading}
          startIcon={auth.loading ? <CircularProgress size={18} sx={{ color: '#FFFFFF' }} /> : null}
          sx={{
            height: 46,
            background: 'linear-gradient(135deg, #6366F1 0%, #3B82F6 100%)',
            color: '#FFFFFF',
            fontSize: '14px',
            fontWeight: 600,
            letterSpacing: '-0.01em',
            borderRadius: '11px',
            textTransform: 'none',
            boxShadow: '0 6px 18px rgba(99, 102, 241, 0.32)',
            '&:hover': {
              background: 'linear-gradient(135deg, #4F46E5 0%, #2563EB 100%)',
              boxShadow: '0 8px 24px rgba(99, 102, 241, 0.45)'
            },
            '&.Mui-disabled': { background: 'rgba(255, 255, 255, 0.08)', color: 'rgba(255, 255, 255, 0.4)' }
          }}
        >
          {auth.loading ? 'Signing in…' : 'Sign in to console'}
        </Button>

        {showAdminMfaNotice ? (
          <Stack
            direction='row'
            spacing={1}
            alignItems='center'
            sx={{
              mt: 2.5,
              p: 1.5,
              borderRadius: '10px',
              bgcolor: 'rgba(99, 102, 241, 0.08)',
              border: '1px solid rgba(99, 102, 241, 0.2)'
            }}
          >
            <Icon icon='mdi:shield-check-outline' fontSize={18} style={{ color: '#818CF8', flexShrink: 0 }} />
            <Typography sx={{ fontSize: 12, color: '#CBD5E1', lineHeight: 1.45 }}>
              Two-factor authentication is enforced on this environment. You may be prompted for your 6-digit code.
            </Typography>
          </Stack>
        ) : null}
      </form>
    </OpsAuthShell>
  )
}

LoginPage.getLayout = page => <BlankLayout>{page}</BlankLayout>
LoginPage.guestGuard = true

export default LoginPage
