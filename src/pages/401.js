import ErrorState from 'src/app-shell/ErrorState'
import BlankLayout from 'src/@core/layouts/BlankLayout'

const Error401 = () => (
  <ErrorState code='401' title='Not authorized' message="You don't have permission to open this page. Ask a SuperAdmin if you need access." />
)
Error401.getLayout = page => <BlankLayout>{page}</BlankLayout>

export default Error401
