import { useState } from 'react';
import Sidebar, { ALL_NAV_ITEMS } from './Sidebar';
import Header from './Header';

export default function AppLayout({
  activePage,
  onNavigate,
  industries,
  activeIndustry,
  onIndustryChange,
  datasets,
  activeDatasetId,
  onDatasetChange,
  health,
  notifications,
  onClearNotifications,
  sidebarCollapsed,
  onToggleSidebarCollapsed,
  children,
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const currentNav = ALL_NAV_ITEMS.find((item) => item.id === activePage) || ALL_NAV_ITEMS[0];

  const handleToggleSidebar = () => {
    if (window.innerWidth < 1024) {
      setMobileMenuOpen((prev) => !prev);
    } else {
      onToggleSidebarCollapsed();
    }
  };

  return (
    <div className="flex min-h-screen w-full bg-[#F4F7FE] text-slate-900">
      <Sidebar
        activePage={activePage}
        onNavigate={onNavigate}
        collapsed={sidebarCollapsed}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Header
          pageTitle={currentNav.label}
          activePage={activePage}
          industries={industries}
          activeIndustry={activeIndustry}
          onIndustryChange={onIndustryChange}
          datasets={datasets}
          activeDatasetId={activeDatasetId}
          onDatasetChange={onDatasetChange}
          health={health}
          notifications={notifications}
          onClearNotifications={onClearNotifications}
          onToggleSidebar={handleToggleSidebar}
          onBackToOverview={() => onNavigate('overview')}
          onNavigate={onNavigate}
        />

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6">{children}</main>
      </div>
    </div>
  );
}
