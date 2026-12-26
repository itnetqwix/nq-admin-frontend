import { useContext } from 'react'
import { AbilityContext } from 'src/layouts/components/acl/Can'

/** What this admin may change on someone else's account. Deny when abilities are not loaded. */
export function useAccountPermissions() {
  const ability = useContext(AbilityContext)

  // users_update on the API: review decisions, account status, sessions and storage plans.
  const canUpdateUsers = Boolean(ability?.can('update', 'admin-action-account-review'))

  return {
    canReview: canUpdateUsers,
    canUpdateUsers,
    canDelete: Boolean(ability?.can('delete', 'admin-action-user-delete')),
    canHardDelete: Boolean(ability?.can('delete', 'admin-action-hard-delete')),
    canManageCommission: Boolean(ability?.can('update', 'admin-action-commission')),
    canWriteSupport: Boolean(ability?.can('update', 'admin-nav-support-tickets'))
  }
}

export const NO_REVIEW_PERMISSION = 'Your admin role can view this but not change it.'
export const NO_CLIP_DELETE_PERMISSION = 'Deleting clips needs the hard delete permission.'
