import { Input } from 'src/components/ui/input'
import { cn } from 'src/lib/cn'
import { selectCls } from 'src/features/outreach/components'
import { CHANNELS, CHANNEL_LABEL, PIPELINE, words } from 'src/features/outreach/lib'

/** Channel tabs, search, priority/status selects and the table/board switch. */
export default function FilterBar({ f, set, counts, total, shown }) {
  const tabs = [['', 'All', total], ...CHANNELS.filter(c => counts[c]).map(c => [c, CHANNEL_LABEL[c], counts[c]])]
  return (
    <>
      <div className='flex flex-wrap gap-1 border-b border-border'>
        {tabs.map(([c, l, n]) => (
          <button key={c} type='button' onClick={() => set('channel', c)} className={cn('-mb-px border-b-2 px-3 py-2 text-sm', f.channel === c ? 'border-accent font-semibold text-foreground' : 'border-transparent text-muted hover:text-foreground')}>
            {l} <span className='ml-1 text-xs text-muted'>{n}</span>
          </button>
        ))}
      </div>

      <div className='flex flex-wrap items-center gap-2'>
        <Input className='w-56' placeholder='Search by name' value={f.q} onChange={e => set('q', e.target.value)} />
        <select className={selectCls} value={f.priority} onChange={e => set('priority', e.target.value)}>
          <option value=''>Any priority</option>
          {['A', 'B', 'C'].map(p => <option key={p} value={p}>{p}</option>)}
        </select>
        <select className={selectCls} value={f.status} onChange={e => set('status', e.target.value)}>
          <option value=''>Any status</option>
          {PIPELINE.map(s => <option key={s} value={s}>{words(s)}</option>)}
        </select>
        <div className='flex overflow-hidden rounded-md border border-border'>
          {[['table', 'Table'], ['board', 'Board']].map(([v, l]) => (
            <button key={v} type='button' onClick={() => set('view', v)} className={cn('px-3 py-1.5 text-sm', f.view === v ? 'bg-hover font-semibold' : 'text-muted')}>{l}</button>
          ))}
        </div>
        <span className='text-sm text-muted'>{`${shown} shown`}</span>
      </div>
    </>
  )
}
