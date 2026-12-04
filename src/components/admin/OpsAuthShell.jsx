import Box from '@mui/material/Box'
import Chip from '@mui/material/Chip'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import Image from 'next/image'
import Icon from 'src/@core/components/icon'
import themeConfig from 'src/configs/themeConfig'
import { ops } from 'src/styles/opsSurface'

const HIGHLIGHTS = [
  {
    icon: 'mdi:shield-lock-outline',
    title: 'Role-Based Access & MFA',
    body: 'Granular permissions, trusted device controls, and audited admin sessions.'
  },
  {
    icon: 'mdi:broadcast',
    title: 'Live Operations Desk',
    body: 'Real-time lessons, alerts, finance ledger, and incident diagnostics in one console.'
  },
  {
    icon: 'mdi:clipboard-check-outline',
    title: 'Full Audit Trail',
    body: 'Every sensitive action is logged with actor, timestamp, and request reference.'
  }
]

function detectEnvLabel() {
  const url = String(process.env.NEXT_PUBLIC_API_BASE_URL || '').toLowerCase()
  if (url.includes('localhost') || url.includes('127.0.0.1')) return { label: 'Local Dev', color: '#F59E0B' }
  if (url.includes('staging') || url.includes('.online')) return { label: 'Staging', color: '#38BDF8' }
  return { label: 'Production', color: '#10B981' }
}

