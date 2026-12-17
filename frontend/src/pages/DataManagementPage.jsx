import { useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  Database,
  Eye,
  Search,
  Sparkles,
  Trash2,
  UploadCloud,
} from 'lucide-react';
import ConfirmationDialog from '../components/common/ConfirmationDialog';
import DataTable from '../components/common/DataTable';
import EmptyState from '../components/common/EmptyState';
import LoadingState from '../components/common/LoadingState';
import PageHeader from '../components/common/PageHeader';
import SectionHeader from '../components/common/SectionHeader';
import StatusBadge from '../components/common/StatusBadge';
import DatasetProfiler from '../components/DataUpload/DatasetProfiler';
import UploadPanel from '../components/DataUpload/UploadPanel';

export default function DataManagementPage({
  industries,
  activeIndustry,
  onIndustryChange,
  allDatasets,
  selectedProfile,
  onSelectDataset,
  onUpload,
  onLoadSample,
  onDeleteDataset,
  isUploading,
  isLoadingSample,
  isLoadingProfile,
  errorMsg,
}) {
  const uploadSectionRef = useRef(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [industryFilter, setIndustryFilter] = useState('all');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const activeIndustryInfo = industries.find((i) => i.id === activeIndustry);

  const filteredDatasets = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allDatasets.filter((ds) => {
      const matchesIndustry =
        industryFilter === 'all' || ds.industry_id === industryFilter;
      const matchesSearch =
        !q ||
        ds.display_name.toLowerCase().includes(q) ||
        ds.original_filename.toLowerCase().includes(q);
      return matchesIndustry && matchesSearch;
    });
  }, [allDatasets, industryFilter, searchQuery]);

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      await onDeleteDataset(deleteTarget.id);
      setDeleteTarget(null);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleScrollToUpload = () => {
    uploadSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const industryName = (id) => industries.find((i) => i.id === id)?.label || id;

  const tableColumns = [
    {
      key: 'display_name',
      label: 'Dataset Name',
      render: (val, row) => (
        <div>
          <p className="font-medium text-slate-900">{val}</p>
          <p className="text-[11px] text-slate-400">{row.original_filename}</p>
        </div>
      ),
    },
    {
      key: 'industry_id',
      label: 'Industry',
      render: (val) => <span className="text-slate-600">{industryName(val)}</span>,
    },
    {
      key: 'row_count',
      label: 'Rows',
      render: (val) => <span className="tabular-nums">{val.toLocaleString()}</span>,
    },
    {
      key: 'col_count',
      label: 'Columns',
      render: (val) => <span className="tabular-nums">{val}</span>,
    },
    {
      key: 'created_at',
      label: 'Uploaded',
      render: (val) => (
        <span className="text-slate-500">
          {val ? new Date(val).toLocaleDateString() : '—'}
        </span>
      ),
    },
    {
      key: 'is_sample',
      label: 'Status',
      render: (val) => (
        <StatusBadge tone={val ? 'violet' : 'success'}>
          {val ? 'Sample' : 'Ready'}
        </StatusBadge>
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (_, row) => {
        const isActive = selectedProfile?.id === row.id;
        return (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onSelectDataset(row.id, row.industry_id)}
              className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-semibold transition ${
                isActive
                  ? 'border-blue-600 bg-blue-600 text-white'
                  : 'border-blue-200 bg-blue-50/70 text-blue-600 hover:bg-blue-100'
              }`}
            >
              <Eye className="h-3.5 w-3.5" />
              {isActive ? 'Viewing' : 'View'}
            </button>
            <button
              type="button"
              onClick={() => setDeleteTarget(row)}
              aria-label={`Delete ${row.display_name}`}
              className="inline-flex items-center rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        );
      },
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Data Management"
        description="Upload CSV or Excel datasets, load prepared industry samples, inspect data quality, and manage stored tables."
        actions={
          <>
            <button
              type="button"
              onClick={handleScrollToUpload}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:opacity-95"
            >
              <UploadCloud className="h-4 w-4" />
              Upload Dataset
            </button>
            <button
              type="button"
              onClick={() => onLoadSample(activeIndustry)}
              disabled={isLoadingSample}
              className="inline-flex items-center gap-2 rounded-xl border border-blue-200 bg-white px-4 py-2 text-xs font-semibold text-blue-700 shadow-sm transition hover:bg-blue-50 disabled:opacity-50"
            >
              <Sparkles className="h-4 w-4" />
              {isLoadingSample
                ? 'Loading Sample...'
                : `Load ${activeIndustryInfo?.label || activeIndustry} Sample`}
            </button>
          </>
        }
      />

      {errorMsg && (
        <div className="flex items-center gap-2 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Upload Area with Target Industry Selector */}
      <div
        ref={uploadSectionRef}
        className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_2px_10px_rgba(15,23,42,0.03)]"
      >
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-semibold text-slate-900">1. Choose Upload Industry</h3>
            <p className="text-xs text-slate-500">
              Select the industry module to associate with uploaded datasets or sample loads.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {industries.map((ind) => {
              const active = ind.id === activeIndustry;
              return (
                <button
                  key={ind.id}
                  type="button"
                  onClick={() => onIndustryChange(ind.id)}
                  className={`rounded-xl border px-3 py-1.5 text-xs font-medium transition ${
                    active
                      ? 'border-blue-600 bg-blue-600 text-white shadow-sm'
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300 hover:bg-white'
                  }`}
                >
                  {ind.label}
                </button>
              );
            })}
          </div>
        </div>

        <UploadPanel
          activeIndustry={activeIndustry}
          onUpload={onUpload}
          isUploading={isUploading}
        />
      </div>

      {/* Dataset Listing with Search & Industry Filter */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_2px_10px_rgba(15,23,42,0.03)]">
        <SectionHeader
          title={`Dataset Registry (${filteredDatasets.length})`}
          subtitle="Search, filter, preview, or delete datasets stored in SQLite"
          right={
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search datasets..."
                  aria-label="Search datasets"
                  className="w-48 rounded-xl border border-slate-200 bg-slate-50 py-1.5 pl-8 pr-3 text-xs text-slate-800 placeholder-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none sm:w-56"
                />
              </div>

              <select
                value={industryFilter}
                onChange={(e) => setIndustryFilter(e.target.value)}
                aria-label="Filter datasets by industry"
                className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 focus:border-blue-500 focus:bg-white focus:outline-none"
              >
                <option value="all">All Industries</option>
                {industries.map((ind) => (
                  <option key={ind.id} value={ind.id}>
                    {ind.label}
                  </option>
                ))}
              </select>
            </div>
          }
        />

        {allDatasets.length === 0 ? (
          <EmptyState
            compact
            icon={Database}
            title="No datasets uploaded yet"
            description="Upload a CSV or Excel file above, or click Load Sample to populate your first dataset."
          />
        ) : filteredDatasets.length === 0 ? (
          <EmptyState
            compact
            icon={Search}
            title="No matching datasets"
            description="Try clearing your search query or switching the industry filter to All Industries."
            action={
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setIndustryFilter('all');
                }}
                className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                Reset Filters
              </button>
            }
          />
        ) : (
          <DataTable columns={tableColumns} rows={filteredDatasets} maxHeightClass="max-h-80" />
        )}
      </div>

      {/* Dataset Profile & Preview */}
      {isLoadingProfile ? (
        <LoadingState label="Loading dataset profile & preview..." rows={4} />
      ) : (
        <DatasetProfiler profile={selectedProfile} />
      )}

      <ConfirmationDialog
        open={Boolean(deleteTarget)}
        title="Delete Dataset"
        message={
          deleteTarget
            ? `Are you sure you want to permanently remove "${deleteTarget.display_name}" and its SQLite table (${deleteTarget.table_name})?`
            : ''
        }
        confirmLabel="Delete Dataset"
        destructive
        isBusy={isDeleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => !isDeleting && setDeleteTarget(null)}
      />
    </div>
  );
}
