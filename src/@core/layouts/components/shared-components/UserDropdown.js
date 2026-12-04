import { useState, useContext, Fragment } from 'react'
import { useRouter } from 'next/router'
import Box from '@mui/material/Box'
import Chip from '@mui/material/Chip'
import Menu from '@mui/material/Menu'
import Badge from '@mui/material/Badge'
import Avatar from '@mui/material/Avatar'
import Divider from '@mui/material/Divider'
import MenuItem from '@mui/material/MenuItem'
import { styled } from '@mui/material/styles'
import Typography from '@mui/material/Typography'
import Icon from 'src/@core/components/icon'
import { useAuth } from 'src/hooks/useAuth'
import { AbilityContext } from 'src/layouts/components/acl/Can'

const BadgeContentSpan = styled('span')(({ theme }) => ({
  width: 9,
  height: 9,
  borderRadius: '50%',
  backgroundColor: '#10B981',
  boxShadow: `0 0 0 2px ${theme.palette.mode === 'dark' ? '#0E131F' : '#ffffff'}`
}))

function getInitials(name, email) {
  const src = String(name || email || 'AD').trim()
  const parts = src.split(/\s+/).filter(Boolean)
  if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase()
  return src.slice(0, 2).toUpperCase()
}

const UserDropdown = props => {
  const { settings } = props
  const [anchorEl, setAnchorEl] = useState(null)
  const router = useRouter()
  const { user, logout } = useAuth()
  const ability = useContext(AbilityContext)

  const { direction } = settings
  const displayName = user?.fullname || user?.name || 'Administrator'
  const displayRole = user?.extraInfo?.admin_role || user?.account_type || 'SuperAdmin'
  const displayEmail = user?.email || ''
  const avatarSrc = user?.profile_picture || undefined
  const initials = getInitials(displayName, displayEmail)
  const canManageRoles = ability?.can?.('read', 'admin-nav-admin-settings')

  const handleDropdownOpen = event => setAnchorEl(event.currentTarget)

  const handleDropdownClose = url => {
    setAnchorEl(null)
    if (url && typeof url === 'string') {
      void router.push(url)
    }
  }

  const handleLogout = () => {
    setAnchorEl(null)
    logout()
  }

  const itemSx = {
    py: 1.15,
    px: 2.25,
    gap: 1.5,
    fontSize: '0.84rem',
    borderRadius: '8px',
    mx: 0.75,
    '& svg': { fontSize: '1.15rem', color: 'text.secondary' }
  }

  return (
    <Fragment>
      <Badge
        overlap='circular'
        onClick={handleDropdownOpen}
        sx={{ ml: { xs: 0.25, sm: 0.75 }, cursor: 'pointer' }}
        badgeContent={<BadgeContentSpan />}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Avatar
          alt={displayName}
          src={avatarSrc}
          sx={{
            width: 36,
            height: 36,
            fontSize: 13,
            fontWeight: 700,
            bgcolor: 'rgba(99, 102, 241, 0.18)',
            color: '#818CF8',
            border: theme =>
              `1.5px solid ${theme.palette.mode === 'dark' ? 'rgba(99, 102, 241, 0.45)' : 'rgba(99, 102, 241, 0.3)'}`,
            transition: 'transform 0.15s ease',
            '&:hover': { transform: 'scale(1.04)' }
          }}
        >
          {initials}
        </Avatar>
      </Badge>

      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={() => handleDropdownClose()}
        PaperProps={{
          sx: {
            width: 264,
            maxWidth: 'calc(100vw - 24px)',
            mt: 1.5,
            py: 0.75,
            borderRadius: '12px',
            border: theme =>
              `1px solid ${theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.09)' : 'rgba(0, 0, 0, 0.08)'}`,
            backgroundColor: theme => (theme.palette.mode === 'dark' ? 'rgba(15, 23, 42, 0.98)' : '#ffffff'),
            backdropFilter: 'blur(16px)',
            boxShadow: '0 20px 30px -10px rgba(0, 0, 0, 0.45)'
          }
        }}
        anchorOrigin={{ vertical: 'bottom', horizontal: direction === 'ltr' ? 'right' : 'left' }}
        transformOrigin={{ vertical: 'top', horizontal: direction === 'ltr' ? 'right' : 'left' }}
      >
        <Box sx={{ pt: 1.25, pb: 1.75, px: 2.25 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Avatar
              alt={displayName}
              src={avatarSrc}
              sx={{
                width: 38,
                height: 38,
                fontSize: 13.5,
                fontWeight: 700,
                bgcolor: 'rgba(99, 102, 241, 0.18)',
                color: '#818CF8'
              }}
            >
              {initials}
            </Avatar>
            <Box sx={{ minWidth: 0, flex: 1 }}>
              <Typography sx={{ fontWeight: 600, fontSize: '0.875rem', lineHeight: 1.3 }} noWrap>
                {displayName}
              </Typography>
              {displayEmail ? (
                <Typography variant='caption' sx={{ display: 'block', color: 'text.secondary', fontSize: '0.72rem' }} noWrap>
                  {displayEmail}
                </Typography>
              ) : null}
              <Chip
                size='small'
                label={displayRole}
                sx={{
                  mt: 0.5,
                  height: 19,
                  fontSize: '0.67rem',
                  fontWeight: 700,
                  bgcolor: 'rgba(99, 102, 241, 0.14)',
                  color: '#818CF8'
                }}
              />
            </Box>
          </Box>
        </Box>

        <Divider sx={{ my: 0.5 }} />

        <MenuItem onClick={() => handleDropdownClose('/apps/settings?section=security')} sx={itemSx}>
          <Icon icon='mdi:shield-account-outline' />
          Account & security
        </MenuItem>
        <MenuItem onClick={() => handleDropdownClose('/apps/settings?section=devices')} sx={itemSx}>
          <Icon icon='mdi:devices' />
          Trusted devices & sessions
        </MenuItem>
        <MenuItem onClick={() => handleDropdownClose('/apps/settings?section=appearance')} sx={itemSx}>
          <Icon icon='mdi:palette-outline' />
          Appearance & preferences
        </MenuItem>
        {canManageRoles ? (
          <MenuItem onClick={() => handleDropdownClose('/apps/admin-roles')} sx={itemSx}>
            <Icon icon='mdi:account-key-outline' />
            Admin roles & RBAC
          </MenuItem>
        ) : null}

        <Divider sx={{ my: 0.5 }} />

        <MenuItem
          onClick={handleLogout}
          sx={{
            ...itemSx,
            color: '#EF4444',
            '& svg': { fontSize: '1.15rem', color: 'inherit' },
            '&:hover': { bgcolor: 'rgba(239, 68, 68, 0.1)' }
          }}
        >
          <Icon icon='mdi:logout-variant' />
          Sign out
        </MenuItem>
      </Menu>
    </Fragment>
  )
}

export default UserDropdown
