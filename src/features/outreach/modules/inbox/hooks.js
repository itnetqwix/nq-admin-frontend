import { useOutreachMutation } from 'src/features/outreach/api'
import { notify, notifyError } from 'src/features/outreach/lib'

/** Paste a reply and have it labelled. `onDone` runs after a successful triage. */
export function useLogReply(onDone) {
  return useOutreachMutation({
    onSuccess: r => {
      notify(`Labelled: ${String(r.category).replace(/_/g, ' ')}`)
      onDone()
    },
    onError: notifyError
  })
}

export const useMarkHandled = () => useOutreachMutation({ onError: notifyError })
