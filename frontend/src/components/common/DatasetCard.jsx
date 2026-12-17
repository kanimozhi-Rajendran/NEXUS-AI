import { Calendar, Database, Trash2 } from 'lucide-react';
import StatusBadge from './StatusBadge';

export default function DatasetCard({
  dataset,
  selected = false,
  onSelect,
  onDelete,
  compact = false,
}) {
  const formattedDate = dataset.created_at
    ? new Date(dataset.created_at).toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })
    : '—';

  return (
    <div
      className={`group rounded-xl border transition ${
        selected
          ? 'border-indigo-500 bg-indigo-50/50 shadow-sm ring-1 ring-indigo-500/20'
          : 'border-slate-200 bg-white hover:border-slate-300 hover:shadow-sm'
      } ${compact ? 'p-3' : 'p-4'}`}
    >
      <div className="flex items-start justify-between gap-2">
        <button
          type="button"
          onClick={() => onSelect?.(dataset.id)}
          className="min-w-0 flex-1 text-left"
        >
          <div className="flex flex-wrap items-center gap-2">
            <Database
              className={`h-4 w-4 shrink-0 ${
                selected ? 'text-indigo-600' : 'text-slate-400 group-hover:text-indigo-500'
              }`}
            />
            <p className="truncate text-sm font-semibold text-slate-900">
              {dataset.display_name}
            </p>
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
            <span className="capitalize">{dataset.industry_id}</span>
            <span className="tabular-nums">{dataset.row_count.toLocaleString()} rows</span>
            <span className="tabular-nums">{dataset.col_count} cols</span>
            <span className="inline-flex items-center gap-1">
              <Calendar className="h-3 w-3" />
              {formattedDate}
            </span>
          </div>
        </button>

        <div className="flex shrink-0 items-center gap-1.5">
          <StatusBadge tone={dataset.is_sample ? 'violet' : 'success'}>
            {dataset.is_sample ? 'Sample' : 'Uploaded'}
          </StatusBadge>
          {onDelete && (
            <button
              type="button"
              onClick={() => onDelete(dataset)}
              title="Delete dataset"
              aria-label={`Delete ${dataset.display_name}`}
              className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
