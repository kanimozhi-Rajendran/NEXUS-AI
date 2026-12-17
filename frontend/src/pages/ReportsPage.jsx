import { useState } from 'react';
import { AlertTriangle, FilePlus2, FileText, Info } from 'lucide-react';
import DataTable from '../components/common/DataTable';
import EmptyState from '../components/common/EmptyState';
import PageHeader from '../components/common/PageHeader';
import SectionHeader from '../components/common/SectionHeader';
import StatCard from '../components/common/StatCard';
import StatusBadge from '../components/common/StatusBadge';

const REPORT_TYPES = [
  { id: 'executive_summary', label: 'Executive Summary (HTML / Markdown)' },
  { id: 'data_quality', label: 'Data Quality & Schema Audit' },
  { id: 'kpi_snapshot', label: 'Industry KPI Snapshot' },
];

export default function ReportsPage({
  datasets,
  selectedProfile,
  onSelectDataset,
  onNavigate,
}) {
  const [reportType, setReportType] = useState(REPORT_TYPES[0].id);
  const [validationError, setValidationError] = useState('');
  const [notice, setNotice] = useState('');

  const handleGenerate = () => {
    setValidationError('');
    setNotice('');
    if (!selectedProfile) {
      setValidationError('Please select a dataset before generating a report.');
      return;
    }
    setNotice(
      `Report generation (/api/reports/export) is not yet implemented. Real HTML and Markdown report downloads for "${selectedProfile.display_name}" will be enabled in Phase 5.`
    );
  };

  const reportColumns = [
    { key: 'report_name', label: 'Report Name' },
    { key: 'dataset_name', label: 'Dataset Name' },
    { key: 'report_type', label: 'Report Type' },
    { key: 'created_date', label: 'Created Date' },
    { key: 'preview', label: 'Preview' },
    { key: 'download', label: 'Download' },
    { key: 'delete', label: 'Delete' },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Reports"
        description="Generate, preview, and download executive analytics reports from verified dataset results."
        badge={<StatusBadge tone="warning">Backend Unavailable (Phase 5)</StatusBadge>}
        actions={
          <button
            type="button"
            onClick={handleGenerate}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:opacity-95"
          >
            <FilePlus2 className="h-4 w-4" />
            Generate Report
          </button>
        }
      />

      {validationError && (
        <div className="flex items-center gap-2.5 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-800">
          <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" />
          <span>{validationError}</span>
        </div>
      )}

      {notice && (
        <div className="flex items-start gap-2.5 rounded-2xl border border-blue-200 bg-blue-50 px-4 py-3 text-xs text-blue-900">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
          <div>
            <p className="font-semibold">Reporting Backend Not Connected Yet</p>
            <p className="mt-0.5 text-blue-800/90">{notice}</p>
          </div>
        </div>
      )}

      {/* Report Configuration Toolbar */}
      <div className="grid grid-cols-1 gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_2px_10px_rgba(15,23,42,0.03)] sm:grid-cols-2">
        <label className="block text-xs">
          <span className="mb-1.5 block font-medium text-slate-700">Target Dataset</span>
          <select
            value={selectedProfile?.id || ''}
            onChange={(e) => onSelectDataset(e.target.value)}
            disabled={datasets.length === 0}
            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-900 focus:border-blue-500 focus:outline-none disabled:bg-slate-100"
          >
            {datasets.length === 0 ? (
              <option value="">No datasets available</option>
            ) : (
              datasets.map((ds) => (
                <option key={ds.id} value={ds.id}>
                  {ds.display_name} ({ds.row_count} rows)
                </option>
              ))
            )}
          </select>
        </label>

        <label className="block text-xs">
          <span className="mb-1.5 block font-medium text-slate-700">Report Type</span>
          <select
            value={reportType}
            onChange={(e) => setReportType(e.target.value)}
            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-900 focus:border-blue-500 focus:outline-none"
          >
            {REPORT_TYPES.map((rt) => (
              <option key={rt.id} value={rt.id}>
                {rt.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      {/* Overview Stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          label="Generated Reports"
          value={0}
          subtext="No reports generated yet"
          icon={FileText}
          accent="blue"
        />
        <StatCard
          label="Selected Dataset"
          value={selectedProfile ? selectedProfile.display_name : 'None'}
          subtext={
            selectedProfile
              ? `${selectedProfile.row_count.toLocaleString()} rows ready`
              : 'Select a dataset above'
          }
          accent="purple"
        />
        <StatCard
          label="Supported Formats"
          value="HTML / MD"
          subtext="Pending Phase 5 backend"
          accent="amber"
          muted
        />
      </div>

      {/* Report Listing Table */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_2px_10px_rgba(15,23,42,0.03)]">
        <SectionHeader
          title="Report History"
          subtitle="Preview, download, and delete controls activate once Phase 5 reporting connects"
        />

        <DataTable columns={reportColumns} rows={[]} />

        <div className="mt-4">
          <EmptyState
            icon={FileText}
            title="No reports generated yet"
            description="Real downloadable reports are not created until the Phase 5 reporting backend (/api/reports/export) is implemented."
            action={
              <button
                type="button"
                onClick={() => onNavigate('data')}
                className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                Review Datasets in Data Management
              </button>
            }
          />
        </div>
      </div>
    </div>
  );
}
