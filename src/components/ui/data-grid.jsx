import { useMemo, useState } from 'react'

function cellValue(col, row) {
  const raw = row?.[col.field]
  if (typeof col.valueGetter === 'function') {
    if (col.valueGetter.length <= 1) return col.valueGetter({ row, value: raw, field: col.field, id: row?.id })
    return col.valueGetter(raw, row)
  }
  return raw
}

function rowId(row, getRowId, index) {
  if (typeof getRowId === 'function') return getRowId(row)
  // Without a stable key, a cell's state would stay at its position and show on another record.
  return row?.id ?? row?._id ?? index
}

/**
 * Server-paged table that accepts the existing MUI column shape
 * (`field`, `headerName`, `renderCell`, `valueGetter`, `width`).
 */
export function DataGrid({
  rows: rowsProp = [],
  columns = [],
  loading = false,
  rowCount,
  paginationModel,
  onPaginationModelChange,
  pageSizeOptions = [25, 50, 100],
  onRowClick,
  getRowId,
  autoHeight = false,
  hideFooter = false,
  slots
}) {
  const rows = Array.isArray(rowsProp) ? rowsProp : []
  const page = paginationModel?.page ?? 0
  const pageSize = paginationModel?.pageSize ?? 25
  const [localPage, setLocalPage] = useState(0)
  const activePage = onPaginationModelChange ? page : localPage
  const total = rowCount ?? rows.length
  const pageCount = Math.max(1, Math.ceil(total / pageSize))
  const visible = useMemo(() => {
    if (onPaginationModelChange) return rows
    return rows.slice(activePage * pageSize, activePage * pageSize + pageSize)
  }, [rows, activePage, pageSize, onPaginationModelChange])

  const setPage = next => {
    const model = { page: next, pageSize }
    if (onPaginationModelChange) onPaginationModelChange(model)
    else setLocalPage(next)
  }

  const Empty = slots?.noRowsOverlay

  return (
    <div className='flex min-w-0 flex-col' style={autoHeight ? undefined : { minHeight: 280 }}>
      <div className='min-w-0 overflow-x-auto rounded-xl border border-border'>
        <table className='w-full border-collapse text-left text-sm'>
          <thead className='bg-hover text-[12px] font-medium tracking-normal text-muted'>
            <tr>
              {columns.map(col => (
                <th
                  key={col.field}
                  className='whitespace-nowrap px-3 py-2.5 font-medium'
                  style={{ minWidth: col.minWidth || col.width || 120 }}
                >
                  {col.headerName || col.field}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading && !visible.length ? (
              <tr>
                <td colSpan={columns.length || 1} className='px-3 py-10 text-center text-muted'>
                  Loading…
                </td>
              </tr>
            ) : null}
            {!loading && !visible.length ? (
              <tr>
                <td colSpan={columns.length || 1} className='px-3 py-10 text-center text-muted'>
                  {Empty ? <Empty /> : 'No rows'}
                </td>
              </tr>
            ) : null}
            {visible.map((row, index) => {
              const id = rowId(row, getRowId, index)
              return (
                <tr
                  key={id}
                  className={`border-t border-border ${onRowClick ? 'cursor-pointer hover:bg-hover' : ''}`}
                  onClick={onRowClick ? () => onRowClick({ row, id }) : undefined}
                >
                  {columns.map(col => {
                    const value = cellValue(col, row)
                    const params = { row, value, field: col.field, id }
                    return (
                      <td key={col.field} className='px-3 py-2 align-middle text-foreground'>
                        {typeof col.renderCell === 'function' ? col.renderCell(params) : value ?? ''}
                      </td>
                    )
                  })}
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      {hideFooter ? null : (
        <div className='mt-2 flex flex-wrap items-center justify-end gap-3 text-xs text-muted'>
          <span>
            {total === 0 ? '0' : `${activePage * pageSize + 1}–${Math.min(total, (activePage + 1) * pageSize)}`} of {total}
          </span>
          <label className='flex items-center gap-1'>
            Rows
            <select
              className='rounded-md border border-border bg-card px-1 py-1 text-foreground'
              value={pageSize}
              onChange={e => {
                const next = { page: 0, pageSize: Number(e.target.value) }
                if (onPaginationModelChange) onPaginationModelChange(next)
              }}
            >
              {pageSizeOptions.map(n => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </label>
          <button type='button' className='rounded-md border border-border px-2 py-1 disabled:opacity-40' disabled={activePage <= 0} onClick={() => setPage(activePage - 1)}>
            Prev
          </button>
          <span>
            {activePage + 1} / {pageCount}
          </span>
          <button
            type='button'
            className='rounded-md border border-border px-2 py-1 disabled:opacity-40'
            disabled={activePage + 1 >= pageCount}
            onClick={() => setPage(activePage + 1)}
          >
            Next
          </button>
        </div>
      )}
    </div>
  )
}
