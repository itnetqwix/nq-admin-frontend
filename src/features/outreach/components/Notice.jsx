/** Amber heads-up strip above a screen's content. */
export default function Notice({ children }) {
  return <div className='mb-3 rounded-lg border border-warning-border bg-warning-bg px-3 py-2 text-sm text-warning-fg'>{children}</div>
}
