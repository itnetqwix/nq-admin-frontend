import { createContext, useContext } from 'react'
import { AdminLoadingState } from 'src/components/admin/AdminLoadingState'
import AdminEmptyState from 'src/components/admin/AdminEmptyState'
import { useOutreachQuery } from 'src/features/outreach/api'

const RANK = { viewer: 0, marketer: 1, approver: 2, admin: 3 }
const Ctx = createContext({ user: null, can: () => false })

/** `can('approver')` is true when the signed-in outreach role is at least that high. */
export const useOutreachUser = () => useContext(Ctx)

/** Wraps every outreach screen: asks the server who this admin is in outreach, and what they may do. */
export default function OutreachGate({ children }) {
  // Checked again each time a screen opens: a role can be changed, or a different admin can sign in.
  const me = useOutreachQuery('/me', { refetchOnMount: 'always' })
  const user = me.data

  // A refusal (403) closes the screen even if an earlier answer is cached. Other errors keep what is already shown.
  const refused = me.error?.status === 403
  if (me.error && (refused || !user))
    return (
      <AdminEmptyState
        title={refused ? 'You do not have access to outreach' : 'Outreach could not load'}
        description={me.error.message}
        actionLabel='Try again'
        onAction={() => me.refetch()}
      />
    )
  if (!user) return <AdminLoadingState message='Opening outreach…' />

  const can = role => (RANK[user.role] ?? -1) >= RANK[role]
  return <Ctx.Provider value={{ user, can }}>{children}</Ctx.Provider>
}
