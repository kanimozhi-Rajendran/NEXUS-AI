import { useEffect, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  FlaskConical,
  Info,
  Play,
  SlidersHorizontal,
} from 'lucide-react';
import ChartCard from '../components/common/ChartCard';
import DataTable from '../components/common/DataTable';
import EmptyState from '../components/common/EmptyState';
import PageHeader from '../components/common/PageHeader';
import SectionHeader from '../components/common/SectionHeader';
import StatCard from '../components/common/StatCard';
import StatusBadge from '../components/common/StatusBadge';

const ML_TASKS = [
  {
    id: 'regression',
    label: 'Regression',
    description: 'Predict numeric values such as sales, output, or billing.',
    needsTarget: true,
  },
  {
    id: 'classification',
    label: 'Classification',
    description: 'Predict discrete categories such as returns, defects, or defaults.',
    needsTarget: true,
  },
  {
    id: 'clustering',
    label: 'Clustering',
    description: 'Group records into distinct operational segments.',
    needsTarget: false,
  },
  {
    id: 'anomaly_detection',
    label: 'Anomaly Detection',
    description: 'Identify outlier rows such as sensor spikes or unusual amounts.',
    needsTarget: false,
  },
];

export default function MlLabPage({
  datasets,
  selectedProfile,
  onSelectDataset,
}) {
  const [selectedTask, setSelectedTask] = useState('classification');
  const [targetColumn, setTargetColumn] = useState('');
  const [selectedFeatures, setSelectedFeatures] = useState([]);
  const [validationError, setValidationError] = useState('');
  const [notice, setNotice] = useState('');

  const taskMeta = ML_TASKS.find((t) => t.id === selectedTask) || ML_TASKS[0];
  const columns = selectedProfile?.columns || [];

  useEffect(() => {
    if (columns.length > 0) {
      const defaultTarget = columns[columns.length - 1].name;
      setTargetColumn(defaultTarget);
      setSelectedFeatures(
        columns.filter((c) => c.name !== defaultTarget).map((c) => c.name)
      );
    } else {
      setTargetColumn('');
      setSelectedFeatures([]);
    }
    setValidationError('');
    setNotice('');
  }, [selectedProfile?.id]);

  const handleTargetChange = (nextTarget) => {
    setTargetColumn(nextTarget);
    setSelectedFeatures((prev) => prev.filter((col) => col !== nextTarget));
    setValidationError('');
  };

  const toggleFeature = (colName) => {
    setValidationError('');
    setSelectedFeatures((prev) =>
      prev.includes(colName)
        ? prev.filter((c) => c !== colName)
        : [...prev, colName]
    );
  };

  const availableFeatures = columns.filter(
    (c) => !taskMeta.needsTarget || c.name !== targetColumn
  );

  const handleRunModel = () => {
    setNotice('');
    setValidationError('');

    if (!selectedProfile) {
      setValidationError('Please select a dataset before running a model.');
      return;
    }
    if (selectedProfile.row_count < 30) {
      setValidationError(
        `Dataset has ${selectedProfile.row_count} rows. At least 30 rows are required for reliable ML evaluation.`
      );
      return;
    }
    if (taskMeta.needsTarget && !targetColumn) {
      setValidationError('Please select a target column for supervised learning.');
      return;
    }
    if (selectedFeatures.length === 0) {
      setValidationError('Select at least one feature column.');
      return;
    }

    setNotice(
      `The ML Lab backend (/api/ml/run for ${taskMeta.label}) is not yet implemented. Scikit-learn model training, evaluation metrics, and feature importance charts will be connected in Phase 5.`
    );
  };

  const historyColumns = [
    { key: 'run_id', label: 'Run ID' },
    { key: 'dataset', label: 'Dataset' },
    { key: 'task', label: 'Task' },
    { key: 'target', label: 'Target Column' },
    { key: 'primary_metric', label: 'Primary Metric' },
    { key: 'status', label: 'Status' },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="ML Lab"
        description="Configure Scikit-learn tasks with explicit dataset, target column, and feature selection."
        badge={<StatusBadge tone="warning">Backend Unavailable (Phase 5)</StatusBadge>}
        actions={
          <button
            type="button"
            onClick={handleRunModel}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:opacity-95"
          >
            <Play className="h-3.5 w-3.5" />
            Run Model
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
            <p className="font-semibold">ML Execution Not Connected Yet</p>
            <p className="mt-0.5 text-blue-800/90">{notice}</p>
          </div>
        </div>
      )}

      {/* Task & Column Configuration */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_2px_10px_rgba(15,23,42,0.03)] lg:col-span-6">
          <SectionHeader
            title="1. Select Machine Learning Task"
            subtitle="Choose a supervised or unsupervised workflow"
          />
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {ML_TASKS.map((task) => {
              const active = task.id === selectedTask;
              return (
                <button
                  key={task.id}
                  type="button"
                  onClick={() => {
                    setSelectedTask(task.id);
                    setValidationError('');
                    setNotice('');
                  }}
                  className={`rounded-xl border p-4 text-left transition ${
                    active
                      ? 'border-blue-600 bg-blue-50/70 ring-1 ring-blue-600/20'
                      : 'border-slate-200 bg-slate-50/50 hover:border-slate-300 hover:bg-white'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-slate-900">{task.label}</span>
                    <StatusBadge tone={task.needsTarget ? 'blue' : 'violet'}>
                      {task.needsTarget ? 'Supervised' : 'Unsupervised'}
                    </StatusBadge>
                  </div>
                  <p className="mt-1.5 text-xs text-slate-600">{task.description}</p>
                </button>
              );
            })}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_2px_10px_rgba(15,23,42,0.03)] lg:col-span-6">
          <SectionHeader
            title="2. Dataset, Target & Features"
            subtitle="Populated from your active SQLite dataset schema"
            right={<SlidersHorizontal className="h-4 w-4 text-slate-400" />}
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="block text-xs">
              <span className="mb-1.5 block font-medium text-slate-700">Dataset</span>
              <select
                value={selectedProfile?.id || ''}
                onChange={(e) => onSelectDataset(e.target.value)}
                disabled={datasets.length === 0}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-900 focus:border-blue-500 focus:outline-none disabled:bg-slate-100"
              >
                {datasets.length === 0 ? (
                  <option value="">No datasets loaded</option>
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
              <span className="mb-1.5 block font-medium text-slate-700">Target Column</span>
              <select
                value={targetColumn}
                onChange={(e) => handleTargetChange(e.target.value)}
                disabled={!taskMeta.needsTarget || columns.length === 0}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-900 focus:border-blue-500 focus:outline-none disabled:bg-slate-100 disabled:text-slate-400"
              >
                {!taskMeta.needsTarget ? (
                  <option value="">Not required for {taskMeta.label}</option>
                ) : columns.length === 0 ? (
                  <option value="">Select dataset first</option>
                ) : (
                  columns.map((col) => (
                    <option key={col.name} value={col.name}>
                      {col.name} ({col.sql_type})
                    </option>
                  ))
                )}
              </select>
            </label>
          </div>

          {/* Feature Selection */}
          <div className="mt-4">
            <div className="mb-2 flex items-center justify-between text-xs">
              <span className="font-medium text-slate-700">
                Feature Columns ({selectedFeatures.length}/{availableFeatures.length})
              </span>
              {availableFeatures.length > 0 && (
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedFeatures(availableFeatures.map((c) => c.name))}
                    className="font-medium text-blue-600 hover:text-blue-700"
                  >
                    Select All
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedFeatures([])}
                    className="font-medium text-slate-500 hover:text-slate-700"
                  >
                    Clear
                  </button>
                </div>
              )}
            </div>

            {availableFeatures.length === 0 ? (
              <p className="rounded-xl border border-dashed border-slate-200 bg-slate-50 px-3 py-4 text-center text-xs text-slate-500">
                Select a dataset to configure input features.
              </p>
            ) : (
              <div className="grid max-h-32 grid-cols-2 gap-1.5 overflow-y-auto rounded-xl border border-slate-200 bg-slate-50/70 p-2.5 sm:grid-cols-3">
                {availableFeatures.map((col) => {
                  const checked = selectedFeatures.includes(col.name);
                  return (
                    <label
                      key={col.name}
                      className="flex cursor-pointer items-center gap-1.5 truncate rounded-lg px-2 py-1 text-[11px] text-slate-700 hover:bg-white"
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleFeature(col.name)}
                        className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                      />
                      <span className="truncate font-mono">{col.name}</span>
                    </label>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Model Performance Metrics */}
      <div>
        <SectionHeader
          title="Model Performance Metrics"
          subtitle="Evaluation metrics will populate when Scikit-learn backend execution is connected"
        />
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <StatCard label="Primary Metric" value="—" subtext="R² / Accuracy / Silhouette" muted />
          <StatCard label="Secondary Metric" value="—" subtext="RMSE / F1 Score" muted />
          <StatCard label="Samples Evaluated" value="—" subtext="Train / Test split" muted />
          <StatCard label="Model Status" value="Unavailable" subtext="Pending Phase 5" muted />
        </div>
      </div>

      {/* Visualization & Execution History */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <ChartCard
            dark
            title="Results Visualization"
            subtitle="Feature importance, confusion matrix, or cluster scatter"
            badge={<StatusBadge tone="dark">Phase 5 Slot</StatusBadge>}
          >
            <div className="flex h-56 flex-col items-center justify-center rounded-xl border border-dashed border-white/15 bg-slate-950/40 p-6 text-center">
              <Activity className="mb-2 h-8 w-8 text-blue-400" />
              <p className="text-sm font-medium text-slate-200">No model run yet</p>
              <p className="mt-1 max-w-xs text-xs text-slate-400">
                Scikit-learn visualization plots will render here once Phase 5 is connected.
              </p>
            </div>
          </ChartCard>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_2px_10px_rgba(15,23,42,0.03)] lg:col-span-6">
          <SectionHeader
            title="Model Execution History"
            subtitle="Recorded Scikit-learn runs"
            right={<FlaskConical className="h-4 w-4 text-slate-400" />}
          />
          <DataTable columns={historyColumns} rows={[]} />
          <div className="mt-3">
            <EmptyState
              compact
              icon={FlaskConical}
              title="ML Lab backend not yet implemented"
              description="Execution history will track real runs once /api/ml/run is available in Phase 5."
            />
          </div>
        </div>
      </div>
    </div>
  );
}
