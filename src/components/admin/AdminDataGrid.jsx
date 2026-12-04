import AdminEmptyState from './AdminEmptyState'
import { DataGrid } from 'src/components/ui/data-grid'

function NoRowsOverlay({ message, description, onAction, actionLabel }) {
  return <AdminEmptyState compact title={message} description={description} actionLabel={actionLabel} onAction={onAction} />
}

export default function AdminDataGrid({
  loading,
  emptyMessage = 'No records found',
  emptyDescription = 'Try adjusting filters or refresh the list.',
  emptyActionLabel,
  onEmptyAction,
  autoHeight = true,
  clickableRows = false,
  slots,
  onRowClick,
  ...props
}) {
  return (
    <div className='min-w-0 overflow-x-auto'>
      <DataGrid
        autoHeight={autoHeight}
        loading={loading}
        pageSizeOptions={[25, 50, 100]}
        slots={{
          noRowsOverlay: () => (
            <NoRowsOverlay message={emptyMessage} description={emptyDescription} actionLabel={emptyActionLabel} onAction={onEmptyAction} />
          ),
          ...slots
        }}
        {...props}
        onRowClick={onRowClick || props.onRowClick}
      />
    </div>
  )
}
