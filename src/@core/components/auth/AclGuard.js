// ** Next Import
import { useRouter } from 'next/router'

// ** Context Imports
import { AbilityContext } from 'src/layouts/components/acl/Can'

// ** Config Import
import { buildAbilityFor } from 'src/configs/acl'
import { subjectForPath } from 'src/configs/aclRouteSubjects'

// ** Component Import
import NotFound from 'src/pages/404'
import NoAccess from 'src/app-shell/NoAccess'

// ** Hooks
import { useAuth } from 'src/hooks/useAuth'

/**
 * Decide what a signed-in admin may see at `pathname`:
 *  - 'allow'     page may render
 *  - 'forbidden' the route exists and has an ACL subject, but this role lacks it
 *  - 'unknown'   no page declares a subject for this path (typo, retired URL)
 */
export function accessFor(ability, aclAbilities, pathname) {
  if (!ability) return 'forbidden'
  if (ability.can('manage', 'all')) return 'allow'
  if (aclAbilities?.action && aclAbilities?.subject && ability.can(aclAbilities.action, aclAbilities.subject)) {
    return 'allow'
  }
  const routeSubject = subjectForPath(pathname)
  if (routeSubject) return ability.can('read', routeSubject) ? 'allow' : 'forbidden'
  return 'unknown'
}

const AclGuard = props => {
  const { aclAbilities, children, guestGuard = false, authGuard = true, getLayout } = props
  const auth = useAuth()
  const router = useRouter()

  const ability = auth.user ? buildAbilityFor(auth.user.account_type, auth.user) : null

  if (guestGuard || router.route === '/404' || router.route === '/500' || !authGuard) {
    if (ability) return <AbilityContext.Provider value={ability}>{children}</AbilityContext.Provider>
    return <>{children}</>
  }

  if (!ability) return null // AuthGuard shows the spinner / redirects to login

  const access = accessFor(ability, aclAbilities, router.pathname)
  if (access === 'allow') {
    return <AbilityContext.Provider value={ability}>{children}</AbilityContext.Provider>
  }

  // Keep the shell (sidebar, search) visible so the admin can navigate away.
  const wrap = getLayout || (page => page)
  return (
    <AbilityContext.Provider value={ability}>{wrap(access === 'unknown' ? <NotFound inShell /> : <NoAccess />)}</AbilityContext.Provider>
  )
}

export default AclGuard
