import { useState } from 'react';
import {
  Activity,
  AlertCircle,
  ArrowRight,
  Building2,
  Clock,
  Database,
  FileText,
  MessageSquareText,
  UploadCloud,
  X,
} from 'lucide-react';
import DataTable from '../components/common/DataTable';
import EmptyState from '../components/common/EmptyState';
import StatCard from '../components/common/StatCard';
import StatusBadge from '../components/common/StatusBadge';

function AnalyticsLaptopIllustration() {
  return (
    <svg
      viewBox="0 0 360 200"
      className="h-40 w-full max-w-[320px] select-none sm:h-44"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="screenGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#0F172A" />
          <stop offset="100%" stopColor="#1E1B4B" />
        </linearGradient>
        <linearGradient id="barGrad" x1="0%" y1="100%" x2="0%" y2="0%">
          <stop offset="0%" stopColor="#2563EB" />
          <stop offset="100%" stopColor="#38BDF8" />
        </linearGradient>
        <linearGradient id="chipGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#3B82F6" />
          <stop offset="100%" stopColor="#8B5CF6" />
        </linearGradient>
      </defs>

      {/* Subtle Orbit Ring */}
      <ellipse
        cx="175"
        cy="108"
        rx="145"
        ry="62"
        fill="none"
        stroke="#60A5FA"
        strokeOpacity="0.35"
        strokeWidth="1.5"
        strokeDasharray="4 4"
      />

      {/* Laptop Screen */}
      <rect x="62" y="28" width="186" height="114" rx="10" fill="#1E293B" stroke="#93C5FD" strokeOpacity="0.45" strokeWidth="1.5" />
      <rect x="70" y="36" width="170" height="98" rx="6" fill="url(#screenGrad)" />

      {/* Chart Bars on Screen */}
      <rect x="86" y="96" width="14" height="24" rx="3" fill="url(#barGrad)" />
      <rect x="106" y="84" width="14" height="36" rx="3" fill="url(#barGrad)" />
      <rect x="126" y="72" width="14" height="48" rx="3" fill="url(#barGrad)" />
      <rect x="146" y="60" width="14" height="60" rx="3" fill="url(#barGrad)" />
      <rect x="166" y="76" width="14" height="44" rx="3" fill="#818CF8" />

      {/* Trend Line */}
      <path
        d="M88 86 L112 72 L134 62 L156 48 L178 58"
        fill="none"
        stroke="#38BDF8"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="156" cy="48" r="3.5" fill="#38BDF8" />

      {/* Pie Widget */}
      <circle cx="208" cy="70" r="18" fill="#1E3A8A" stroke="#38BDF8" strokeWidth="2" />
      <path d="M208 70 L208 52 A18 18 0 0 1 224 78 Z" fill="#38BDF8" />
      <rect x="192" y="98" width="32" height="6" rx="3" fill="#334155" />
      <rect x="192" y="109" width="22" height="6" rx="3" fill="#475569" />

      {/* Laptop Base */}
      <path d="M40 144 L270 144 L286 160 C288 162 286 166 282 166 L28 166 C24 166 22 162 24 160 Z" fill="#CBD5E1" />
      <rect x="132" y="148" width="46" height="4" rx="2" fill="#94A3B8" />

      {/* Floating AI Chip */}
      <g transform="translate(244, 24)">
        <rect x="12" y="12" width="54" height="54" rx="12" fill="url(#chipGrad)" stroke="#E0E7FF" strokeWidth="1.5" />
        <text x="39" y="45" textAnchor="middle" fill="#FFFFFF" fontSize="18" fontWeight="700" fontFamily="sans-serif">
          AI
        </text>
        {/* Pins */}
        <path d="M26 4v8M39 4v8M52 4v8M26 66v8M39 66v8M52 66v8M4 26h8M4 39h8M4 52h8M66 26h8M66 39h8M66 52h8" stroke="#6366F1" strokeWidth="2.5" strokeLinecap="round" />
      </g>

      {/* Sparkles */}
      <circle cx="42" cy="54" r="3" fill="#38BDF8" />
      <circle cx="318" cy="118" r="3.5" fill="#8B5CF6" />
    </svg>
  );
}

