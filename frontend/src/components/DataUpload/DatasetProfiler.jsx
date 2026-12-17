import {
  AlertTriangle,
  CheckCircle2,
  Columns3,
  CopyCheck,
  Database,
  Rows3,
  ShieldCheck,
  Table2,
} from 'lucide-react';
import DataTable from '../common/DataTable';
import EmptyState from '../common/EmptyState';
import SectionHeader from '../common/SectionHeader';
import StatCard from '../common/StatCard';
import StatusBadge from '../common/StatusBadge';

export default function DatasetProfiler({ profile }) {
  if (!profile) {
    return (
      <EmptyState
        icon={Database}
        title="No dataset selected"
        description="Upload a CSV or Excel file above, load an industry sample dataset, or pick an existing dataset from the list."
      />
    );
  }

  const { quality, columns: schema, preview_rows: previewRows } = profile;
  const uploadedAt = profile.created_at
    ? new Date(profile.created_at).toLocaleString()
    : '—';

  const schemaColumns = [
    {
      key: 'name',
      label: 'SQL Column',
      render: (val) => <span className="font-mono font-medium text-indigo-600">{val}</span>,
    },
    {
      key: 'original_name',
      label: 'Original Header',
      render: (val) => <span className="text-slate-600">{val}</span>,
    },
    {
      key: 'sql_type',
      label: 'SQLite Type',
      render: (val) => (
        <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[11px] font-medium text-slate-700">
          {val}
        </span>
      ),
    },
    {
      key: 'null_count',
      label: 'Missing Values',
      render: (_, row) => (
        <span className={row.null_count > 0 ? 'font-medium text-amber-700' : 'text-slate-600'}>
          {row.null_count} ({row.null_pct}%)
        </span>
      ),
    },
    { key: 'unique_count', label: 'Unique Values' },
    {
      key: 'sample_values',
      label: 'Sample Values',
      render: (val) => (
        <span className="text-slate-500">{val?.length > 0 ? val.join(', ') : '—'}</span>
      ),
    },
  ];

  const previewColumns = schema.map((col) => ({
    key: col.name,
    label: col.name,
  }));

  return (
    <div className="space-y-6">
      {/* Dataset Summary & Quality Indicators */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_2px_10px_rgba(15,23,42,0.03)]">
        <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base font-semibold text-slate-900">{profile.display_name}</h2>
              <StatusBadge tone={profile.is_sample ? 'violet' : 'indigo'}>
                {profile.is_sample ? 'Sample Dataset' : 'Uploaded Dataset'}
              </StatusBadge>
            </div>
            <p className="mt-1 text-xs text-slate-500">
              Table: <code className="rounded bg-slate-100 px-1.5 py-0.5 text-indigo-700">{profile.table_name}</code> · File:{' '}
              {profile.original_filename} · Loaded: {uploadedAt}
            </p>
          </div>

          <StatusBadge tone="success">
            <CheckCircle2 className="h-3.5 w-3.5" />
            Validated & Stored
          </StatusBadge>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <StatCard
            label="Total Rows"
            value={quality.row_count.toLocaleString()}
            icon={Rows3}
            accent="indigo"
          />
          <StatCard
            label="Total Columns"
            value={quality.col_count}
            icon={Columns3}
            accent="violet"
          />
          <StatCard
            label="Completeness"
            value={`${quality.completeness_pct}%`}
            subtext={`${quality.total_nulls} missing cell(s)`}
            icon={ShieldCheck}
            accent="emerald"
          />
          <StatCard
            label="Duplicate Rows"
            value={quality.duplicate_rows}
            icon={CopyCheck}
            accent="slate"
          />
        </div>

        {quality.warnings?.length > 0 && (
          <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3.5">
            <div className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-amber-800">
              <AlertTriangle className="h-4 w-4" />
              Data Quality Warnings
            </div>
            <ul className="list-inside list-disc space-y-0.5 text-xs text-amber-800/90">
              {quality.warnings.map((warning, idx) => (
                <li key={idx}>{warning}</li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Schema & Column Profile */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_2px_10px_rgba(15,23,42,0.03)]">
        <SectionHeader
          title="Sanitized Schema & Column Profile"
          subtitle="Normalized SQLite column identifiers, inferred types, null rates, and sample values"
        />
        <DataTable columns={schemaColumns} rows={schema} maxHeightClass="max-h-80" />
      </div>

      {/* Data Preview */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_2px_10px_rgba(15,23,42,0.03)]">
        <SectionHeader
          title={`Data Preview (First ${previewRows.length} Rows)`}
          subtitle="Queried from analytics_data.db using a strict read-only SQLite connection"
          right={
            <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500">
              <Table2 className="h-3.5 w-3.5 text-indigo-500" />
              Read-Only
            </span>
          }
        />
        <DataTable
          columns={previewColumns}
          rows={previewRows}
          monoHeaders
          emptyText="No preview rows available."
        />
      </div>
    </div>
  );
}
