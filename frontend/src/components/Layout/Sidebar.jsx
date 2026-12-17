import { useEffect, useRef, useState } from 'react';
import {
  BarChart3,
  ChevronDown,
  Database,
  FileText,
  FlaskConical,
  HelpCircle,
  Home,
  MessageSquareText,
  Settings,
  X,
} from 'lucide-react';

export const PRIMARY_NAV_ITEMS = [
  { id: 'overview', label: 'Overview', icon: Home },
  { id: 'data', label: 'Data Management', icon: Database },
  { id: 'analyst', label: 'AI Analyst', icon: MessageSquareText },
  { id: 'dashboard', label: 'Analytics Dashboard', icon: BarChart3 },
  { id: 'ml', label: 'ML Lab', icon: FlaskConical },
  { id: 'reports', label: 'Reports', icon: FileText },
];

export const SECONDARY_NAV_ITEMS = [
  { id: 'settings', label: 'Settings', icon: Settings },
  { id: 'help', label: 'Help & Support', icon: HelpCircle },
];

export const ALL_NAV_ITEMS = [...PRIMARY_NAV_ITEMS, ...SECONDARY_NAV_ITEMS];

function NexusLogoMark() {
  return (
    <svg viewBox="0 0 48 48" className="h-10 w-10 shrink-0" aria-hidden="true">
      <defs>
        <linearGradient id="nexusBrainGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#38BDF8" />
          <stop offset="55%" stopColor="#6366F1" />
          <stop offset="100%" stopColor="#A855F7" />
        </linearGradient>
      </defs>
      <circle cx="24" cy="24" r="22" fill="url(#nexusBrainGrad)" fillOpacity="0.14" stroke="url(#nexusBrainGrad)" strokeWidth="1.4" />
      <path
        d="M23 12c-3.5 0-6.5 2.4-7 5.7-2.2.8-3.8 3-3.8 5.5 0 1.8.8 3.4 2.1 4.4-.2.6-.3 1.3-.3 2 0 3.2 2.6 5.9 5.9 5.9H23V12z"
        fill="none"
        stroke="#38BDF8"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M25 12c3.5 0 6.5 2.4 7 5.7 2.2.8 3.8 3 3.8 5.5 0 1.8-.8 3.4-2.1 4.4.2.6.3 1.3.3 2 0 3.2-2.6 5.9-5.9 5.9H25V12z"
        fill="none"
        stroke="#A855F7"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="19" cy="20" r="1.5" fill="#38BDF8" />
      <circle cx="18" cy="27" r="1.5" fill="#60A5FA" />
      <circle cx="29" cy="20" r="1.5" fill="#A855F7" />
      <circle cx="30" cy="27" r="1.5" fill="#C084FC" />
      <path d="M19 20h4M18 27h5M25 20h4M25 27h5" stroke="url(#nexusBrainGrad)" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  );
}

