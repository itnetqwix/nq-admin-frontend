import { useContext } from 'react'
import useMediaQuery from '@mui/material/useMediaQuery'

// ** Layout Imports
// !Do not remove this Layout import
import Layout from 'src/@core/layouts/Layout'

// ** Navigation Imports
import VerticalNavItems from 'src/navigation/vertical'
import HorizontalNavItems from 'src/navigation/horizontal'

import VerticalAppBarContent from './components/vertical/AppBarContent'
import HorizontalAppBarContent from './components/horizontal/AppBarContent'
import WorkspaceNavBar from './components/WorkspaceNavBar'

// ** Hook & ACL Imports
import { useSettings } from 'src/@core/hooks/useSettings'
import { AbilityContext } from 'src/layouts/components/acl/Can'

// ** Deep-linkable side drawers (?drawer=type:id)
import EntityDrawerProvider from 'src/features/entity-drawers/EntityDrawerProvider'

const UserLayout = ({ children, contentHeightFixed }) => {
  // ** Hooks
  const { settings, saveSettings } = useSettings()
  const ability = useContext(AbilityContext)

  /**
   *  The below variable will hide the current layout menu at given screen size.
   *  The menu will be accessible from the Hamburger icon only (Vertical Overlay Menu).
   */
  const hidden = useMediaQuery(theme => theme.breakpoints.down('lg'))
  if (hidden && settings.layout === 'horizontal') {
    settings.layout = 'vertical'
  }

  return (
    <EntityDrawerProvider>
      <Layout
        hidden={hidden}
        settings={settings}
        saveSettings={saveSettings}
        contentHeightFixed={contentHeightFixed}
        verticalLayoutProps={{
          navMenu: {
            navItems: VerticalNavItems(ability)
          },
          appBar: {
            content: props => (
              <VerticalAppBarContent
                hidden={hidden}
                settings={settings}
                saveSettings={saveSettings}
                toggleNavVisibility={props.toggleNavVisibility}
              />
            )
          }
        }}
        {...(settings.layout === 'horizontal' && {
          horizontalLayoutProps: {
            navMenu: {
              navItems: HorizontalNavItems(ability)
            },
            appBar: {
              content: () => <HorizontalAppBarContent settings={settings} saveSettings={saveSettings} />
            }
          }
        })}
      >
        <WorkspaceNavBar />
        {children}
      </Layout>
    </EntityDrawerProvider>
  )
}

export default UserLayout
