/** Things the agent noticed (possibly an attempt to give it instructions). Shown as plain text, never as markup. */
export default function FlagList({ flags }) {
  if (!flags.length) return null
  return (
    <div className='rounded-lg border border-danger-border bg-danger-bg px-3 py-2 text-sm text-danger-fg' role='alert'>
      <div className='font-semibold'>The agent flagged {flags.length === 1 ? 'something' : `${flags.length} things`} to check</div>
      <ul className='mt-1 list-disc pl-5'>{flags.map((f, i) => <li key={i}>{f}</li>)}</ul>
    </div>
  )
}
