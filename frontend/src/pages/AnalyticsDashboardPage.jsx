import { useState } from 'react';
import {
  BarChart3,
  Calendar,
  LineChart,
  PieChart,
  RefreshCw,
} from 'lucide-react';
import ChartCard from '../components/common/ChartCard';
import EmptyState from '../components/common/EmptyState';
import PageHeader from '../components/common/PageHeader';
import SectionHeader from '../components/common/SectionHeader';
import StatCard from '../components/common/StatCard';
import StatusBadge from '../components/common/StatusBadge';

export default function AnalyticsDashboardPage({
  activeIndustryInfo,
  datasets,
  selectedProfile,
  onSelectDataset,
  onRefreshProfile,
  isRefreshing,
  onNavigate,
}) {
  const [dateRange, setDateRange] = useState('all');

  const kpis = activeIndustryInfo?.kpis || [];
  const recommendedCharts = activeIndustryInfo?.recommended_charts || [];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Analytics Dashboard"
        description="Industry-configured operational KPIs and interactive visualization layout."
        badge={<StatusBadge tone="warning">Live Charts Pending (Phase 4)</StatusBadge>}
        actions={
          <button
            type="button"
            onClick={() => selectedProfile && onRefreshProfile(selectedProfile.id)}
            disabled={!selectedProfile || isRefreshing}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        }
      />

      {/* Filter Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_2px_10px_rgba(15,23,42,0.03)]">
        <div className="flex flex-wrap items-center gap-3">
          <label className="flex items-center gap-2 text-xs">
            <span className="font-medium text-slate-500">Dataset:</span>
            <select
              value={selectedProfile?.id || ''}
              onChange={(e) => onSelectDataset(e.target.value)}
              disabled={datasets.length === 0}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-800 focus:border-blue-500 focus:outline-none disabled:opacity-50"
            >
              {datasets.length === 0 ? (
                <option value="">No datasets in industry</option>
              ) : (
                datasets.map((ds) => (
                  <option key={ds.id} value={ds.id}>
                    {ds.display_name}
                  </option>
                ))
              )}
            </select>
          </label>

          <label className="flex items-center gap-2 text-xs">
            <Calendar className="h-3.5 w-3.5 text-slate-400" />
            <span className="font-medium text-slate-500">Time Window:</span>
            <select
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value)}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-800 focus:border-blue-500 focus:outline-none"
            >
              <option value="all">All Dates</option>
              <option value="30d">Last 30 Days (Phase 4)</option>
              <option value="90d">Last 90 Days (Phase 4)</option>
              <option value="ytd">Year to Date (Phase 4)</option>
            </select>
          </label>
        </div>

        <span className="text-xs text-slate-500">
          Industry Config:{' '}
          <strong className="text-slate-800">{activeIndustryInfo?.label || '—'}</strong>
        </span>
      </div>

      {/* Industry KPI Definitions */}
      <div>
        <SectionHeader
          title="Industry KPI Indicators"
          subtitle="Operational KPI definitions loaded from your industry config (values populate when Phase 4 query engine connects)"
        />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {kpis.slice(0, 4).map((kpi) => (
            <StatCard
              key={kpi.id}
              label={kpi.label}
              value="—"
              subtext={kpi.description || 'Awaiting Phase 4 aggregation'}
              muted
            />
          ))}
        </div>
      </div>

      {/* Visualization Containers */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <ChartCard
            dark
            title={recommendedCharts[0]?.title || 'Primary Trend Chart'}
            subtitle={
              recommendedCharts[0]?.description ||
              'Time-series performance across active dataset periods'
            }
            badge={<StatusBadge tone="dark">Plotly Slot · Phase 4</StatusBadge>}
            footer="Will render interactive Plotly chart from /api/dashboard/{dataset_id} in Phase 4."
          >
            <div className="flex h-64 flex-col items-center justify-center rounded-xl border border-dashed border-white/15 bg-slate-950/40 p-6 text-center">
              <LineChart className="mb-2 h-8 w-8 text-blue-400" />
              <p className="text-sm font-medium text-slate-200">Trend Chart Not Connected</p>
              <p className="mt-1 max-w-sm text-xs text-slate-400">
                Plotly visualization will populate here once backend dashboard aggregation is implemented.
              </p>
            </div>
          </ChartCard>
        </div>

        <div className="lg:col-span-4">
          <ChartCard
            title={recommendedCharts[2]?.title || 'Segment Breakdown'}
            subtitle={
              recommendedCharts[2]?.description ||
              'Operational share by region or segment'
            }
            badge={<StatusBadge tone="neutral">Plotly Slot</StatusBadge>}
          >
            <div className="flex h-64 flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50 p-6 text-center">
              <PieChart className="mb-2 h-8 w-8 text-violet-500" />
              <p className="text-sm font-medium text-slate-800">Distribution Chart Slot</p>
              <p className="mt-1 text-xs text-slate-500">
                Awaiting Phase 4 backend aggregation.
              </p>
            </div>
          </ChartCard>
        </div>

        <div className="lg:col-span-12">
          <ChartCard
            title={recommendedCharts[1]?.title || 'Category Comparison'}
            subtitle={
              recommendedCharts[1]?.description ||
              'Side-by-side operational comparison'
            }
            badge={<StatusBadge tone="neutral">Plotly Slot · Phase 4</StatusBadge>}
          >
            <div className="flex h-52 flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50 p-6 text-center">
              <BarChart3 className="mb-2 h-8 w-8 text-blue-500" />
              <p className="text-sm font-medium text-slate-800">Comparison Chart Slot</p>
              <p className="mt-1 max-w-md text-xs text-slate-500">
                Interactive Plotly bar comparison will render here once Phase 4 is connected.
              </p>
            </div>
          </ChartCard>
        </div>
      </div>

      {/* Real Active Dataset Summary */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_2px_10px_rgba(15,23,42,0.03)]">
        <SectionHeader
          title="Selected Dataset Overview"
          subtitle="Verified structural metrics from SQLite profiling"
        />

        {!selectedProfile ? (
          <EmptyState
            compact
            icon={BarChart3}
            title="No active dataset selected"
            description="Upload or load a sample dataset in Data Management to view dataset summary metrics."
            action={
              <button
                type="button"
                onClick={() => onNavigate('data')}
                className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
              >
                Open Data Management
              </button>
            }
          />
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <StatCard label="Dataset" value={selectedProfile.display_name} />
            <StatCard
              label="Total Rows"
              value={selectedProfile.quality.row_count.toLocaleString()}
            />
            <StatCard label="Total Columns" value={selectedProfile.quality.col_count} />
            <StatCard
              label="Completeness"
              value={`${selectedProfile.quality.completeness_pct}%`}
            />
          </div>
        )}
      </div>
    </div>
  );
}
