import ErrorState from 'src/app-shell/ErrorState'
import BlankLayout from 'src/@core/layouts/BlankLayout'

const Error500 = () => (
  <ErrorState code='500' title='Something went wrong' message='The server hit an unexpected error. Try again in a moment; if it keeps happening, check System health.' />
)
Error500.getLayout = page => <BlankLayout>{page}</BlankLayout>

export default Error500
