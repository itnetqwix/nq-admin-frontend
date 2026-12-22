export const Label = ({ children }) => <label className='mt-3 mb-1 block text-xs font-semibold text-muted'>{children}</label>
export const Hint = ({ children }) => <p className='mt-2 text-xs text-muted'>{children}</p>
export const Panel = ({ title, children }) => (
  <section className='rounded-lg border border-border bg-card p-4'>
    <h3 className='mb-2 text-sm font-semibold'>{title}</h3>
    {children}
  </section>
)
