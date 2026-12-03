import { AlertTriangle, CheckCircle2, Database, Table2 } from 'lucide-react';

export default function DatasetProfiler({ profile }) {
  if (!profile) {
    return (
      <div className="flex h-64 flex-col items-center justify-center rounded-xl border border-dashed border-slate-800 bg-slate-900/40 p-6 text-center">
        <Database className="mb-2 h-8 w-8 text-slate-500" />
        <p className="text-sm font-medium text-slate-300">No dataset selected</p>
        <p className="mt-1 text-xs text-slate-500">
          Upload a CSV or Excel file above, or pick an existing dataset from the sidebar.
        </p>
      </div>
    );
  }

  const { quality, columns: schema, preview_rows: previewRows } = profile;

  return (
    <div className="space-y-5">
      {/* Summary Header & Quality Cards */}
      <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-semibold text-white">{profile.display_name}</h2>
            <p className="text-xs text-slate-400">
              Table: <code className="text-indigo-300">{profile.table_name}</code> · File:{' '}
              {profile.original_filename}
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-950/70 px-3 py-1 text-xs font-medium text-emerald-300 border border-emerald-800/70">
            <CheckCircle2 className="h-3.5 w-3.5" />
            Validated & Stored (analytics_data.db)
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <MetricCard label="Rows" value={quality.row_count.toLocaleString()} />
          <MetricCard label="Columns" value={quality.col_count} />
          <MetricCard label="Completeness" value={`${quality.completeness_pct}%`} />
          <MetricCard label="Duplicate Rows" value={quality.duplicate_rows} />
        </div>

        {quality.warnings?.length > 0 && (
          <div className="mt-4 rounded-lg border border-amber-800/70 bg-amber-950/40 p-3">
            <div className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-amber-300">
              <AlertTriangle className="h-4 w-4" />
              Data Quality Notes
            </div>
            <ul className="list-inside list-disc space-y-0.5 text-xs text-amber-200/90">
              {quality.warnings.map((w, idx) => (
                <li key={idx}>{w}</li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Sanitized Schema Table */}
      <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-5">
        <h3 className="mb-3 text-sm font-semibold text-white">Sanitized Schema & Column Profile</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-800 text-slate-400">
              <tr>
                <th className="py-2 pr-4 font-medium">SQL Column</th>
                <th className="py-2 pr-4 font-medium">Original Header</th>
                <th className="py-2 pr-4 font-medium">SQLite Type</th>
                <th className="py-2 pr-4 font-medium">Nulls</th>
                <th className="py-2 pr-4 font-medium">Unique</th>
                <th className="py-2 font-medium">Sample Values</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70 text-slate-300">
              {schema.map((col) => (
                <tr key={col.name}>
                  <td className="py-2 pr-4 font-mono text-indigo-300">{col.name}</td>
                  <td className="py-2 pr-4 text-slate-400">{col.original_name}</td>
                  <td className="py-2 pr-4">
                    <span className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[11px] text-slate-200">
                      {col.sql_type}
                    </span>
                  </td>
                  <td className="py-2 pr-4">
                    {col.null_count} ({col.null_pct}%)
                  </td>
                  <td className="py-2 pr-4">{col.unique_count}</td>
                  <td className="py-2 text-slate-400">
                    {col.sample_values.length > 0 ? col.sample_values.join(', ') : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Data Preview Table */}
      <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-5">
        <div className="mb-3 flex items-center gap-2">
          <Table2 className="h-4 w-4 text-indigo-400" />
          <h3 className="text-sm font-semibold text-white">
            Data Preview (First {previewRows.length} Rows · Read-Only Query)
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-800 text-slate-400">
              <tr>
                {schema.map((col) => (
                  <th key={col.name} className="whitespace-nowrap py-2 pr-4 font-mono font-medium">
                    {col.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70 text-slate-300">
              {previewRows.map((row, rIdx) => (
                <tr key={rIdx}>
                  {schema.map((col) => (
                    <td key={col.name} className="whitespace-nowrap py-2 pr-4">
                      {row[col.name] === null || row[col.name] === undefined
                        ? '—'
                        : String(row[col.name])}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function MetricCard({ label, value }) {
  return (
    <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-3">
      <p className="text-xs text-slate-400">{label}</p>
      <p className="mt-1 text-lg font-semibold text-white">{value}</p>
    </div>
  );
}
