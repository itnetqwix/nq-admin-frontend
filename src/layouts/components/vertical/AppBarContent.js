import { useEffect, useState } from 'react'
import { useRouter } from 'next/router'
import Box from '@mui/material/Box'
import IconButton from '@mui/material/IconButton'
import Tooltip from '@mui/material/Tooltip'
import Typography from '@mui/material/Typography'
import Icon from 'src/@core/components/icon'
import ModeToggler from 'src/@core/layouts/components/shared-components/ModeToggler'
import UserDropdown from 'src/@core/layouts/components/shared-components/UserDropdown'
import AdminCommandPalette from 'src/layouts/components/AdminCommandPalette'
import AdminEnvBanner from 'src/layouts/components/AdminEnvBanner'
import AlertBell from 'src/components/admin/AlertBell'
import { useAdminRealtime } from 'src/context/AdminRealtimeContext'
import { findWorkspaceForPath } from 'src/navigation/workspaces'
import { eyebrowForPath } from 'src/styles/opsPageEyebrows'

const AppBarContent = props => {
  const { hidden, settings, saveSettings, toggleNavVisibility } = props
  const router = useRouter()
  const [paletteOpen, setPaletteOpen] = useState(false)
  const { socketConnected } = useAdminRealtime()

  useEffect(() => {
    const onKey = e => {
      if ((e.metaKey || e.ctrlKey) && String(e.key).toLowerCase() === 'k') {
        e.preventDefault()
        setPaletteOpen(true)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const pathname = router.pathname || ''
  const cleanPath = pathname.length > 1 && pathname.endsWith('/') ? pathname.slice(0, -1) : pathname
  const ws = findWorkspaceForPath(cleanPath)
  const activeTab = ws?.tabs?.find(t => t.path === cleanPath)
  const contextLabel = ws
    ? activeTab
      ? `${ws.title} / ${activeTab.label}`
      : ws.title
    : eyebrowForPath(cleanPath) || 'Command Center'

  return (
    <Box
      sx={{
        width: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: { xs: 1, sm: 2 },
        minWidth: 0
      }}
    >
      {/* Left: Mobile Menu + Breadcrumb Context + Global Search Trigger */}
      <Box
        className='actions-left'
        sx={{ display: 'flex', alignItems: 'center', gap: { xs: 1, sm: 1.5 }, minWidth: 0, flex: 1 }}
      >
        {hidden ? (
          <Tooltip title='Open navigation' arrow>
            <IconButton
              color='inherit'
              onClick={toggleNavVisibility}
              aria-label='Open navigation menu'
              sx={{
                width: 38,
                height: 38,
                flexShrink: 0,
                borderRadius: '9px',
                border: theme =>
                  `1px solid ${theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.08)'}`,
                bgcolor: theme =>
                  theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.04)' : 'rgba(0, 0, 0, 0.02)',
                color: 'text.primary'
              }}
            >
              <Icon icon='mdi:menu' fontSize={21} />
            </IconButton>
          </Tooltip>
        ) : null}

        {/* Global Command Search */}
        <Box
          component='button'
          type='button'
          onClick={() => setPaletteOpen(true)}
          aria-label='Search commands, users, and pages'
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1.25,
            px: { xs: 1.25, sm: 1.75 },
            height: 38,
            width: { xs: 38, sm: 220, md: 270 },
            justifyContent: { xs: 'center', sm: 'flex-start' },
            flexShrink: 0,
            border: theme =>
              `1px solid ${theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.09)'}`,
            borderRadius: '9px',
            bgcolor: theme =>
              theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.04)' : 'rgba(0, 0, 0, 0.02)',
            color: 'text.secondary',
            cursor: 'pointer',
            transition: 'all 0.18s ease',
            outline: 'none',
            '&:hover': {
              borderColor: 'rgba(99, 102, 241, 0.45)',
              bgcolor: theme =>
                theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.07)' : 'rgba(0, 0, 0, 0.04)',
              color: 'text.primary'
            }
          }}
        >
          <Icon icon='mdi:magnify' fontSize={18} style={{ flexShrink: 0 }} />
          <Typography
            variant='body2'
            sx={{
              display: { xs: 'none', sm: 'inline-block' },
              color: 'inherit',
              fontSize: '0.8125rem',
              flex: 1,
              textAlign: 'left',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis'
            }}
          >
            Search users, pages…
          </Typography>
          <Box
            sx={{
              display: { xs: 'none', sm: 'inline-flex' },
              alignItems: 'center',
              px: 0.75,
              py: 0.2,
              borderRadius: '5px',
              bgcolor: theme =>
                theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.06)',
              fontFamily: 'monospace',
              fontSize: '0.6875rem',
              fontWeight: 600,
              color: 'text.secondary'
            }}
          >
            ⌘K
          </Box>
        </Box>

        {/* Context breadcrumb pill (lg+) */}
        <Box
          sx={{
            display: { xs: 'none', lg: 'flex' },
            alignItems: 'center',
            gap: 0.75,
            minWidth: 0,
            px: 1.5,
            py: 0.5,
            borderRadius: '8px',
            bgcolor: theme =>
              theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.03)' : 'rgba(15, 23, 42, 0.035)'
          }}
        >
          <Typography
            variant='caption'
            noWrap
            sx={{ fontSize: '0.75rem', fontWeight: 500, color: 'text.secondary', letterSpacing: '0.01em' }}
          >
            {contextLabel}
          </Typography>
        </Box>

        <AdminCommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
      </Box>

      {/* Right: Realtime dot + Env pill + Alerts + Settings + Theme + User Menu */}
      <Box
        className='actions-right'
        sx={{ display: 'flex', alignItems: 'center', gap: { xs: 0.5, sm: 1 }, flexShrink: 0 }}
      >
        <Tooltip
          title={
            socketConnected
              ? 'Realtime connection active — live updates enabled'
              : 'Realtime reconnecting — polling fallback active'
          }
          arrow
        >
          <Box
            sx={{
              display: { xs: 'none', md: 'flex' },
              alignItems: 'center',
              gap: 0.85,
              px: 1.5,
              height: 28,
              borderRadius: '9999px',
              border: `1px solid ${socketConnected ? 'rgba(16, 185, 129, 0.3)' : 'rgba(245, 158, 11, 0.3)'}`,
              bgcolor: socketConnected ? 'rgba(16, 185, 129, 0.09)' : 'rgba(245, 158, 11, 0.09)',
              cursor: 'default'
            }}
          >
            <Box
              sx={{
                width: 7,
                height: 7,
                borderRadius: '50%',
                bgcolor: socketConnected ? '#10B981' : '#F59E0B',
                boxShadow: socketConnected ? '0 0 8px #10B981' : '0 0 6px #F59E0B'
              }}
            />
            <Typography
              sx={{
                fontSize: '0.72rem',
                fontWeight: 600,
                color: socketConnected ? '#10B981' : '#F59E0B',
                lineHeight: 1
              }}
            >
              {socketConnected ? 'Live' : 'Polling'}
            </Typography>
          </Box>
        </Tooltip>

        <Box sx={{ display: { xs: 'none', sm: 'inline-flex' } }}>
          <AdminEnvBanner />
        </Box>

        <AlertBell />

        <Tooltip title='Settings & security' arrow>
          <IconButton
            color='inherit'
            aria-label='Open settings'
            onClick={() => void router.push('/apps/settings')}
            sx={{
              display: { xs: 'none', sm: 'inline-flex' },
              color: cleanPath === '/apps/settings' ? 'primary.main' : 'text.secondary'
            }}
          >
            <Icon icon='mdi:cog-outline' fontSize={21} />
          </IconButton>
        </Tooltip>

        <ModeToggler settings={settings} saveSettings={saveSettings} />
        <UserDropdown settings={settings} />
      </Box>
    </Box>
  )
}

export default AppBarContent
