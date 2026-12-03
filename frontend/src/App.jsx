import { useEffect, useState } from 'react';
import { Activity, AlertCircle, Database, Layers, Trash2 } from 'lucide-react';
import {
  deleteDataset,
  fetchDatasetProfile,
  fetchDatasets,
  fetchHealth,
  uploadDataset,
} from './api/client';
import UploadPanel from './components/DataUpload/UploadPanel';
import DatasetProfiler from './components/DataUpload/DatasetProfiler';

const INDUSTRIES = [
  { id: 'retail', label: 'Retail', tier: 'Full Demo' },
  { id: 'manufacturing', label: 'Manufacturing', tier: 'Full Demo' },
  { id: 'healthcare', label: 'Healthcare', tier: 'Sample Config' },
  { id: 'banking', label: 'Banking', tier: 'Sample Config' },
];

export default function App() {
  const [activeIndustry, setActiveIndustry] = useState('retail');
  const [health, setHealth] = useState(null);
  const [datasets, setDatasets] = useState([]);
  const [selectedProfile, setSelectedProfile] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    fetchHealth()
      .then(setHealth)
      .catch(() => setHealth({ status: 'offline' }));
  }, []);

  const loadDatasets = async (industryId) => {
    try {
      const list = await fetchDatasets(industryId);
      setDatasets(list);
      if (list.length > 0) {
        const prof = await fetchDatasetProfile(list[0].id);
        setSelectedProfile(prof);
      } else {
        setSelectedProfile(null);
      }
    } catch (err) {
      setErrorMsg(err.message);
    }
  };

  useEffect(() => {
    setErrorMsg('');
    loadDatasets(activeIndustry);
  }, [activeIndustry]);

  const handleUpload = async (file, industryId, displayName) => {
    setIsUploading(true);
    setErrorMsg('');
    try {
      const profile = await uploadDataset(file, industryId, displayName);
      setSelectedProfile(profile);
      const list = await fetchDatasets(industryId);
      setDatasets(list);
    } catch (err) {
      setErrorMsg(err.message);
      throw err;
    } finally {
      setIsUploading(false);
    }
  };

  const handleSelectDataset = async (id) => {
    setErrorMsg('');
    try {
      const prof = await fetchDatasetProfile(id);
      setSelectedProfile(prof);
    } catch (err) {
      setErrorMsg(err.message);
    }
  };

  const handleDelete = async (id) => {
    setErrorMsg('');
    try {
      await deleteDataset(id);
      const list = await fetchDatasets(activeIndustry);
      setDatasets(list);
      if (selectedProfile?.id === id) {
        setSelectedProfile(list.length > 0 ? await fetchDatasetProfile(list[0].id) : null);
      }
    } catch (err) {
      setErrorMsg(err.message);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      {/* Top Bar */}
      <header className="border-b border-slate-800 bg-slate-900/80 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-3.5">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-600 font-bold text-white">
              N
            </div>
            <div>
              <h1 className="text-base font-bold tracking-tight text-white">NEXUS AI</h1>
              <p className="text-xs text-slate-400">
                Phase 1 · Core Skeleton & Data Ingestion Layer
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 rounded-full border border-slate-700 bg-slate-950 px-3 py-1 text-xs">
              <Activity
                className={`h-3.5 w-3.5 ${
                  health?.status === 'ok' ? 'text-emerald-400' : 'text-rose-400'
                }`}
              />
              <span className="text-slate-300">
                Backend: {health?.status === 'ok' ? 'Connected' : 'Offline'}
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-6 py-6 lg:grid-cols-12">
        {/* Left Sidebar: Industry Switcher + Registered Datasets */}
        <aside className="space-y-5 lg:col-span-4 xl:col-span-3">
          <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
            <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
              <Layers className="h-3.5 w-3.5" />
              Industry Profile
            </div>
            <div className="space-y-1.5">
              {INDUSTRIES.map((ind) => {
                const active = ind.id === activeIndustry;
                return (
                  <button
                    key={ind.id}
                    type="button"
                    onClick={() => setActiveIndustry(ind.id)}
                    className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm transition ${
                      active
                        ? 'bg-indigo-600 font-medium text-white'
                        : 'text-slate-300 hover:bg-slate-800'
                    }`}
                  >
                    <span>{ind.label}</span>
                    <span
                      className={`rounded px-1.5 py-0.5 text-[10px] ${
                        active ? 'bg-indigo-500 text-white' : 'bg-slate-800 text-slate-400'
                      }`}
                    >
                      {ind.tier}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
            <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
              <Database className="h-3.5 w-3.5" />
              Datasets ({datasets.length})
            </div>

            {datasets.length === 0 ? (
              <p className="text-xs text-slate-500">
                No datasets uploaded yet for <span className="capitalize">{activeIndustry}</span>.
              </p>
            ) : (
              <ul className="space-y-2">
                {datasets.map((ds) => {
                  const isSelected = selectedProfile?.id === ds.id;
                  return (
                    <li
                      key={ds.id}
                      className={`flex items-center justify-between rounded-lg border p-2.5 text-xs transition ${
                        isSelected
                          ? 'border-indigo-500 bg-indigo-950/40'
                          : 'border-slate-800 bg-slate-950/50 hover:border-slate-700'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => handleSelectDataset(ds.id)}
                        className="flex-1 text-left"
                      >
                        <p className="font-medium text-white">{ds.display_name}</p>
                        <p className="text-[11px] text-slate-400">
                          {ds.row_count.toLocaleString()} rows · {ds.col_count} cols
                        </p>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(ds.id)}
                        title="Delete dataset"
                        className="ml-2 rounded p-1 text-slate-500 hover:bg-slate-800 hover:text-rose-400"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </aside>

        {/* Right Workspace: Upload + Profiler */}
        <section className="space-y-5 lg:col-span-8 xl:col-span-9">
          {errorMsg && (
            <div className="flex items-center gap-2 rounded-xl border border-rose-800 bg-rose-950/60 px-4 py-3 text-sm text-rose-200">
              <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
              <span>{errorMsg}</span>
            </div>
          )}

          <UploadPanel
            activeIndustry={activeIndustry}
            onUpload={handleUpload}
            isUploading={isUploading}
          />

          <DatasetProfiler profile={selectedProfile} />
        </section>
      </main>
    </div>
  );
}
