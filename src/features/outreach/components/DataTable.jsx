/** Bordered table shell: header cells from `columns`, rows passed as children (<tr>s). */
export default function DataTable({ columns, children }) {
  return (
    <div className='overflow-x-auto rounded-xl border border-border bg-card'>
      <table className='w-full text-left text-sm'>
        <thead className='border-b border-border text-xs text-muted'>
          <tr>
            {columns.map((h, i) => (
              <th key={`${h}-${i}`} className='px-3 py-2 font-medium'>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  )
}
