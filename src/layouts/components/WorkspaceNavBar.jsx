import { useContext } from 'react'
import { useRouter } from 'next/router'
import Box from '@mui/material/Box'
import Tab from '@mui/material/Tab'
import Tabs from '@mui/material/Tabs'
import Icon from 'src/@core/components/icon'
import { AbilityContext } from 'src/layouts/components/acl/Can'
import { findWorkspaceForPath } from 'src/navigation/workspaces'
import { ops } from 'src/styles/opsSurface'

/**
 * Automatic workspace sub-navigation bar rendered at the top of multi-screen hubs.
 * Keeps every deep link URL intact while letting admins switch sibling screens in 1 click.
 */
export default function WorkspaceNavBar() {
  const router = useRouter()
  const ability = useContext(AbilityContext)
  const pathname = router.pathname || ''
  const cleanPath = pathname.length > 1 && pathname.endsWith('/') ? pathname.slice(0, -1) : pathname

  const workspace = findWorkspaceForPath(cleanPath)
  if (!workspace) return null

  const visibleTabs = workspace.tabs.filter(
    t => !ability || typeof ability.can !== 'function' || ability.can('read', t.subject)
  )
  if (visibleTabs.length <= 1) return null

  const activeValue = visibleTabs.some(t => t.path === cleanPath) ? cleanPath : visibleTabs[0].path

  return (
    <Box
      component='nav'
      aria-label={`${workspace.title} sections`}
      sx={{
        borderBottom: `1px solid ${ops.hairline}`,
        mb: 2.5,
        bgcolor: 'transparent'
      }}
    >
      <Tabs
        value={activeValue}
        onChange={(_, nextPath) => {
          if (nextPath && nextPath !== cleanPath) void router.push(nextPath)
        }}
        variant='scrollable'
        scrollButtons='auto'
        allowScrollButtonsMobile
        sx={{
          minHeight: { xs: 44, sm: 40 },
          '& .MuiTabs-scroller': { WebkitOverflowScrolling: 'touch' },
          '& .MuiTabs-indicator': { bgcolor: ops.ink, height: 2 },
          '& .MuiTab-root': {
            minHeight: { xs: 44, sm: 40 },
            minWidth: 0,
            px: { xs: 1.5, sm: 2 },
            py: 0.75,
            textTransform: 'none',
            fontWeight: 500,
            fontSize: 13,
            whiteSpace: 'nowrap',
            color: ops.mute,
            letterSpacing: '-0.01em',
            '&.Mui-selected': { color: ops.ink, fontWeight: 600 }
          }
        }}
      >
        {visibleTabs.map(t => (
          <Tab
            key={t.path}
            value={t.path}
            icon={t.icon ? <Icon icon={t.icon} fontSize={16} /> : undefined}
            iconPosition='start'
            label={t.label}
          />
        ))}
      </Tabs>
    </Box>
  )
}
