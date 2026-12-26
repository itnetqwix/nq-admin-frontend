import { weekdayList } from '../form'

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

/** Day checkboxes over the server's "2,3,4" text (0 = Sunday). */
export default function WeekdayPicker({ label, value, disabled, onChange }) {
  const picked = weekdayList(value)
  const toggle = (day, on) => onChange(weekdayList([...picked.filter(d => d !== day), ...(on ? [day] : [])].join(',')).join(','))
  return (
    <div role='group' aria-label={label} className='flex flex-wrap gap-x-3 gap-y-1'>
      {DAYS.map((name, day) => (
        <label key={name} className='flex items-center gap-1 text-sm'>
          <input type='checkbox' className='h-4 w-4 accent-accent' checked={picked.includes(day)} disabled={disabled} onChange={e => toggle(day, e.target.checked)} />
          {name.slice(0, 3)}
        </label>
      ))}
    </div>
  )
}
