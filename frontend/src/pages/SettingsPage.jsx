import { useState } from 'react';
import { CheckCircle2, Monitor, Server, Settings, User } from 'lucide-react';
import PageHeader from '../components/common/PageHeader';
import SectionHeader from '../components/common/SectionHeader';
import StatusBadge from '../components/common/StatusBadge';

export default function SettingsPage({
  industries,
  activeIndustry,
  onIndustryChange,
  previewLimit,
  onPreviewLimitChange,
  sidebarCollapsed,
  onSetSidebarCollapsed,
  health,
}) {
  const [draftIndustry, setDraftIndustry] = useState(activeIndustry);
  const [draftLimit, setDraftLimit] = useState(previewLimit);
  const [draftCollapsed, setDraftCollapsed] = useState(sidebarCollapsed);
  const [savedBanner, setSavedBanner] = useState(false);

  const handleSave = (e) => {
    e.preventDefault();
    onIndustryChange(draftIndustry);
    onPreviewLimitChange(Number(draftLimit));
    onSetSidebarCollapsed(draftCollapsed);
    setSavedBanner(true);
    setTimeout(() => setSavedBanner(false), 3000);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Settings"
        description="Manage workspace defaults, sidebar layout, and inspect live backend connection status."
        badge={<StatusBadge tone="blue">Local Preferences</StatusBadge>}
      />

      {savedBanner && (
        <div className="flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-800">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
          <span>Workspace preferences saved to your local browser session.</span>
        </div>
      )}

      <form onSubmit={handleSave} className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* General Preferences */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_2px_10px_rgba(15,23,42,0.03)] lg:col-span-6">
          <SectionHeader
            title="General Preferences"
            subtitle="Configure default industry context and data preview row limits"
            right={<Settings className="h-4 w-4 text-blue-600" />}
          />

          <div className="space-y-4">
            <label className="block text-xs">
              <span className="mb-1.5 block font-medium text-slate-700">Active Industry Module</span>
              <select
                value={draftIndustry}
                onChange={(e) => setDraftIndustry(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
              >
                {industries.map((ind) => (
                  <option key={ind.id} value={ind.id}>
                    {ind.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="block text-xs">
              <span className="mb-1.5 block font-medium text-slate-700">
                Data Preview Row Limit
              </span>
              <select
                value={draftLimit}
                onChange={(e) => setDraftLimit(Number(e.target.value))}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
              >
                <option value={10}>10 rows per preview</option>
                <option value={20}>20 rows per preview (Default)</option>
                <option value={50}>50 rows per preview</option>
              </select>
            </label>
          </div>
        </div>

        {/* Appearance */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_2px_10px_rgba(15,23,42,0.03)] lg:col-span-6">
          <SectionHeader
            title="Appearance"
            subtitle="Theme system and sidebar display preferences"
            right={<Monitor className="h-4 w-4 text-violet-600" />}
          />

          <div className="space-y-4 text-xs">
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
              <p className="font-semibold text-slate-900">Workspace Theme</p>
              <p className="mt-0.5 text-slate-500">
                Deep Navy Sidebar + Light Ice-Blue Analytics Surface (Fixed Design System)
              </p>
            </div>

            <label className="flex cursor-pointer items-center justify-between rounded-xl border border-slate-200 p-3.5">
              <div>
                <p className="font-semibold text-slate-900">Compact Sidebar (Desktop)</p>
                <p className="mt-0.5 text-slate-500">
                  Collapse navigation labels to icon-only mode on wide screens
                </p>
              </div>
              <input
                type="checkbox"
                checked={draftCollapsed}
                onChange={(e) => setDraftCollapsed(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
              />
            </label>

            <div className="flex justify-end pt-1">
              <button
                type="submit"
                className="rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-5 py-2 text-xs font-semibold text-white shadow-sm transition hover:opacity-95"
              >
                Save Preferences
              </button>
            </div>
          </div>
        </div>
      </form>

      {/* Account & Application Info */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_2px_10px_rgba(15,23,42,0.03)]">
          <SectionHeader
            title="Account Information"
            subtitle="Local single-tenant analytics session"
            right={<User className="h-4 w-4 text-slate-400" />}
          />
          <dl className="divide-y divide-slate-100 text-xs">
            <div className="flex justify-between py-2.5">
              <dt className="text-slate-500">Workspace Profile</dt>
              <dd className="font-semibold text-slate-900">NEXUS User</dd>
            </div>
            <div className="flex justify-between py-2.5">
              <dt className="text-slate-500">Role</dt>
              <dd className="font-medium text-slate-800">Local Analyst</dd>
            </div>
            <div className="flex justify-between py-2.5">
              <dt className="text-slate-500">Authentication Mode</dt>
              <dd className="font-medium text-slate-600">Single-User Local Demo (Deferred in v1)</dd>
            </div>
          </dl>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_2px_10px_rgba(15,23,42,0.03)]">
          <SectionHeader
            title="Application Information"
            subtitle="Live metadata reported by /api/health"
            right={<Server className="h-4 w-4 text-slate-400" />}
          />
          <dl className="divide-y divide-slate-100 text-xs">
            <div className="flex justify-between py-2.5">
              <dt className="text-slate-500">Application</dt>
              <dd className="font-semibold text-slate-900">{health?.app_name || 'NEXUS AI'}</dd>
            </div>
            <div className="flex justify-between py-2.5">
              <dt className="text-slate-500">Backend Status</dt>
              <dd className="font-medium text-slate-900">
                {health?.status === 'ok' ? 'Connected' : 'Offline'}
              </dd>
            </div>
            <div className="flex justify-between py-2.5">
              <dt className="text-slate-500">Backend Phase</dt>
              <dd className="font-mono text-slate-800">{health?.phase || 'unavailable'}</dd>
            </div>
            <div className="flex justify-between py-2.5">
              <dt className="text-slate-500">LLM API Key Configured</dt>
              <dd className="font-medium text-slate-900">
                {health?.llm_configured ? 'Yes (Live AI ready)' : 'No (Demo Fallback ready)'}
              </dd>
            </div>
          </dl>
        </div>
      </div>
    </div>
  );
}
