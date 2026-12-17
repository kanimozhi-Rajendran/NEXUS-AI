import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  deleteDataset,
  fetchDatasetProfile,
  fetchDatasets,
  fetchHealth,
  fetchIndustries,
  loadSampleDataset,
  uploadDataset,
} from './api/client';
import AppLayout from './components/Layout/AppLayout';
import AiAnalystPage from './pages/AiAnalystPage';
import AnalyticsDashboardPage from './pages/AnalyticsDashboardPage';
import DataManagementPage from './pages/DataManagementPage';
import HelpSupportPage from './pages/HelpSupportPage';
import MlLabPage from './pages/MlLabPage';
import OverviewPage from './pages/OverviewPage';
import ReportsPage from './pages/ReportsPage';
import SettingsPage from './pages/SettingsPage';

const DEFAULT_INDUSTRIES = [
  { id: 'retail', label: 'Retail & E-Commerce', tier: 'Full Demo', description: 'Sales, categories, regions, and returns.' },
  { id: 'manufacturing', label: 'Manufacturing', tier: 'Full Demo', description: 'Production output, defects, and machine downtime.' },
  { id: 'healthcare', label: 'Healthcare Operations', tier: 'Sample Config', description: 'Department throughput, stay length, and readmissions.' },
  { id: 'banking', label: 'Banking & Finance', tier: 'Sample Config', description: 'Transactions, credit scores, and default status.' },
];

function readStoredSetting(key, fallback) {
  try {
    const val = localStorage.getItem(key);
    return val !== null ? JSON.parse(val) : fallback;
  } catch {
    return fallback;
  }
}

function writeStoredSetting(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
}

