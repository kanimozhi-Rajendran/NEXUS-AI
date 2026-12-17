export default function DataTable({
  columns,
  rows,
  emptyText = 'No rows to display.',
  maxHeightClass = 'max-h-96',
  monoHeaders = false,
  compact = false,
}) {
  const cellPad = compact ? 'px-2.5 py-2' : 'px-3.5 py-2.5';

  if (!columns || columns.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-slate-200 bg-slate-50 px-4 py-8 text-center text-xs text-slate-500">
        {emptyText}
      </div>
    );
  }

  return (
    <div className={`overflow-auto rounded-lg border border-slate-200 ${maxHeightClass}`}>
      <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
        <thead className="sticky top-0 z-10 bg-slate-50 text-slate-600">
          <tr>
            {columns.map((col) => (
              <th
                key={col.key}
                className={`whitespace-nowrap ${cellPad} font-semibold ${
                  monoHeaders ? 'font-mono text-[11px]' : ''
                }`}
              >
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 bg-white text-slate-700">
          {!rows || rows.length === 0 ? (
            <tr>
              <td
                colSpan={columns.length}
                className="px-4 py-6 text-center text-xs text-slate-500"
              >
                {emptyText}
              </td>
            </tr>
          ) : (
            rows.map((row, rIdx) => (
              <tr key={rIdx} className="transition hover:bg-slate-50/80">
                {columns.map((col) => (
                  <td key={col.key} className={`whitespace-nowrap ${cellPad}`}>
                    {col.render
                      ? col.render(row[col.key], row)
                      : row[col.key] === null || row[col.key] === undefined
                        ? '—'
                        : String(row[col.key])}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
