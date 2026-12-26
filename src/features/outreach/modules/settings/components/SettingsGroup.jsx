import { Card } from 'src/components/ui/card'
import SettingField from './SettingField'

export default function SettingsGroup({ group, values, changed, form, editable }) {
  return (
    <Card className='p-4'>
      <h3 className='text-sm font-semibold'>{group.title}</h3>
      {group.note ? <p className='text-xs text-muted'>{group.note}</p> : null}
      <fieldset disabled={!editable || form.saving} className='mt-2 grid min-w-0 grid-cols-1 gap-x-6 md:grid-cols-2'>
        {group.fields.map(f => (
          <SettingField
            key={f.key}
            field={f}
            value={f.key in form.draft ? form.draft[f.key] : values[f.key]}
            resetting={form.draft[f.key] === null}
            changed={changed.includes(f.key)}
            error={form.errors[f.key]}
            editable={editable}
            onChange={v => form.edit(f.key, v)}
            onReset={() => form.edit(f.key, null)}
            onUndo={() => form.undo(f.key)}
          />
        ))}
      </fieldset>
    </Card>
  )
}
