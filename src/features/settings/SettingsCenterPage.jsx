import { useCallback, useContext, useEffect, useState } from 'react'
import { useRouter } from 'next/router'
import Link from 'next/link'
import toast from 'react-hot-toast'
import Icon from 'src/@core/components/icon'
import { useSettings } from 'src/@core/hooks/useSettings'
import { useThemeMode } from 'src/design-system/theme/ThemeProvider'
import { useAuth } from 'src/hooks/useAuth'
import { AbilityContext } from 'src/layouts/components/acl/Can'
import AdminPageShell from 'src/layouts/components/AdminPageShell'
import AdminTabs from 'src/components/admin/AdminTabs'
import AdminErrorAlert from 'src/components/admin/AdminErrorAlert'
import { effectiveAdminPermissions } from 'src/configs/adminRoleMatrix'
import { Avatar, Box, Button, Card, CardContent, Chip, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle, Divider, FormControl, FormControlLabel, Grid, InputLabel, MenuItem, Select, Skeleton, Stack, Switch, TextField, Typography } from 'src/components/ui/muiBridge'
import {
  disableTwoFactor,
  getTwoFactorStatus,
  listActiveSessions,
  listTrustedDevices,
  revokeActiveSession,
  revokeOtherActiveSessions,
  revokeTrustedDevice
} from 'src/services/accountSecurityApi'
import { putAdminPreferences } from 'src/services/adminLogsApi'
import { friendlyErrorMessage } from 'src/utils/userFriendlyError'

const SECTIONS = [
  { value: 'security', label: 'Access & security', icon: 'mdi:shield-lock-outline' },
  { value: 'devices', label: 'Trusted devices & sessions', icon: 'mdi:devices' },
  { value: 'appearance', label: 'Appearance & preferences', icon: 'mdi:palette-outline' }
]

function formatWhen(value) {
  if (!value) return 'Unknown'
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return 'Unknown'
  return d.toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })
}

function getInitials(name, email) {
  const src = String(name || email || 'AD').trim()
  const parts = src.split(/\s+/).filter(Boolean)
  if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase()
  return src.slice(0, 2).toUpperCase()
}