export default function OpsAuthShell({
  eyebrow = 'Admin Console',
  title,
  subtitle,
  children,
  footerNote = 'Invite-only · Protected by role-based access control'
}) {
  const env = detectEnvLabel()

  return (
    <Box
      sx={{
        minHeight: '100dvh',
        display: 'flex',
        flexDirection: { xs: 'column', lg: 'row' },
        bgcolor: '#090D16',
        color: '#F8FAFC',
        position: 'relative',
        overflowX: 'hidden'
      }}
    >
      {/* Subtle ambient background */}
      <Box
        sx={{
          position: 'fixed',
          inset: 0,
          backgroundImage:
            'radial-gradient(ellipse 65% 45% at 15% 15%, rgba(99, 102, 241, 0.14), transparent 70%), radial-gradient(ellipse 55% 45% at 85% 85%, rgba(56, 189, 248, 0.08), transparent 65%)',
          pointerEvents: 'none',
          zIndex: 0
        }}
      />

      {/* Left Enterprise Showcase Pane (Desktop >= lg) */}
      <Box
        sx={{
          display: { xs: 'none', lg: 'flex' },
          flex: '1 1 52%',
          flexDirection: 'column',
          justifyContent: 'space-between',
          p: { lg: 6, xl: 8 },
          position: 'relative',
          zIndex: 1,
          borderRight: '1px solid rgba(255, 255, 255, 0.07)'
        }}
      >
        {/* Brand + Environment */}
        <Stack direction='row' alignItems='center' justifyContent='space-between' spacing={2}>
          <Stack direction='row' alignItems='center' spacing={1.5}>
            <Box
              sx={{
                width: 40,
                height: 40,
                borderRadius: '11px',
                bgcolor: 'rgba(255, 255, 255, 0.06)',
                border: '1px solid rgba(255, 255, 255, 0.12)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                overflow: 'hidden'
              }}
            >
              <Image src='/images/logo.png' alt={themeConfig.templateName} width={28} height={28} />
            </Box>
            <Box>
              <Typography sx={{ fontWeight: 700, fontSize: 17, letterSpacing: '-0.02em', color: '#F8FAFC', lineHeight: 1.2 }}>
                {themeConfig.templateName}
              </Typography>
              <Typography sx={{ fontFamily: ops.mono, fontSize: 10.5, color: '#94A3B8', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
                Operations Console
              </Typography>
            </Box>
          </Stack>

          <Chip
            size='small'
            label={env.label}
            sx={{
              height: 24,
              fontSize: 11,
              fontWeight: 600,
              color: env.color,
              bgcolor: 'rgba(255,255,255,0.04)',
              border: `1px solid ${env.color}44`
            }}
          />
        </Stack>

        {/* Hero Copy + Pillars */}
        <Box sx={{ maxWidth: 500, my: 'auto', py: 5 }}>
          <Typography
            sx={{
              fontFamily: ops.mono,
              fontSize: 11,
              fontWeight: 600,
              color: '#818CF8',
              letterSpacing: '0.1em',
              textTransform: 'uppercase',
              mb: 1.5
            }}
          >
            Enterprise Administration
          </Typography>
          <Typography
            variant='h3'
            sx={{
              fontWeight: 700,
              fontSize: { lg: 34, xl: 38 },
              lineHeight: 1.15,
              letterSpacing: '-0.03em',
              color: '#F8FAFC',
              mb: 2
            }}
          >
            Run NetQwix operations with clarity and control.
          </Typography>
          <Typography sx={{ fontSize: 15, color: '#94A3B8', lineHeight: 1.65, mb: 4.5 }}>
            Unified access to users, live lessons, finance ledger, support queues, content, and system security.
          </Typography>

          <Stack spacing={2.25}>
            {HIGHLIGHTS.map(item => (
              <Stack
                key={item.title}
                direction='row'
                spacing={2}
                alignItems='flex-start'
                sx={{
                  p: 2,
                  borderRadius: '12px',
                  bgcolor: 'rgba(255, 255, 255, 0.025)',
                  border: '1px solid rgba(255, 255, 255, 0.06)'
                }}
              >
                <Box
                  sx={{
                    width: 36,
                    height: 36,
                    borderRadius: '9px',
                    bgcolor: 'rgba(99, 102, 241, 0.14)',
                    border: '1px solid rgba(99, 102, 241, 0.25)',
                    color: '#A5B4FC',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                    mt: 0.25
                  }}
                >
                  <Icon icon={item.icon} fontSize={19} />
                </Box>
                <Box>
                  <Typography sx={{ fontWeight: 600, fontSize: 14, color: '#F1F5F9', mb: 0.35 }}>
                    {item.title}
                  </Typography>
                  <Typography sx={{ fontSize: 13, color: '#94A3B8', lineHeight: 1.5 }}>{item.body}</Typography>
                </Box>
              </Stack>
            ))}
          </Stack>
        </Box>

        {/* Footer */}
        <Typography sx={{ fontSize: 12, color: '#64748B' }}>
          © {new Date().getFullYear()} {themeConfig.templateName}. Internal staff access only.
        </Typography>
      </Box>

      {/* Right Auth Form Pane */}
      <Box
        sx={{
          flex: { xs: '1 1 auto', lg: '1 1 48%' },
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          px: { xs: 2, sm: 4 },
          py: { xs: 4, sm: 6 },
          position: 'relative',
          zIndex: 1
        }}
      >
        {/* Mobile Brand Header (< lg) */}
        <Stack
          direction='row'
          alignItems='center'
          justifyContent='space-between'
          sx={{ display: { xs: 'flex', lg: 'none' }, width: '100%', maxWidth: 440, mb: 3 }}
        >
          <Stack direction='row' alignItems='center' spacing={1.25}>
            <Box
              sx={{
                width: 34,
                height: 34,
                borderRadius: '9px',
                bgcolor: 'rgba(255, 255, 255, 0.06)',
                border: '1px solid rgba(255, 255, 255, 0.12)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <Image src='/images/logo.png' alt={themeConfig.templateName} width={22} height={22} />
            </Box>
            <Typography sx={{ fontWeight: 700, fontSize: 16, color: '#F8FAFC' }}>
              {themeConfig.templateName} Admin
            </Typography>
          </Stack>
          <Chip
            size='small'
            label={env.label}
            sx={{
              height: 22,
              fontSize: 10.5,
              fontWeight: 600,
              color: env.color,
              bgcolor: 'rgba(255,255,255,0.04)',
              border: `1px solid ${env.color}44`
            }}
          />
        </Stack>

        {/* Auth Card */}
        <Box
          sx={{
            width: '100%',
            maxWidth: 440,
            p: { xs: 3, sm: 4.5 },
            borderRadius: '16px',
            bgcolor: 'rgba(15, 23, 42, 0.72)',
            border: '1px solid rgba(255, 255, 255, 0.09)',
            backdropFilter: 'blur(18px)',
            boxShadow: '0 24px 48px -12px rgba(0, 0, 0, 0.55)'
          }}
        >
          <Typography
            sx={{
              fontFamily: ops.mono,
              fontSize: 11,
              fontWeight: 600,
              color: '#818CF8',
              letterSpacing: '0.1em',
              textTransform: 'uppercase',
              mb: 1
            }}
          >
            {eyebrow}
          </Typography>
          <Typography
            variant='h5'
            sx={{
              fontWeight: 700,
              fontSize: { xs: 22, sm: 25 },
              letterSpacing: '-0.02em',
              color: '#F8FAFC',
              mb: 1
            }}
          >
            {title}
          </Typography>
          {subtitle ? (
            <Typography sx={{ fontSize: 13.5, color: '#94A3B8', lineHeight: 1.6, mb: 3 }}>{subtitle}</Typography>
          ) : null}

          {children}
        </Box>

        {footerNote ? (
          <Stack
            direction='row'
            spacing={0.75}
            alignItems='center'
            sx={{ mt: 2.5, color: '#64748B', maxWidth: 440, textAlign: 'center' }}
          >
            <Icon icon='mdi:lock-outline' fontSize={14} />
            <Typography sx={{ fontSize: 12, color: 'inherit' }}>{footerNote}</Typography>
          </Stack>
        ) : null}
      </Box>
    </Box>
  )
}