export default function OverviewPage({
  industries,
  allDatasets,
  allDatasetsError,
  onSelectDatasetAndGo,
  onLoadSampleAndGo,
  onNavigate,
}) {
  const [sampleModalOpen, setSampleModalOpen] = useState(false);
  const [loadingIndustryId, setLoadingIndustryId] = useState('');
  const [sampleError, setSampleError] = useState('');

  const recentDatasets = allDatasets.slice(0, 5);

  const industryLabel = (industryId) => {
    const found = industries.find((ind) => ind.id === industryId);
    return found ? found.label : industryId;
  };

  const handleLoadSampleClick = async (industryId) => {
    setSampleError('');
    setLoadingIndustryId(industryId);
    try {
      await onLoadSampleAndGo(industryId);
      setSampleModalOpen(false);
    } catch (err) {
      setSampleError(err.message || 'Unable to load sample dataset.');
    } finally {
      setLoadingIndustryId('');
    }
  };

  const recentColumns = [
    {
      key: 'display_name',
      label: 'Dataset Name',
      render: (val) => (
        <span className="block max-w-[180px] truncate font-medium text-slate-800" title={val}>
          {val}
        </span>
      ),
    },
    {
      key: 'industry_id',
      label: 'Industry',
      render: (val) => (
        <span className="block max-w-[130px] truncate text-slate-600" title={industryLabel(val)}>
          {industryLabel(val)}
        </span>
      ),
    },
    {
      key: 'row_count',
      label: 'Rows',
      render: (val) => <span className="tabular-nums text-slate-700">{val.toLocaleString()}</span>,
    },
    {
      key: 'col_count',
      label: 'Columns',
      render: (val) => <span className="tabular-nums text-slate-700">{val}</span>,
    },
    {
      key: 'is_sample',
      label: 'Status',
      render: () => (
        <StatusBadge tone="success" dot dotColor="bg-emerald-500">
          Ready
        </StatusBadge>
      ),
    },
    {
      key: 'action',
      label: 'Action',
      render: (_, row) => (
        <button
          type="button"
          onClick={() => onSelectDatasetAndGo(row.industry_id, row.id, 'data')}
          className="rounded-lg border border-blue-200 bg-blue-50/70 px-3 py-1 text-xs font-semibold text-blue-600 transition hover:bg-blue-100"
        >
          View
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* A. Welcome Banner */}
      <section className="relative overflow-hidden rounded-2xl border border-blue-100 bg-gradient-to-r from-[#DCE9FF] via-[#EDF3FF] to-[#E2E6FF] px-6 py-6 shadow-sm sm:px-8 sm:py-7">
        {/* Soft decorative wave matching reference */}
        <svg
          viewBox="0 0 1200 220"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 h-full w-full opacity-50"
          aria-hidden="true"
        >
          <path
            d="M0,180 C280,100 540,230 820,130 C980,72 1100,115 1200,70 L1200,220 L0,220 Z"
            fill="#C7DBFF"
            fillOpacity="0.45"
          />
          <path
            d="M720,0 C820,90 980,140 1200,60 L1200,0 Z"
            fill="#A5B4FC"
            fillOpacity="0.22"
          />
        </svg>

        <div className="relative z-10 flex flex-col items-center justify-between gap-6 lg:flex-row">
          <div className="max-w-xl text-center lg:text-left">
            <span className="inline-flex items-center rounded-full border border-blue-200/80 bg-white/80 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-blue-700">
              Welcome to NEXUS AI
            </span>
            <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              Turn Your Data into{' '}
              <span className="bg-gradient-to-r from-blue-600 to-violet-600 bg-clip-text text-transparent">
                Powerful Insights
              </span>
            </h2>
            <p className="mt-2 text-sm font-medium text-slate-600">
              Upload &bull; Analyse &bull; Visualize &bull; Get Insights
            </p>

            <div className="mt-5 flex flex-wrap items-center justify-center gap-3 lg:justify-start">
              <button
                type="button"
                onClick={() => onNavigate('data')}
                className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-blue-600 to-violet-600 px-5 py-2.5 text-xs font-semibold text-white shadow-md shadow-blue-600/20 transition hover:opacity-95"
              >
                <UploadCloud className="h-4 w-4" />
                Upload Dataset
                <ArrowRight className="h-3.5 w-3.5" />
              </button>

              <button
                type="button"
                onClick={() => {
                  setSampleError('');
                  setSampleModalOpen(true);
                }}
                className="inline-flex items-center gap-2 rounded-full border border-slate-300/90 bg-white/95 px-5 py-2.5 text-xs font-semibold text-slate-800 shadow-sm transition hover:bg-white"
              >
                <Database className="h-4 w-4 text-blue-600" />
                Explore Sample Datasets
              </button>
            </div>
          </div>

          <div className="shrink-0">
            <AnalyticsLaptopIllustration />
          </div>
        </div>
      </section>

      {allDatasetsError && (
        <div className="flex items-center gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700">
          <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
          <span>Unable to reach the backend dataset registry: {allDatasetsError}</span>
        </div>
      )}

      {/* B. Summary Cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total Datasets"
          value={allDatasetsError ? 'Unavailable' : allDatasets.length}
          subtext="Stored in local SQLite"
          icon={Database}
          accent="blue"
          showSparkline
          muted={Boolean(allDatasetsError)}
        />
        <StatCard
          label="Available Industries"
          value={industries.length}
          subtext="Active domain profiles"
          icon={Building2}
          accent="purple"
          showSparkline
        />
        <StatCard
          label="AI Queries"
          value="—"
          subtext="Not connected yet"
          icon={MessageSquareText}
          accent="emerald"
          showSparkline
          muted
        />
        <StatCard
          label="Generated Reports"
          value="—"
          subtext="Not connected yet"
          icon={FileText}
          accent="amber"
          showSparkline
          muted
        />
      </section>

      {/* C. Recent Datasets & D. Recent Activity */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_2px_10px_rgba(15,23,42,0.03)] lg:col-span-8">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-slate-600" />
              <h3 className="text-sm font-semibold text-slate-900">Recent Datasets</h3>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('data')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700"
            >
              View All
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          {recentDatasets.length === 0 ? (
            <EmptyState
              compact
              icon={Database}
              title="No datasets uploaded yet"
              description="Upload a CSV or Excel file or load a sample dataset above to see it here."
            />
          ) : (
            <DataTable
              columns={recentColumns}
              rows={recentDatasets}
              compact
              maxHeightClass="max-h-72"
            />
          )}
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_2px_10px_rgba(15,23,42,0.03)] lg:col-span-4">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Activity className="h-4 w-4 text-blue-600" />
              <h3 className="text-sm font-semibold text-slate-900">Recent Activity</h3>
            </div>
          </div>

          <EmptyState
            compact
            icon={Activity}
            title="No activity recorded yet"
            description="Backend activity logging for AI queries, ML runs, and generated reports is not implemented yet."
          />
        </div>
      </section>

      {/* Explore Sample Datasets Modal */}
      {sampleModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-xl rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl">
            <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-base font-semibold text-slate-900">Explore Sample Datasets</h3>
                <p className="mt-0.5 text-xs text-slate-500">
                  Select a prepared industry dataset to load into SQLite and inspect.
                </p>
              </div>
              <button
                type="button"
                onClick={() => !loadingIndustryId && setSampleModalOpen(false)}
                aria-label="Close sample datasets modal"
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {sampleError && (
              <div className="mb-4 flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{sampleError}</span>
              </div>
            )}

            <div className="space-y-3">
              {industries.map((ind) => {
                const isBusy = loadingIndustryId === ind.id;
                return (
                  <div
                    key={ind.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 p-3.5 transition hover:border-blue-200"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-slate-900">{ind.label}</p>
                      <p className="mt-0.5 text-xs text-slate-500">{ind.description}</p>
                    </div>
                    <button
                      type="button"
                      disabled={Boolean(loadingIndustryId)}
                      onClick={() => handleLoadSampleClick(ind.id)}
                      className="shrink-0 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:opacity-95 disabled:opacity-50"
                    >
                      {isBusy ? 'Loading...' : 'Load Sample'}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
