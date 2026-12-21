import ErrorState from 'src/app-shell/ErrorState'
import BlankLayout from 'src/@core/layouts/BlankLayout'

const Error404 = ({ inShell = false }) => (
  <ErrorState code='404' title='Page not found' message="We couldn't find the page you're looking for. It may have moved or the address is mistyped." inShell={inShell} />
)
Error404.getLayout = page => <BlankLayout>{page}</BlankLayout>
Error404.authGuard = false

export default Error404
