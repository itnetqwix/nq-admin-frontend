import AdminButton from './AdminButton'
import { muiIcon } from 'src/components/ui/icons'
const RefreshIcon = muiIcon('Refresh')

export default function AdminRefreshButton({ onClick, loading, label = 'Refresh', sx, ...props }) {
  return (
    <AdminButton
      variant='outlined'
      startIcon={<RefreshIcon />}
      onClick={onClick}
      loading={loading}
      sx={sx}
      {...props}
    >
      {loading ? 'Loading…' : label}
    </AdminButton>
  )
}
