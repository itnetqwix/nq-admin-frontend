import { useCallback, useEffect, useRef, useState } from 'react'
import AdminErrorAlert from 'src/components/admin/AdminErrorAlert'
import { DataGrid } from 'src/components/ui/data-grid'
import { Input } from 'src/components/ui/input'
import { Button } from 'src/components/ui/button'

export default function AdminDataTable({
  rows,
  columns,
  loading,
  error,
  total = 0,
  page = 0,
  pageSize = 25,
  onPaginationModelChange,
  search = '',
  onSearchChange,
  searchLabel = 'Search',
  searchDebounceMs = 350,
  onRetry,
  extraFilters = null,
  pageSizeOptions = [25, 50, 100],
  emptyMessage = 'No rows',
  onRowClick = null
}) {
  const [localSearch, setLocalSearch] = useState(search)
  const timer = useRef(null)

  useEffect(() => {
    setLocalSearch(search)
  }, [search])

  const emitSearch = useCallback(
    value => {
      if (!onSearchChange) return
      clearTimeout(timer.current)
      timer.current = setTimeout(() => onSearchChange(value), searchDebounceMs)
    },
    [onSearchChange, searchDebounceMs]
  )

  useEffect(() => () => clearTimeout(timer.current), [])

  return (
    <div>
      <div className='mb-3 flex flex-col gap-2 md:flex-row md:items-center'>
        {onSearchChange ? (
          <Input
            aria-label={searchLabel}
            placeholder={searchLabel}
            value={localSearch}
            onChange={e => {
              setLocalSearch(e.target.value)
              emitSearch(e.target.value)
            }}
            onKeyDown={e => {
              if (e.key === 'Enter') {
                clearTimeout(timer.current)
                onSearchChange(localSearch)
              }
            }}
          />
        ) : null}
        {extraFilters}
        {onRetry ? (
          <Button variant='outline' onClick={onRetry} className='shrink-0'>
            Retry
          </Button>
        ) : null}
      </div>
      {error ? (
        <div className='mb-3'>
          <AdminErrorAlert error={error} onRetry={onRetry} />
        </div>
      ) : null}
      <div className='admin-data-grid min-w-0 overflow-x-auto'>
        <DataGrid
          rows={rows}
          columns={columns}
          loading={loading}
          rowCount={total}
          paginationModel={{ page, pageSize }}
          onPaginationModelChange={onPaginationModelChange}
          pageSizeOptions={pageSizeOptions}
          onRowClick={onRowClick ? params => onRowClick(params.row) : undefined}
          slots={{ noRowsOverlay: () => <span>{emptyMessage}</span> }}
        />
      </div>
    </div>
  )
}
