/** "Template A, day 0 then Template D, day 6 ..." for a campaign goal. */
export default function SequencePreview({ steps }) {
  return (
    <div className='flex flex-wrap items-center gap-2 text-xs'>
      {steps.map(([t, d], i) => (
        <span key={i} className='flex items-center gap-2'>
          {i ? <span className='text-muted'>then</span> : null}
          <span className='rounded-md border border-border bg-surface-soft px-2 py-1'>{`Template ${t}, day ${d}`}</span>
        </span>
      ))}
    </div>
  )
}
