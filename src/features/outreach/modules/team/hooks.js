import { useOutreachMutation } from 'src/features/outreach/api'
import { notify, notifyError } from 'src/features/outreach/lib'

/** Change a person's role or active flag. */
export function useEditPerson() {
  const patch = useOutreachMutation({ onError: notifyError })
  return (u, body) => patch.mutate({ method: 'PATCH', path: `/users/${u._id}`, body })
}

/** Pre-set the role of an existing admin, by email. `onCreated` clears the form. */
export function useCreatePerson(onCreated) {
  return useOutreachMutation({
    onSuccess: () => {
      notify('Role saved. It applies when they open outreach.')
      onCreated()
    },
    onError: notifyError
  })
}
