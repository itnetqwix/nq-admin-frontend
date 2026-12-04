import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import Paper from '@mui/material/Paper'
import Stack from '@mui/material/Stack'
import Divider from '@mui/material/Divider'
import { useRouter } from 'next/router'
import Icon from 'src/@core/components/icon'
import { AdminLoadingState } from 'src/components/admin/AdminLoadingState'
import { ops } from 'src/styles/opsSurface'
import { eyebrowForPath } from 'src/styles/opsPageEyebrows'

/**
 * Ops Surface page chrome — mono eyebrow, optional icon, soft accent.
 */
export default function AdminPageShell({
  title,
  subtitle,
  eyebrow,
  icon,
  actions,
  action,
  children,
  contentSx = {},
  loading = false,
  loadingMessage = 'Loading…',
  bare = false
}) {
  const router = useRouter()
  const resolvedEyebrow = eyebrow ?? eyebrowForPath(router.pathname)
  const headerActions = actions ?? action

  const header = (
    <Stack
      direction={{ xs: 'column', sm: 'row' }}
      spacing={2}
      alignItems={{ sm: 'flex-start' }}
      justifyContent='space-between'
      sx={{ mb: 3 }}
    >
      <Box sx={{ minWidth: 0, display: 'flex', gap: 1.75, alignItems: 'flex-start' }}>
        {icon ? (
          <Box
            sx={{
              width: 44,
              height: 44,
              borderRadius: ops.radiusMd,
              bgcolor: ops.softMint,
              color: ops.live,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
              boxShadow: ops.shadowCard
            }}
          >
            <Icon icon={icon} fontSize={22} />
          </Box>
        ) : null}
        <Box sx={{ minWidth: 0 }}>
          {resolvedEyebrow ? (
            <Typography
              sx={{
                fontFamily: ops.mono,
                fontSize: 11,
                color: ops.mute,
                textTransform: 'uppercase',
                letterSpacing: '0.08em',
                mb: 0.75
              }}
            >
              {resolvedEyebrow}
            </Typography>
          ) : null}
          <Box
            sx={{
              fontWeight: 600,
              letterSpacing: '-0.96px',
              color: 'text.primary',
              lineHeight: 1.25,
              fontSize: { xs: 22, md: 24 }
            }}
          >
            {title}
          </Box>
          {subtitle ? (
            <Typography
              variant='body2'
              sx={{ mt: 0.75, maxWidth: 720, lineHeight: 1.65, color: 'text.secondary' }}
            >
              {subtitle}
            </Typography>
          ) : null}
        </Box>
      </Box>
      {headerActions ? (
        <Box
          sx={{
            flexShrink: 0,
            display: 'flex',
            flexWrap: 'wrap',
            gap: 1,
            alignItems: 'center',
            justifyContent: { xs: 'flex-start', sm: 'flex-end' },
            width: { xs: '100%', sm: 'auto' },
            maxWidth: { xs: '100%', sm: '58%', md: '52%' },
            '& .MuiButton-root, & .MuiChip-root': {
              maxWidth: '100%'
            }
          }}
        >
          {headerActions}
        </Box>
      ) : null}
    </Stack>
  )

  if (bare) {
    return (
      <Box sx={{ width: '100%', maxWidth: 1680, minWidth: 0, mx: 'auto', pb: { xs: 3, sm: 4 }, overflowX: 'clip' }}>
        {header}
        {loading ? <AdminLoadingState message={loadingMessage} minHeight={280} /> : children}
      </Box>
    )
  }

  return (
    <Box sx={{ width: '100%', maxWidth: 1680, minWidth: 0, mx: 'auto', pb: { xs: 3, sm: 4 }, overflowX: 'clip' }}>
      {header}
      <Paper
        elevation={0}
        sx={{
          borderRadius: `${ops.radiusLg}`,
          border: theme => `1px solid ${theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.06)'}`,
          overflowX: 'auto',
          overflowY: 'visible',
          WebkitOverflowScrolling: 'touch',
          bgcolor: 'background.paper',
          boxShadow: theme => theme.palette.mode === 'dark' ? '0 1px 3px 0 rgba(0, 0, 0, 0.35)' : ops.shadowCard,
          transition: 'border-color 0.2s ease, box-shadow 0.2s ease',
          '&:hover': {
            borderColor: theme => theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.14)' : 'rgba(0, 0, 0, 0.1)'
          },
          ...contentSx
        }}
      >
        {loading ? <AdminLoadingState message={loadingMessage} minHeight={280} /> : children}
      </Paper>
    </Box>
  )
}

export function AdminPageSection({ title, subtitle, description, children, withDivider = false, action, icon }) {
  const desc = subtitle || description
  return (
    <>
      {withDivider ? <Divider /> : null}
      <Box sx={{ p: { xs: 2, sm: 3 } }}>
        {title ? (
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            alignItems={{ xs: 'stretch', sm: 'flex-start' }}
            justifyContent='space-between'
            spacing={1.5}
            sx={{ mb: desc ? 1 : 2 }}
          >
            <Box sx={{ display: 'flex', gap: 1.25, alignItems: 'flex-start', minWidth: 0 }}>
              {icon ? (
                <Box
                  sx={{
                    width: 32,
                    height: 32,
                    borderRadius: ops.radiusSm,
                    bgcolor: ops.softMint,
                    color: ops.live,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0
                  }}
                >
                  <Icon icon={icon} fontSize={18} />
                </Box>
              ) : null}
              <Box>
                <Typography variant='subtitle1' sx={{ fontWeight: 600, letterSpacing: '-0.28px' }}>
                  {title}
                </Typography>
                {desc ? (
                  <Typography variant='body2' color='text.secondary' sx={{ mt: 0.5, maxWidth: 720, lineHeight: 1.6 }}>
                    {desc}
                  </Typography>
                ) : null}
              </Box>
            </Box>
            {action ? (
              <Box sx={{ flexShrink: 0, alignSelf: { xs: 'stretch', sm: 'flex-start' } }}>{action}</Box>
            ) : null}
          </Stack>
        ) : null}
        {children}
      </Box>
    </>
  )
}
