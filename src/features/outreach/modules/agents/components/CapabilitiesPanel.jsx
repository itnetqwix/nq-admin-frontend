import { Chip } from 'src/features/outreach/components'
import { toolTone } from '../helpers'

/** Plain-language limits of what an agent can do, and the tools it may call. */
export default function CapabilitiesPanel({ tools = [] }) {
  return (
    <section className='rounded-xl border border-border bg-card p-4'>
      <h3 className='mb-2 text-sm font-semibold'>What agents can and cannot do</h3>
      <ul className='list-disc space-y-1 pl-5 text-sm'>
        <li>They look things up and propose: new outlets, contact addresses, a draft for you to read.</li>
        <li>They cannot send, approve or queue anything.</li>
        <li>A person decides every proposal. Nothing an agent finds is used until someone accepts it.</li>
        <li>What they read comes from the web, so it is treated as untrusted. Anything odd is shown as a flag.</li>
      </ul>
      {tools.length ? (
        <div className='mt-3'>
          <div className='mb-1 text-xs font-semibold text-muted'>Tools they may call</div>
          <div className='flex flex-wrap gap-1.5'>
            {tools.map(t => (
              <span key={t.name} className='inline-flex items-center gap-1 rounded-md border border-border px-2 py-0.5 text-xs'>
                <code>{String(t.name)}</code>
                <Chip tone={toolTone(t.risk)}>{t.risk === 'propose' ? 'propose' : 'read'}</Chip>
              </span>
            ))}
          </div>
        </div>
      ) : null}
    </section>
  )
}
