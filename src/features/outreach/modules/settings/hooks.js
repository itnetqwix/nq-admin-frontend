import { useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { useAdminConfirm } from 'src/components/admin/useAdminConfirm'
import { outreachKey, useOutreachMutation } from 'src/features/outreach/api'
import { notify, notifyError } from 'src/features/outreach/lib'
import { buildPatch, risksOf } from './form'

/** The unsaved edits, and saving them (asking first when a change could start real sending). */
export function useSettingsForm(values) {
  const qc = useQueryClient()
  const [draft, setDraft] = useState({})
  const { confirm, ConfirmDialog } = useAdminConfirm()
  const save = useOutreachMutation({
    onSuccess: data => {
      qc.setQueryData(outreachKey('/settings'), data)
      setDraft({})
      notify('Settings saved.')
    },
    onError: notifyError
  })
  const { patch, errors } = buildPatch(values, draft)

  const edit = (key, value) => setDraft(d => ({ ...d, [key]: value }))
  const undo = key => setDraft(d => Object.fromEntries(Object.entries(d).filter(([k]) => k !== key)))
  const discard = () => {
    setDraft({})
    save.reset()
  }
  const submit = async () => {
    const risks = risksOf(patch)
    if (risks.length) {
      const ok = await confirm({ title: 'Save these settings?', message: risks.join('\n'), confirmLabel: 'Yes, save', variant: 'warning' })
      if (!ok?.confirmed) return
    }
    save.mutate({ method: 'PATCH', path: '/settings', body: patch })
  }

  return {
    draft,
    errors,
    edit,
    undo,
    discard,
    submit,
    ConfirmDialog,
    saving: save.isPending,
    saveError: save.error,
    changeCount: Object.keys(patch).length,
    invalid: Object.keys(errors).length > 0
  }
}