export default function App() {
  const [activePage, setActivePage] = useState('overview');
  const [activeIndustry, setActiveIndustry] = useState(() =>
    readStoredSetting('nexus_industry', 'retail')
  );
  const [previewLimit, setPreviewLimit] = useState(() =>
    readStoredSetting('nexus_preview_limit', 20)
  );
  const [sidebarCollapsed, setSidebarCollapsed] = useState(() =>
    readStoredSetting('nexus_sidebar_collapsed', false)
  );

  const [health, setHealth] = useState(null);
  const [industryConfigs, setIndustryConfigs] = useState([]);
  const [allDatasets, setAllDatasets] = useState([]);
  const [allDatasetsError, setAllDatasetsError] = useState('');
  const [datasets, setDatasets] = useState([]);
  const [selectedProfile, setSelectedProfile] = useState(null);
  const [notifications, setNotifications] = useState([]);

  const [isUploading, setIsUploading] = useState(false);
  const [isLoadingSample, setIsLoadingSample] = useState(false);
  const [isLoadingProfile, setIsLoadingProfile] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const pendingDatasetIdRef = useRef(null);

  const pushNotification = useCallback((message) => {
    setNotifications((prev) => [
      {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        message,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      },
      ...prev.slice(0, 9),
    ]);
  }, []);

  const industries = useMemo(() => {
    if (industryConfigs.length === 0) return DEFAULT_INDUSTRIES;
    return industryConfigs.map((cfg) => ({
      id: cfg.industry_id,
      label: cfg.display_name,
      tier: cfg.demo_tier === 'full' ? 'Full Demo' : 'Sample Config',
      description: cfg.description,
      suggested_questions: cfg.suggested_questions || [],
      kpis: cfg.kpis || [],
      recommended_charts: cfg.recommended_charts || [],
    }));
  }, [industryConfigs]);

  const activeIndustryInfo = useMemo(
    () => industries.find((ind) => ind.id === activeIndustry) || industries[0],
    [industries, activeIndustry]
  );

  const refreshAllDatasets = useCallback(async () => {
    try {
      const list = await fetchDatasets();
      setAllDatasets(list);
      setAllDatasetsError('');
    } catch (err) {
      setAllDatasetsError(err.message || 'Backend unavailable.');
    }
  }, []);

  const loadIndustryDatasets = useCallback(
    async (industryId, preferredDatasetId = null) => {
      setErrorMsg('');
      try {
        const list = await fetchDatasets(industryId);
        setDatasets(list);
        const targetId =
          preferredDatasetId && list.some((d) => d.id === preferredDatasetId)
            ? preferredDatasetId
            : list[0]?.id;

        if (targetId) {
          setIsLoadingProfile(true);
          const prof = await fetchDatasetProfile(targetId, previewLimit);
          setSelectedProfile(prof);
        } else {
          setSelectedProfile(null);
        }
      } catch (err) {
        setErrorMsg(err.message);
      } finally {
        setIsLoadingProfile(false);
      }
    },
    [previewLimit]
  );

  useEffect(() => {
    fetchHealth()
      .then(setHealth)
      .catch(() => setHealth({ status: 'offline' }));

    fetchIndustries()
      .then(setIndustryConfigs)
      .catch(() => setIndustryConfigs([]));

    refreshAllDatasets();
  }, [refreshAllDatasets]);

  useEffect(() => {
    const preferred = pendingDatasetIdRef.current;
    pendingDatasetIdRef.current = null;
    loadIndustryDatasets(activeIndustry, preferred);
  }, [activeIndustry, loadIndustryDatasets]);

  const handleIndustryChange = (industryId) => {
    setActiveIndustry(industryId);
    writeStoredSetting('nexus_industry', industryId);
  };

  const handlePreviewLimitChange = (nextLimit) => {
    setPreviewLimit(nextLimit);
    writeStoredSetting('nexus_preview_limit', nextLimit);
  };

  const handleSetSidebarCollapsed = (nextCollapsed) => {
    setSidebarCollapsed(nextCollapsed);
    writeStoredSetting('nexus_sidebar_collapsed', nextCollapsed);
  };

  const handleSelectDataset = async (datasetId, datasetIndustry = null) => {
    if (!datasetId) return;
    setErrorMsg('');

    if (datasetIndustry && datasetIndustry !== activeIndustry) {
      pendingDatasetIdRef.current = datasetId;
      handleIndustryChange(datasetIndustry);
      return;
    }

    setIsLoadingProfile(true);
    try {
      const prof = await fetchDatasetProfile(datasetId, previewLimit);
      setSelectedProfile(prof);
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setIsLoadingProfile(false);
    }
  };

  const handleRefreshProfile = async (datasetId) => {
    if (!datasetId) return;
    setIsRefreshing(true);
    try {
      const prof = await fetchDatasetProfile(datasetId, previewLimit);
      setSelectedProfile(prof);
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setIsRefreshing(false);
    }
  };

  const handleUpload = async (file, industryId, displayName) => {
    setIsUploading(true);
    setErrorMsg('');
    try {
      const profile = await uploadDataset(file, industryId, displayName);
      setSelectedProfile(profile);
      await Promise.all([
        fetchDatasets(industryId).then(setDatasets),
        refreshAllDatasets(),
      ]);
      pushNotification(`Uploaded dataset "${profile.display_name}"`);
    } catch (err) {
      setErrorMsg(err.message);
      throw err;
    } finally {
      setIsUploading(false);
    }
  };

  const handleLoadSample = async (industryId) => {
    setIsLoadingSample(true);
    setErrorMsg('');
    try {
      const profile = await loadSampleDataset(industryId);
      setSelectedProfile(profile);
      await Promise.all([
        fetchDatasets(industryId).then(setDatasets),
        refreshAllDatasets(),
      ]);
      pushNotification(`Loaded sample "${profile.display_name}"`);
      return profile;
    } catch (err) {
      setErrorMsg(err.message);
      throw err;
    } finally {
      setIsLoadingSample(false);
    }
  };

  const handleLoadSampleAndGo = async (industryId) => {
    const profile = await handleLoadSample(industryId);
    if (industryId !== activeIndustry) {
      pendingDatasetIdRef.current = profile.id;
      handleIndustryChange(industryId);
    }
    setActivePage('data');
  };

  const handleDeleteDataset = async (datasetId) => {
    setErrorMsg('');
    try {
      const res = await deleteDataset(datasetId);
      const [list] = await Promise.all([
        fetchDatasets(activeIndustry),
        refreshAllDatasets(),
      ]);
      setDatasets(list);
      if (selectedProfile?.id === datasetId) {
        setSelectedProfile(
          list.length > 0 ? await fetchDatasetProfile(list[0].id, previewLimit) : null
        );
      }
      pushNotification(res.message || 'Dataset deleted');
    } catch (err) {
      setErrorMsg(err.message);
    }
  };

  const handleSelectDatasetAndGo = async (industryId, datasetId, page) => {
    setActivePage(page);
    if (industryId !== activeIndustry) {
      pendingDatasetIdRef.current = datasetId;
      handleIndustryChange(industryId);
    } else {
      await loadIndustryDatasets(industryId, datasetId);
    }
  };

  return (
    <AppLayout
      activePage={activePage}
      onNavigate={setActivePage}
      industries={industries}
      activeIndustry={activeIndustry}
      onIndustryChange={handleIndustryChange}
      datasets={datasets}
      activeDatasetId={selectedProfile?.id || ''}
      onDatasetChange={(id) => handleSelectDataset(id)}
      health={health}
      notifications={notifications}
      onClearNotifications={() => setNotifications([])}
      sidebarCollapsed={sidebarCollapsed}
      onToggleSidebarCollapsed={() => handleSetSidebarCollapsed(!sidebarCollapsed)}
    >
      {activePage === 'overview' && (
        <OverviewPage
          industries={industries}
          allDatasets={allDatasets}
          allDatasetsError={allDatasetsError}
          onSelectDatasetAndGo={handleSelectDatasetAndGo}
          onLoadSampleAndGo={handleLoadSampleAndGo}
          onNavigate={setActivePage}
        />
      )}

      {activePage === 'data' && (
        <DataManagementPage
          industries={industries}
          activeIndustry={activeIndustry}
          onIndustryChange={handleIndustryChange}
          allDatasets={allDatasets}
          selectedProfile={selectedProfile}
          onSelectDataset={handleSelectDataset}
          onUpload={handleUpload}
          onLoadSample={handleLoadSample}
          onDeleteDataset={handleDeleteDataset}
          isUploading={isUploading}
          isLoadingSample={isLoadingSample}
          isLoadingProfile={isLoadingProfile}
          errorMsg={errorMsg}
        />
      )}

      {activePage === 'analyst' && (
        <AiAnalystPage
          activeIndustryInfo={activeIndustryInfo}
          selectedProfile={selectedProfile}
          onNavigate={setActivePage}
        />
      )}

      {activePage === 'dashboard' && (
        <AnalyticsDashboardPage
          activeIndustryInfo={activeIndustryInfo}
          datasets={datasets}
          selectedProfile={selectedProfile}
          onSelectDataset={(id) => handleSelectDataset(id)}
          onRefreshProfile={handleRefreshProfile}
          isRefreshing={isRefreshing}
          onNavigate={setActivePage}
        />
      )}

      {activePage === 'ml' && (
        <MlLabPage
          datasets={datasets}
          selectedProfile={selectedProfile}
          onSelectDataset={(id) => handleSelectDataset(id)}
        />
      )}

      {activePage === 'reports' && (
        <ReportsPage
          datasets={datasets}
          selectedProfile={selectedProfile}
          onSelectDataset={(id) => handleSelectDataset(id)}
          onNavigate={setActivePage}
        />
      )}

      {activePage === 'settings' && (
        <SettingsPage
          industries={industries}
          activeIndustry={activeIndustry}
          onIndustryChange={handleIndustryChange}
          previewLimit={previewLimit}
          onPreviewLimitChange={handlePreviewLimitChange}
          sidebarCollapsed={sidebarCollapsed}
          onSetSidebarCollapsed={handleSetSidebarCollapsed}
          health={health}
        />
      )}

      {activePage === 'help' && <HelpSupportPage onNavigate={setActivePage} />}
    </AppLayout>
  );
}
