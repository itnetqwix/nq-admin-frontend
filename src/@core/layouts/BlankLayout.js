/** Chrome-free layout for sign-in and error screens. */
const BlankLayout = ({ children }) => (
  <div className='layout-wrapper min-h-dvh bg-background text-foreground'>
    <div className='app-content relative min-h-dvh overflow-x-hidden'>{children}</div>
  </div>
)

export default BlankLayout
