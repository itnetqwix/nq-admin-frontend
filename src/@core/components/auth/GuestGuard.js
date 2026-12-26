// ** React Imports
import { useEffect } from 'react'

// ** Next Import
import { useRouter } from 'next/router'

// ** Hooks Import
import { useAuth } from 'src/hooks/useAuth'
import { safeReturnUrl } from 'src/routing/safeReturnUrl'
import SessionUnavailable from 'src/app-shell/SessionUnavailable'

const GuestGuard = props => {
  const { children, fallback } = props
  const auth = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!router.isReady || !auth.bootstrapped || auth.loading) return
    if (!auth.user) return

    // Already signed in — never leave them stuck on login while MFA pending.
    if (auth.mfaEnrollmentRequired) {
      void router.replace('/mfa-enroll')
      return
    }
    void router.replace(safeReturnUrl(router.query.returnUrl))
  }, [
    router.isReady,
    router.route,
    auth.user,
    auth.bootstrapped,
    auth.loading,
    auth.mfaEnrollmentRequired,
    router
  ])

  if (auth.bootstrapped && !auth.loading && auth.sessionError) {
    return <SessionUnavailable onRetry={auth.retrySession} onSignOut={auth.logout} />
  }

  // A sign-in in progress keeps the page mounted, so its error message has somewhere to appear.
  if (!auth.bootstrapped || auth.user !== null) {
    return fallback
  }

  return <>{children}</>
}

export default GuestGuard
