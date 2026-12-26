import { Button } from 'src/components/ui/button'
import { Input } from 'src/components/ui/input'
import { Chip, selectCls } from 'src/features/outreach/components'
import WeekdayPicker from './WeekdayPicker'

function Control({ field, value, disabled, onChange }) {
  const common = { id: field.key, disabled }
  if (field.type === 'select')
    return (
      <select {...common} className={`${selectCls} w-full`} value={value ?? ''} onChange={e => onChange(e.target.value)}>
        {field.options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
      </select>
    )
  if (field.type === 'weekdays') return <WeekdayPicker label={field.label} value={value} disabled={disabled} onChange={onChange} />
  return <Input {...common} type={field.type} value={value ?? ''} onChange={e => onChange(e.target.value)} />
}

/** One setting: label, control, help, and "reset to default" when it differs from the server default. */
export default function SettingField({ field, value, resetting, changed, error, editable, onChange, onReset, onUndo }) {
  return (
    <div className='border-t border-border py-3'>
      {field.type === 'bool' ? (
        <label className='flex items-start gap-2 text-sm font-medium'>
          <input id={field.key} type='checkbox' className='mt-0.5 h-4 w-4 accent-accent' checked={Boolean(value)} disabled={resetting} onChange={e => onChange(e.target.checked)} />
          <span>{field.label}</span>
        </label>
      ) : (
        <>
          <label htmlFor={field.type === 'weekdays' ? undefined : field.key} className='mb-1 block text-sm font-medium'>{field.label}</label>
          <Control field={field} value={value} disabled={resetting} onChange={onChange} />
        </>
      )}
      {field.help ? <p className='mt-1 text-xs text-muted'>{field.help}</p> : null}
      {error ? <p className='mt-1 text-xs text-danger-fg' role='alert'>{error}</p> : null}
      {resetting ? (
        <div className='mt-1 flex items-center gap-2 text-xs text-warning-fg'>
          Goes back to the server default when you save.
          <Button type='button' size='sm' variant='outline' onClick={onUndo}>Undo reset</Button>
        </div>
      ) : changed ? (
        <div className='mt-1 flex items-center gap-2'>
          <Chip tone='info'>changed from default</Chip>
          {editable ? <Button type='button' size='sm' variant='outline' aria-label={`Reset to default: ${field.label}`} onClick={onReset}>Reset to default</Button> : null}
        </div>
      ) : null}
    </div>
  )
}