export default function SettingsCenterPage() {
  const router = useRouter()
  const { user } = useAuth()
  const { settings, saveSettings } = useSettings()
  const { preference: themePreference, setPreference: setThemePreference } = useThemeMode()
  const ability = useContext(AbilityContext)

  const sectionParam = String(router.query.section || '')
  const activeSection = SECTIONS.some(s => s.value === sectionParam) ? sectionParam : 'security'

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [twoFa, setTwoFa] = useState(null)
  const [sessions, setSessions] = useState([])
  const [trustedDevices, setTrustedDevices] = useState([])
  const [busyId, setBusyId] = useState(null)
  const [confirmDisable2fa, setConfirmDisable2fa] = useState(false)
  const [disableCode, setDisableCode] = useState('')
  const [confirmRevokeOthers, setConfirmRevokeOthers] = useState(false)
  const [savingPrefs, setSavingPrefs] = useState(false)

  const loadSecurityData = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const [statusRes, sessionsRes, trustedRes] = await Promise.all([
        getTwoFactorStatus(),
        listActiveSessions(),
        listTrustedDevices()
      ])
      setTwoFa(statusRes || { enabled: false, method: null, trustedDeviceCount: 0 })
      setSessions(sessionsRes)
      setTrustedDevices(trustedRes)
    } catch (err) {
      setError(err)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadSecurityData()
  }, [loadSecurityData])

  const setSection = next => {
    void router.replace({ pathname: '/apps/settings', query: { section: next } }, undefined, { shallow: true })
  }

  // Only an authenticator app has a code to type. For email/SMS the API takes none (and if an
  // authenticator secret is still on file it says so), hence optional rather than hidden.
  const codeRequired = !twoFa?.method || twoFa.method === 'totp'

  const closeDisable2fa = () => {
    setConfirmDisable2fa(false)
    setDisableCode('')
  }

  const handleDisable2fa = async () => {
    const code = disableCode.trim()
    if (codeRequired && !code) return
    setBusyId('disable-2fa')
    try {
      await disableTwoFactor(code ? { code } : {})
      closeDisable2fa()
      toast.success('Two-factor authentication disabled.')
      await loadSecurityData()
    } catch (err) {
      toast.error(friendlyErrorMessage(err, 'Could not disable two-factor authentication.'))
    } finally {
      setBusyId(null)
    }
  }

  const handleRevokeSession = async sessionId => {
    setBusyId(`session:${sessionId}`)
    try {
      await revokeActiveSession(sessionId)
      toast.success('Session signed out.')
      setSessions(prev => prev.filter(s => String(s.id || s._id || s.publicId) !== String(sessionId)))
    } catch (err) {
      toast.error(friendlyErrorMessage(err, 'Could not revoke that session.'))
    } finally {
      setBusyId(null)
    }
  }

  const handleRevokeOthers = async () => {
    setConfirmRevokeOthers(false)
    setBusyId('revoke-others')
    try {
      const res = await revokeOtherActiveSessions()
      const count = Number(res?.revokedCount ?? 0)
      toast.success(count > 0 ? `Signed out ${count} other session${count === 1 ? '' : 's'}.` : 'No other active sessions found.')
      await loadSecurityData()
    } catch (err) {
      toast.error(friendlyErrorMessage(err, 'Could not sign out other sessions.'))
    } finally {
      setBusyId(null)
    }
  }

  const handleRevokeTrusted = async id => {
    setBusyId(`trusted:${id}`)
    try {
      await revokeTrustedDevice(id)
      toast.success('Device removed from trusted list.')
      setTrustedDevices(prev => prev.filter(d => String(d.id) !== String(id)))
      setTwoFa(prev =>
        prev ? { ...prev, trustedDeviceCount: Math.max(0, Number(prev.trustedDeviceCount || 1) - 1) } : prev
      )
    } catch (err) {
      toast.error(friendlyErrorMessage(err, 'Could not remove trusted device.'))
    } finally {
      setBusyId(null)
    }
  }

  const handlePreferenceChange = async patch => {
    const { mode, ...layoutPatch } = patch
    if (mode) setThemePreference(mode)
    if (!Object.keys(layoutPatch).length) return // theme is stored on this device only
    const nextSettings = { ...settings, ...layoutPatch }
    saveSettings(nextSettings)
    setSavingPrefs(true)
    try {
      await putAdminPreferences({
        nav_collapsed: Boolean(nextSettings.navCollapsed),
        content_width: nextSettings.contentWidth,
        toast_position: nextSettings.toastPosition
      })
      toast.success('Preferences saved.')
    } catch {
      // Local theme change already applied; avoid noisy error if backend prefs key isn't enabled yet.
    } finally {
      setSavingPrefs(false)
    }
  }

  const displayName = user?.fullname || user?.name || 'Administrator'
  const displayEmail = user?.email || '—'
  const adminRole = user?.extraInfo?.admin_role || user?.account_type || 'SuperAdmin'
  const effectivePerms = effectiveAdminPermissions(user)
  const enabledPermCount = effectivePerms ? Object.values(effectivePerms).filter(Boolean).length : null
  const canManageRoles = ability?.can?.('read', 'admin-nav-admin-settings')
  const canManageFlags = ability?.can?.('read', 'admin-nav-feature-flags')

  return (
    <AdminPageShell
      eyebrow='Settings · Enterprise'
      title='Account, security & preferences'
      subtitle='Manage your admin access, two-factor authentication, trusted devices, active sessions, and console appearance.'
      icon='mdi:tune-variant'
      bare
      actions={
        <Stack direction='row' spacing={1} flexWrap='wrap'>
          {canManageRoles ? (
            <Button
              component={Link}
              href='/apps/admin-roles'
              size='small'
              variant='outlined'
              startIcon={<Icon icon='mdi:account-key-outline' fontSize={17} />}
            >
              Admin roles & RBAC
            </Button>
          ) : null}
          {canManageFlags ? (
            <Button
              component={Link}
              href='/apps/feature-flags'
              size='small'
              variant='outlined'
              startIcon={<Icon icon='mdi:flag-variant-outline' fontSize={17} />}
            >
              Feature flags
            </Button>
          ) : null}
        </Stack>
      }
    >
      <AdminTabs value={activeSection} onChange={setSection} tabs={SECTIONS} />

      {error ? <AdminErrorAlert error={error} onRetry={loadSecurityData} sx={{ mb: 2.5 }} /> : null}

      {/* SECTION 1: ACCESS & SECURITY */}
      {activeSection === 'security' ? (
        <Grid container spacing={2.5}>
          <Grid item xs={12} md={5}>
            <Card elevation={0} sx={{ borderRadius: '14px', border: t => `1px solid ${t.palette.divider}`, height: '100%' }}>
              <CardContent sx={{ p: { xs: 2.5, sm: 3 } }}>
                <Typography variant='subtitle1' sx={{ fontWeight: 700, mb: 2 }}>
                  Admin identity & RBAC scope
                </Typography>
                <Stack direction='row' spacing={2} alignItems='center' sx={{ mb: 2.5 }}>
                  <Avatar
                    src={user?.profile_picture || undefined}
                    sx={{
                      width: 52,
                      height: 52,
                      fontWeight: 700,
                      bgcolor: 'var(--nq-selected)',
                      color: 'var(--nq-link)'
                    }}
                  >
                    {getInitials(displayName, displayEmail)}
                  </Avatar>
                  <Box sx={{ minWidth: 0 }}>
                    <Typography sx={{ fontWeight: 600, fontSize: 16 }} noWrap>
                      {displayName}
                    </Typography>
                    <Typography variant='body2' color='text.secondary' noWrap>
                      {displayEmail}
                    </Typography>
                  </Box>
                </Stack>

                <Stack spacing={1.5} divider={<Divider />}>
                  <Stack direction='row' justifyContent='space-between' alignItems='center'>
                    <Typography variant='body2' color='text.secondary'>
                      Assigned role
                    </Typography>
                    <Chip size='small' label={adminRole} color='primary' variant='outlined' sx={{ fontWeight: 600 }} />
                  </Stack>
                  <Stack direction='row' justifyContent='space-between' alignItems='center'>
                    <Typography variant='body2' color='text.secondary'>
                      Permission scope
                    </Typography>
                    <Typography variant='body2' sx={{ fontWeight: 600 }}>
                      {enabledPermCount === null ? 'Unrestricted (Full access)' : `${enabledPermCount} permissions enabled`}
                    </Typography>
                  </Stack>
                  <Stack direction='row' justifyContent='space-between' alignItems='center'>
                    <Typography variant='body2' color='text.secondary'>
                      Active sessions
                    </Typography>
                    <Typography variant='body2' sx={{ fontWeight: 600 }}>
                      {loading ? '—' : sessions.length}
                    </Typography>
                  </Stack>
                </Stack>

                {canManageRoles ? (
                  <Button
                    component={Link}
                    href='/apps/admin-roles'
                    fullWidth
                    variant='outlined'
                    sx={{ mt: 2.5 }}
                    startIcon={<Icon icon='mdi:shield-account-outline' fontSize={18} />}
                  >
                    Manage team roles & permissions
                  </Button>
                ) : null}
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} md={7}>
            <Card elevation={0} sx={{ borderRadius: '14px', border: t => `1px solid ${t.palette.divider}`, height: '100%' }}>
              <CardContent sx={{ p: { xs: 2.5, sm: 3 } }}>
                <Stack direction='row' justifyContent='space-between' alignItems='center' spacing={1} sx={{ mb: 1.5 }}>
                  <Typography variant='subtitle1' sx={{ fontWeight: 700 }}>
                    Two-factor authentication (2FA)
                  </Typography>
                  {loading ? (
                    <Skeleton width={88} height={24} />
                  ) : (
                    <Chip
                      size='small'
                      label={twoFa?.enabled ? `Enabled (${String(twoFa.method || 'totp').toUpperCase()})` : 'Not enabled'}
                      color={twoFa?.enabled ? 'success' : 'warning'}
                      sx={{ fontWeight: 600 }}
                    />
                  )}
                </Stack>

                <Typography variant='body2' color='text.secondary' sx={{ mb: 2.5, lineHeight: 1.6 }}>
                  Protect your admin account with an authenticator app (Google Authenticator, 1Password, Authy) and backup
                  recovery codes.
                </Typography>

                {loading ? (
                  <Skeleton height={80} />
                ) : (
                  <Stack spacing={1.25} sx={{ mb: 3 }}>
                    <Stack direction='row' justifyContent='space-between'>
                      <Typography variant='body2' color='text.secondary'>
                        Last verified
                      </Typography>
                      <Typography variant='body2' sx={{ fontWeight: 500 }}>
                        {twoFa?.lastVerifiedAt ? formatWhen(twoFa.lastVerifiedAt) : 'Never'}
                      </Typography>
                    </Stack>
                    <Stack direction='row' justifyContent='space-between'>
                      <Typography variant='body2' color='text.secondary'>
                        Trusted devices
                      </Typography>
                      <Typography variant='body2' sx={{ fontWeight: 500 }}>
                        {twoFa?.trustedDeviceCount ?? trustedDevices.length}
                      </Typography>
                    </Stack>
                  </Stack>
                )}

                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.25} flexWrap='wrap'>
                  <Button
                    component={Link}
                    href='/mfa-enroll'
                    variant='contained'
                    startIcon={<Icon icon='mdi:qrcode-scan' fontSize={18} />}
                  >
                    {twoFa?.enabled ? 'Reconfigure authenticator' : 'Set up authenticator app'}
                  </Button>
                  {twoFa?.enabled ? (
                    <Button
                      variant='outlined'
                      color='error'
                      disabled={busyId === 'disable-2fa'}
                      onClick={() => setConfirmDisable2fa(true)}
                    >
                      Disable 2FA
                    </Button>
                  ) : null}
                  <Button component={Link} href='/forgot-password' variant='text' color='inherit'>
                    Reset password
                  </Button>
                </Stack>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      ) : null}

      {/* SECTION 2: TRUSTED DEVICES & ACTIVE SESSIONS */}
      {activeSection === 'devices' ? (
        <Stack spacing={2.5}>
          <Card elevation={0} sx={{ borderRadius: '14px', border: t => `1px solid ${t.palette.divider}` }}>
            <CardContent sx={{ p: { xs: 2.5, sm: 3 } }}>
              <Stack
                direction={{ xs: 'column', sm: 'row' }}
                justifyContent='space-between'
                alignItems={{ xs: 'flex-start', sm: 'center' }}
                spacing={1.5}
                sx={{ mb: 2 }}
              >
                <Box>
                  <Typography variant='subtitle1' sx={{ fontWeight: 700 }}>
                    Active sessions ({sessions.length})
                  </Typography>
                  <Typography variant='body2' color='text.secondary'>
                    Devices currently signed in to your admin account. Revoke any session you don&apos;t recognize.
                  </Typography>
                </Box>
                <Stack direction='row' spacing={1}>
                  <Button size='small' variant='outlined' onClick={loadSecurityData} disabled={loading}>
                    Refresh
                  </Button>
                  {sessions.length > 1 && sessions.some(s => s.isCurrent) ? (
                    <Button
                      size='small'
                      variant='outlined'
                      color='error'
                      disabled={busyId === 'revoke-others'}
                      onClick={() => setConfirmRevokeOthers(true)}
                    >
                      Sign out other devices
                    </Button>
                  ) : null}
                </Stack>
              </Stack>

              {loading ? (
                <Stack spacing={1.5}>
                  <Skeleton height={64} />
                  <Skeleton height={64} />
                </Stack>
              ) : sessions.length === 0 ? (
                <Typography variant='body2' color='text.secondary' sx={{ py: 2 }}>
                  No active session records were returned for this account.
                </Typography>
              ) : (
                <Stack spacing={1.25}>
                  {sessions.map(s => {
                    const sid = String(s.id || s._id || s.publicId || '')
                    const label = s.deviceLabel || [s.browser, s.os].filter(Boolean).join(' on ') || s.platform || 'Web browser'
                    return (
                      <Stack
                        key={sid || label}
                        direction={{ xs: 'column', sm: 'row' }}
                        justifyContent='space-between'
                        alignItems={{ xs: 'flex-start', sm: 'center' }}
                        spacing={1.5}
                        sx={{
                          p: 2,
                          borderRadius: '10px',
                          border: t => `1px solid ${t.palette.divider}`
                        }}
                      >
                        <Stack direction='row' spacing={1.5} alignItems='flex-start' sx={{ minWidth: 0 }}>
                          <Icon icon='mdi:laptop' fontSize={22} style={{ marginTop: 2, flexShrink: 0 }} />
                          <Box sx={{ minWidth: 0 }}>
                            <Stack direction='row' spacing={1} alignItems='center' flexWrap='wrap'>
                              <Typography sx={{ fontWeight: 600, fontSize: 14 }}>{label}</Typography>
                              {s.isCurrent ? <Chip size='small' label='Current' color='success' sx={{ height: 20 }} /> : null}
                              {s.trusted ? <Chip size='small' label='Trusted' color='info' variant='outlined' sx={{ height: 20 }} /> : null}
                            </Stack>
                            <Typography variant='caption' color='text.secondary' sx={{ display: 'block', mt: 0.25 }}>
                              {[s.ipAddress, s.country, s.lastUsedAt ? `Last active ${formatWhen(s.lastUsedAt)}` : null]
                                .filter(Boolean)
                                .join(' · ')}
                            </Typography>
                          </Box>
                        </Stack>

                        {!s.isCurrent && sid ? (
                          <Button
                            size='small'
                            variant='outlined'
                            color='error'
                            disabled={busyId === `session:${sid}`}
                            onClick={() => void handleRevokeSession(sid)}
                          >
                            Revoke
                          </Button>
                        ) : null}
                      </Stack>
                    )
                  })}
                </Stack>
              )}
            </CardContent>
          </Card>

          <Card elevation={0} sx={{ borderRadius: '14px', border: t => `1px solid ${t.palette.divider}` }}>
            <CardContent sx={{ p: { xs: 2.5, sm: 3 } }}>
              <Typography variant='subtitle1' sx={{ fontWeight: 700, mb: 0.5 }}>
                Trusted devices ({trustedDevices.length})
              </Typography>
              <Typography variant='body2' color='text.secondary' sx={{ mb: 2 }}>
                Sessions marked as trusted after a verification code. Trust does not skip the authenticator code at sign-in; to sign a device out, revoke its session above.
              </Typography>

              {loading ? (
                <Skeleton height={64} />
              ) : trustedDevices.length === 0 ? (
                <Typography variant='body2' color='text.secondary' sx={{ py: 1.5 }}>
                  No trusted devices registered yet.
                </Typography>
              ) : (
                <Stack spacing={1.25}>
                  {trustedDevices.map(d => (
                    <Stack
                      key={d.id}
                      direction={{ xs: 'column', sm: 'row' }}
                      justifyContent='space-between'
                      alignItems={{ xs: 'flex-start', sm: 'center' }}
                      spacing={1.5}
                      sx={{ p: 2, borderRadius: '10px', border: t => `1px solid ${t.palette.divider}` }}
                    >
                      <Box>
                        <Stack direction='row' spacing={1} alignItems='center'>
                          <Typography sx={{ fontWeight: 600, fontSize: 14 }}>{d.label || 'Trusted device'}</Typography>
                          {d.current ? <Chip size='small' label='This device' color='success' sx={{ height: 20 }} /> : null}
                        </Stack>
                        <Typography variant='caption' color='text.secondary'>
                          {[d.location, d.lastSeenAt ? `Last seen ${formatWhen(d.lastSeenAt)}` : null]
                            .filter(Boolean)
                            .join(' · ')}
                        </Typography>
                      </Box>
                      <Button
                        size='small'
                        variant='outlined'
                        color='warning'
                        disabled={busyId === `trusted:${d.id}`}
                        onClick={() => void handleRevokeTrusted(d.id)}
                      >
                        Remove trust
                      </Button>
                    </Stack>
                  ))}
                </Stack>
              )}
            </CardContent>
          </Card>
        </Stack>
      ) : null}

      {/* SECTION 3: APPEARANCE & PREFERENCES */}
      {activeSection === 'appearance' ? (
        <Card elevation={0} sx={{ borderRadius: '14px', border: t => `1px solid ${t.palette.divider}` }}>
          <CardContent sx={{ p: { xs: 2.5, sm: 3 } }}>
            <Typography variant='subtitle1' sx={{ fontWeight: 700, mb: 0.5 }}>
              Console appearance & layout
            </Typography>
            <Typography variant='body2' color='text.secondary' sx={{ mb: 3 }}>
              Customize how NetQwix Admin looks and behaves for your account. Changes apply immediately.
            </Typography>

            <Grid container spacing={3}>
              <Grid item xs={12} sm={6} md={4}>
                <FormControl fullWidth size='small'>
                  <InputLabel id='pref-theme-mode'>Color theme</InputLabel>
                  <Select
                    labelId='pref-theme-mode'
                    label='Color theme'
                    value={themePreference}
                    disabled={savingPrefs}
                    onChange={e => void handlePreferenceChange({ mode: e.target.value })}
                  >
                    <MenuItem value='system'>System (match my device)</MenuItem>
                    <MenuItem value='light'>Light</MenuItem>
                    <MenuItem value='dark'>Dark</MenuItem>
                  </Select>
                </FormControl>
              </Grid>

              <Grid item xs={12} sm={6} md={4}>
                <FormControl fullWidth size='small'>
                  <InputLabel id='pref-content-width'>Workspace width</InputLabel>
                  <Select
                    labelId='pref-content-width'
                    label='Workspace width'
                    value={settings.contentWidth || 'boxed'}
                    disabled={savingPrefs}
                    onChange={e => void handlePreferenceChange({ contentWidth: e.target.value })}
                  >
                    <MenuItem value='boxed'>Centered (Max 1680px)</MenuItem>
                    <MenuItem value='full'>Full width</MenuItem>
                  </Select>
                </FormControl>
              </Grid>

              <Grid item xs={12} sm={6} md={4}>
                <FormControl fullWidth size='small'>
                  <InputLabel id='pref-toast-pos'>Notification position</InputLabel>
                  <Select
                    labelId='pref-toast-pos'
                    label='Notification position'
                    value={settings.toastPosition || 'top-right'}
                    disabled={savingPrefs}
                    onChange={e => void handlePreferenceChange({ toastPosition: e.target.value })}
                  >
                    <MenuItem value='top-right'>Top right</MenuItem>
                    <MenuItem value='top-center'>Top center</MenuItem>
                    <MenuItem value='bottom-right'>Bottom right</MenuItem>
                  </Select>
                </FormControl>
              </Grid>

              <Grid item xs={12}>
                <Divider sx={{ my: 0.5 }} />
                <FormControlLabel
                  sx={{ mt: 1 }}
                  control={
                    <Switch
                      checked={Boolean(settings.navCollapsed)}
                      disabled={savingPrefs}
                      onChange={e => void handlePreferenceChange({ navCollapsed: e.target.checked })}
                    />
                  }
                  label='Compact sidebar by default on desktop'
                />
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      ) : null}

      {/* Confirmation Dialogs */}
      <Dialog open={confirmDisable2fa} onClose={closeDisable2fa} maxWidth='xs' fullWidth>
        <DialogTitle>Disable two-factor authentication?</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Your account will be less protected without 2FA. If your environment enforces MFA for admins, you will be
            prompted to enroll again on your next sign-in.
          </DialogContentText>
          <TextField
            autoFocus
            fullWidth
            size='small'
            sx={{ mt: 2 }}
            label={codeRequired ? 'Authenticator or recovery code' : 'Authenticator or recovery code (if you have one)'}
            value={disableCode}
            onChange={e => setDisableCode(e.target.value.replace(/\s/g, ''))}
            inputProps={{ autoComplete: 'one-time-code' }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={closeDisable2fa}>Cancel</Button>
          <Button
            color='error'
            variant='contained'
            disabled={(codeRequired && !disableCode.trim()) || busyId === 'disable-2fa'}
            onClick={() => void handleDisable2fa()}
          >
            Disable 2FA
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog open={confirmRevokeOthers} onClose={() => setConfirmRevokeOthers(false)} maxWidth='xs' fullWidth>
        <DialogTitle>Sign out all other devices?</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Every other active browser or device signed in to your account will be signed out immediately. Your current
            session will stay active.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirmRevokeOthers(false)}>Cancel</Button>
          <Button color='error' variant='contained' onClick={() => void handleRevokeOthers()}>
            Sign out others
          </Button>
        </DialogActions>
      </Dialog>
    </AdminPageShell>
  )
}
