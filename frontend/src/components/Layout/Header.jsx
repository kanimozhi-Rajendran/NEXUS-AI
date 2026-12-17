import { useEffect, useRef, useState } from 'react';
import {
  Bell,
  Building2,
  ChevronLeft,
  Database,
  HelpCircle,
  Menu,
  Settings,
  Trash2,
} from 'lucide-react';

export default function Header({
  pageTitle,
  activePage,
  industries,
  activeIndustry,
  onIndustryChange,
  datasets,
  activeDatasetId,
  onDatasetChange,
  health,
  notifications = [],
  onClearNotifications,
  onToggleSidebar,
  onBackToOverview,
  onNavigate,
}) {
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const notifRef = useRef(null);
  const profileRef = useRef(null);

  const isConnected = health?.status === 'ok';

  useEffect(() => {
    const handleOutside = (event) => {
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        setNotifOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 backdrop-blur-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        {/* Left: Sidebar Toggle + Back Chevron + Page Title */}
        <div className="flex min-w-0 items-center gap-2.5">
          <button
            type="button"
            onClick={onToggleSidebar}
            aria-label="Toggle sidebar"
            title="Toggle sidebar"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200/80 bg-white text-slate-600 transition hover:bg-slate-50 hover:text-slate-900"
          >
            <Menu className="h-4 w-4" />
          </button>

          {activePage !== 'overview' && (
            <button
              type="button"
              onClick={onBackToOverview}
              aria-label="Back to Overview"
              title="Back to Overview"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
          )}

          <h1 className="truncate text-base font-semibold text-slate-800">{pageTitle}</h1>
        </div>

        {/* Right: Industry Selector + Dataset Selector + Health Status + Notifications + Avatar */}
        <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
          {/* Industry Selector */}
          <label className="flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50/80 px-3 py-1.5 text-xs shadow-sm transition hover:border-slate-300">
            <Building2 className="h-3.5 w-3.5 shrink-0 text-slate-500" />
            <select
              value={activeIndustry}
              onChange={(e) => onIndustryChange(e.target.value)}
              aria-label="Select industry"
              className="bg-transparent pr-1 font-medium text-slate-800 focus:outline-none"
            >
              {industries.map((ind) => (
                <option key={ind.id} value={ind.id}>
                  {ind.label}
                </option>
              ))}
            </select>
          </label>

          {/* Dataset Selector */}
          <label className="flex max-w-[190px] items-center gap-2 rounded-full border border-slate-200 bg-slate-50/80 px-3 py-1.5 text-xs shadow-sm transition hover:border-slate-300 sm:max-w-[230px]">
            <Database className="h-3.5 w-3.5 shrink-0 text-slate-500" />
            <select
              value={activeDatasetId || ''}
              onChange={(e) => onDatasetChange(e.target.value)}
              disabled={datasets.length === 0}
              aria-label="Select dataset"
              className="w-full truncate bg-transparent pr-1 font-medium text-slate-800 focus:outline-none disabled:text-slate-400"
            >
              {datasets.length === 0 ? (
                <option value="">Select Dataset</option>
              ) : (
                datasets.map((ds) => (
                  <option key={ds.id} value={ds.id}>
                    {ds.display_name}
                  </option>
                ))
              )}
            </select>
          </label>

          {/* Real Backend Connection Status */}
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium ${
              isConnected
                ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                : 'border-rose-200 bg-rose-50 text-rose-700'
            }`}
          >
            <span
              className={`h-2 w-2 rounded-full ${
                isConnected ? 'bg-emerald-500' : 'bg-rose-500'
              }`}
            />
            <span>{isConnected ? 'Connected' : 'Offline'}</span>
          </span>

          {/* Notification Bell (No fake unread numbers) */}
          <div className="relative" ref={notifRef}>
            <button
              type="button"
              onClick={() => {
                setNotifOpen((prev) => !prev);
                setProfileOpen(false);
              }}
              aria-label="Notifications"
              aria-expanded={notifOpen}
              className="relative inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50 hover:text-slate-900"
            >
              <Bell className="h-4 w-4" />
              {notifications.length > 0 && (
                <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-blue-600" />
              )}
            </button>

            {notifOpen && (
              <div className="absolute right-0 mt-2 w-72 rounded-2xl border border-slate-200 bg-white p-3 shadow-xl">
                <div className="mb-2 flex items-center justify-between border-b border-slate-100 pb-2">
                  <span className="text-xs font-semibold text-slate-900">Notifications</span>
                  {notifications.length > 0 && (
                    <button
                      type="button"
                      onClick={onClearNotifications}
                      className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 hover:text-rose-600"
                    >
                      <Trash2 className="h-3 w-3" />
                      Clear
                    </button>
                  )}
                </div>

                {notifications.length === 0 ? (
                  <p className="py-4 text-center text-xs text-slate-500">
                    No new notifications in this session.
                  </p>
                ) : (
                  <ul className="max-h-56 space-y-2 overflow-y-auto">
                    {notifications.map((n) => (
                      <li
                        key={n.id}
                        className="rounded-xl border border-slate-100 bg-slate-50 px-3 py-2 text-xs text-slate-700"
                      >
                        <p className="font-medium text-slate-900">{n.message}</p>
                        <p className="mt-0.5 text-[10px] text-slate-400">{n.time}</p>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>

          {/* Profile Avatar Dropdown */}
          <div className="relative" ref={profileRef}>
            <button
              type="button"
              onClick={() => {
                setProfileOpen((prev) => !prev);
                setNotifOpen(false);
              }}
              aria-label="Open profile menu"
              aria-expanded={profileOpen}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-blue-600 to-violet-600 text-xs font-bold text-white shadow-sm ring-2 ring-blue-100 transition hover:opacity-95"
            >
              NA
            </button>

            {profileOpen && (
              <div className="absolute right-0 mt-2 w-52 rounded-2xl border border-slate-200 bg-white p-1.5 shadow-xl">
                <div className="border-b border-slate-100 px-3 py-2">
                  <p className="text-xs font-semibold text-slate-900">NEXUS User</p>
                  <p className="text-[11px] text-slate-500">Local Analytics Session</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setProfileOpen(false);
                    onNavigate('data');
                  }}
                  className="mt-1 flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-xs text-slate-700 hover:bg-slate-50"
                >
                  <Database className="h-3.5 w-3.5 text-blue-600" />
                  Data Management
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setProfileOpen(false);
                    onNavigate('settings');
                  }}
                  className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-xs text-slate-700 hover:bg-slate-50"
                >
                  <Settings className="h-3.5 w-3.5 text-slate-500" />
                  Settings
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setProfileOpen(false);
                    onNavigate('help');
                  }}
                  className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-xs text-slate-700 hover:bg-slate-50"
                >
                  <HelpCircle className="h-3.5 w-3.5 text-violet-600" />
                  Help &amp; Support
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