export default function Sidebar({
  activePage,
  onNavigate,
  collapsed,
  mobileOpen,
  onCloseMobile,
}) {
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const profileRef = useRef(null);

  useEffect(() => {
    const onOutside = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, []);

  const handleNavClick = (pageId) => {
    onNavigate(pageId);
    setProfileMenuOpen(false);
    onCloseMobile?.();
  };

  const renderNavButton = (item, isCollapsed) => {
    const Icon = item.icon;
    const active = activePage === item.id;
    return (
      <button
        key={item.id}
        type="button"
        onClick={() => handleNavClick(item.id)}
        title={isCollapsed ? item.label : undefined}
        className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-[13px] font-medium transition-all ${
          active
            ? 'bg-gradient-to-r from-blue-600 to-indigo-500 text-white shadow-md shadow-blue-950/50'
            : 'text-slate-300 hover:bg-white/10 hover:text-white'
        } ${isCollapsed ? 'justify-center px-2' : ''}`}
      >
        <Icon className={`h-4 w-4 shrink-0 ${active ? 'text-white' : 'text-slate-400'}`} />
        {!isCollapsed && <span className="truncate">{item.label}</span>}
      </button>
    );
  };

  const sidebarContent = (isMobile = false) => {
    const isCollapsed = !isMobile && collapsed;

    return (
      <div className="flex h-full flex-col bg-gradient-to-b from-[#0F1B3D] via-[#0B1430] to-[#080F24] text-slate-300">
        {/* Brand Header matching reference */}
        <div className="relative border-b border-white/10 px-4 py-5">
          {isMobile && (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Close navigation menu"
              className="absolute right-3 top-3 rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          )}

          <button
            type="button"
            onClick={() => handleNavClick('overview')}
            className="flex w-full flex-col items-center text-center focus:outline-none"
          >
            <NexusLogoMark />
            {!isCollapsed && (
              <>
                <span className="mt-2.5 text-base font-bold tracking-wide text-white">
                  NEXUS AI
                </span>
                <span className="mt-0.5 text-[11px] leading-tight text-slate-400">
                  Intelligent Analytics
                  <br />
                  Workspace
                </span>
              </>
            )}
          </button>
        </div>

        {/* Primary Navigation */}
        <nav className="flex-1 space-y-1.5 overflow-y-auto px-3 py-4" aria-label="Primary navigation">
          {PRIMARY_NAV_ITEMS.map((item) => renderNavButton(item, isCollapsed))}

          <div className="my-3 border-t border-white/10 pt-3 space-y-1.5">
            {SECONDARY_NAV_ITEMS.map((item) => renderNavButton(item, isCollapsed))}
          </div>
        </nav>

        {/* Bottom User Profile Area with Dropdown */}
        <div ref={profileRef} className="relative border-t border-white/10 p-3">
          {profileMenuOpen && !isCollapsed && (
            <div className="mb-2 rounded-xl border border-white/15 bg-[#122048] p-1.5 shadow-xl">
              <button
                type="button"
                onClick={() => handleNavClick('settings')}
                className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs text-slate-200 hover:bg-white/10"
              >
                <Settings className="h-3.5 w-3.5 text-blue-400" />
                Workspace Settings
              </button>
              <button
                type="button"
                onClick={() => handleNavClick('help')}
                className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs text-slate-200 hover:bg-white/10"
              >
                <HelpCircle className="h-3.5 w-3.5 text-violet-400" />
                Help &amp; Support
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={() => {
              if (isCollapsed) {
                handleNavClick('settings');
              } else {
                setProfileMenuOpen((prev) => !prev);
              }
            }}
            aria-expanded={profileMenuOpen}
            title={isCollapsed ? 'Workspace Profile' : undefined}
            className={`flex w-full items-center gap-2.5 rounded-xl p-2 text-left transition hover:bg-white/10 ${
              isCollapsed ? 'justify-center' : ''
            }`}
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-violet-600 text-xs font-bold text-white shadow-sm">
              NA
            </div>
            {!isCollapsed && (
              <>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-semibold text-white">NEXUS User</p>
                  <p className="truncate text-[11px] text-slate-400">Local Analyst</p>
                </div>
                <ChevronDown
                  className={`h-3.5 w-3.5 shrink-0 text-slate-400 transition-transform ${
                    profileMenuOpen ? 'rotate-180' : ''
                  }`}
                />
              </>
            )}
          </button>
        </div>
      </div>
    );
  };

  return (
    <>
      {/* Desktop Fixed/Collapsible Sidebar */}
      <aside
        className={`hidden shrink-0 border-r border-slate-900/20 transition-all duration-200 lg:block ${
          collapsed ? 'w-[76px]' : 'w-60'
        }`}
      >
        <div className="sticky top-0 h-screen">{sidebarContent(false)}</div>
      </aside>

      {/* Mobile Slide-Over Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-50 h-full w-64 max-w-[85vw] shadow-2xl">
            {sidebarContent(true)}
          </aside>
        </div>
      )}
    </>
  );
}
