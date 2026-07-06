type TableProps = {
  columns: string[]
  rows: string[][]
}

export function Table({ columns, rows }: TableProps) {
  return (
    <table className="w-full border-collapse font-text text-ui-body-m">
      <thead>
        <tr className="border-b border-fog-white text-left">
          {columns.map((col) => (
            <th key={col} className="px-150 py-100 font-medium text-muted-indigo">
              {col}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row, i) => (
          <tr key={i} className="border-b border-fog-white hover:bg-surface-tinted">
            {row.map((cell, j) => (
              <td key={j} className="px-150 py-100 text-midnight-navy">
                {cell}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  )
}
