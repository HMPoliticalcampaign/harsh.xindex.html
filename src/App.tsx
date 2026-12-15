import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ChevronRight,
  Database,
  Download,
  FolderTree,
  Plus,
  Search,
  WifiOff,
  X,
} from 'lucide-react';
import { BackupExportView } from './components/BackupExportView';
import { GlobalSearchView } from './components/GlobalSearchView';
import { PWAInstallButton } from './components/PWAInstallButton';
import { SplashScreen } from './components/SplashScreen';
import { SummaryCardsStrip, type SummaryStatItem } from './components/SummaryCardsStrip';
import { VidhanSabhaWorkspace } from './components/VidhanSabhaWorkspace';
import { getEffectiveUnitMetrics, useCampaignStore } from './hooks/useCampaignStore';
import { useOnlineStatus } from './hooks/useOnlineStatus';

type AppTab = 'directory' | 'search' | 'backup';
type RegionFilter = 'all' | 'State' | 'Union Territory';

export default function App() {
  const [showSplash, setShowSplash] = useState(true);
  const [activeTab, setActiveTab] = useState<AppTab>('directory');
  const [regionFilter, setRegionFilter] = useState<RegionFilter>('all');

  // Navigation hierarchy state
  const [selectedStateId, setSelectedStateId] = useState<string | null>(null);
  const [selectedLsId, setSelectedLsId] = useState<string | null>(null);
  const [selectedUnitId, setSelectedUnitId] = useState<string | null>(null);

  // Local list filters
  const [stateQuery, setStateQuery] = useState('');
  const [lsQuery, setLsQuery] = useState('');
  const [vsQuery, setVsQuery] = useState('');

  // Custom assembly modal
  const [showAddUnitModal, setShowAddUnitModal] = useState(false);
  const [newUnitName, setNewUnitName] = useState('');
  const [newUnitCategory, setNewUnitCategory] = useState<'' | 'SC' | 'ST'>('');

  const isOnline = useOnlineStatus();
  const {
    store,
    allRegions,
    storageError,
    nationalSummary,
    getLokSabhaUnits,
    getUnitData,
    updateUnitCounts,
    addVillage,
    bulkAddVillages,
    updateVillage,
    deleteVillage,
    addUrbanBody,
    updateUrbanBody,
    deleteUrbanBody,
    addCustomAssembly,
    computeLokSabhaSummary,
    computeStateSummary,
    exportAsJSON,
    exportAsCSV,
    importFromJSON,
    clearAllData,
  } = useCampaignStore();

  const selectedState = useMemo(
    () => allRegions.find((s) => s.id === selectedStateId) || null,
    [allRegions, selectedStateId]
  );

  const selectedLs = useMemo(
    () => selectedState?.lokSabhas.find((l) => l.id === selectedLsId) || null,
    [selectedState, selectedLsId]
  );

  const lsUnits = useMemo(
    () => (selectedLs ? getLokSabhaUnits(selectedLs) : []),
    [selectedLs, getLokSabhaUnits]
  );

  const selectedUnit = useMemo(
    () => lsUnits.find((u) => u.id === selectedUnitId) || null,
    [lsUnits, selectedUnitId]
  );

  // Navigation helpers
  const goHome = () => {
    setActiveTab('directory');
    setSelectedStateId(null);
    setSelectedLsId(null);
    setSelectedUnitId(null);
    setLsQuery('');
    setVsQuery('');
  };

  const selectState = (stateId: string) => {
    setActiveTab('directory');
    setSelectedStateId(stateId);
    setSelectedLsId(null);
    setSelectedUnitId(null);
    setLsQuery('');
    setVsQuery('');
  };

  const selectLokSabha = (lsId: string) => {
    setActiveTab('directory');
    setSelectedLsId(lsId);
    setSelectedUnitId(null);
    setVsQuery('');
  };

  const selectUnit = (unitId: string) => {
    setActiveTab('directory');
    setSelectedUnitId(unitId);
  };

  const handleBack = () => {
    if (selectedUnitId) {
      setSelectedUnitId(null);
      return;
    }
    if (selectedLsId) {
      setSelectedLsId(null);
      setVsQuery('');
      return;
    }
    if (selectedStateId) {
      setSelectedStateId(null);
      setLsQuery('');
    }
  };

  const jumpFromSearch = (stateId: string, lokSabhaId?: string, unitId?: string) => {
    setSelectedStateId(stateId);
    setSelectedLsId(lokSabhaId || null);
    setSelectedUnitId(unitId || null);
    setActiveTab('directory');
  };

  // Filtered lists
  const filteredStates = useMemo(() => {
    const q = stateQuery.trim().toLowerCase();
    return allRegions.filter((st) => {
      if (regionFilter !== 'all' && st.type !== regionFilter) return false;
      if (!q) return true;
      return st.name.toLowerCase().includes(q) || st.capital.toLowerCase().includes(q);
    });
  }, [allRegions, regionFilter, stateQuery]);

  const filteredLokSabhas = useMemo(() => {
    if (!selectedState) return [];
    const q = lsQuery.trim().toLowerCase();
    if (!q) return selectedState.lokSabhas;
    return selectedState.lokSabhas.filter((ls) => ls.name.toLowerCase().includes(q));
  }, [selectedState, lsQuery]);

  const filteredUnits = useMemo(() => {
    const q = vsQuery.trim().toLowerCase();
    if (!q) return lsUnits;
    return lsUnits.filter((u) => u.name.toLowerCase().includes(q));
  }, [lsUnits, vsQuery]);

  // Summary strips per level
  const nationalCards: SummaryStatItem[] = [
    { label: 'States & UTs', value: 36, detail: '28 States · 8 UTs' },
    { label: 'Lok Sabha Seats', value: nationalSummary.lokSabhaCount },
    { label: 'Vidhan Sabha Seats', value: nationalSummary.vidhanSabhaCount },
    { label: 'Talukas / Blocks', value: nationalSummary.talukasCount },
    {
      label: 'Total Villages',
      value: nationalSummary.totalVillagesCount,
      detail: `${nationalSummary.loggedVillagesCount} listed`,
    },
    {
      label: 'Urban Wards / Blocks',
      value: nationalSummary.urbanWardsCount,
      detail: `${nationalSummary.nagarpalikasCount + nationalSummary.mahanagarpalikasCount} bodies`,
    },
  ];

  const stateSummary = useMemo(
    () => (selectedState ? computeStateSummary(selectedState) : null),
    [selectedState, computeStateSummary]
  );

  const stateCards: SummaryStatItem[] = stateSummary
    ? [
        { label: 'Lok Sabha Seats', value: stateSummary.lokSabhaCount },
        { label: 'Vidhan Sabha Seats', value: stateSummary.vidhanSabhaCount },
        { label: 'Talukas / Blocks', value: stateSummary.talukasCount },
        {
          label: 'Panchayat Seats',
          value: stateSummary.zillaPanchayatSeats + stateSummary.talukaPanchayatSeats,
          detail: `${stateSummary.zillaPanchayatSeats} Zilla · ${stateSummary.talukaPanchayatSeats} Taluka`,
        },
        {
          label: 'Total Villages',
          value: stateSummary.totalVillagesCount,
          detail: `${stateSummary.loggedVillagesCount} listed`,
        },
        {
          label: 'Urban Wards / Blocks',
          value: stateSummary.urbanWardsCount,
          detail: `${stateSummary.nagarpalikasCount} NP · ${stateSummary.mahanagarpalikasCount} MNP`,
        },
      ]
    : [];

  const lsSummary = useMemo(
    () => (selectedLs ? computeLokSabhaSummary(selectedLs) : null),
    [selectedLs, computeLokSabhaSummary]
  );

  const lsCards: SummaryStatItem[] = lsSummary
    ? [
        { label: 'Vidhan Sabhas', value: lsSummary.vidhanSabhaCount },
        { label: 'Talukas / Blocks', value: lsSummary.talukasCount },
        { label: 'Zilla Panchayat Seats', value: lsSummary.zillaPanchayatSeats },
        { label: 'Taluka Panchayat Seats', value: lsSummary.talukaPanchayatSeats },
        {
          label: 'Total Villages',
          value: lsSummary.totalVillagesCount,
          detail: `${lsSummary.loggedVillagesCount} listed`,
        },
        {
          label: 'Urban Wards / Blocks',
          value: lsSummary.urbanWardsCount,
          detail: `${lsSummary.nagarpalikasCount + lsSummary.mahanagarpalikasCount} bodies`,
        },
      ]
    : [];

  const handleAddCustomUnit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedState || !selectedLs || !newUnitName.trim()) return;
    const newId = addCustomAssembly(
      selectedState.id,
      selectedLs.id,
      newUnitName,
      newUnitCategory || undefined
    );
    setNewUnitName('');
    setNewUnitCategory('');
    setShowAddUnitModal(false);
    if (newId) selectUnit(newId);
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      {showSplash && <SplashScreen onDismiss={() => setShowSplash(false)} />}

      {/* Top Bar: Clean 3-zone contract */}
      <header className="sticky top-0 z-30 h-[52px] md:h-14 border-b border-slate-200 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-full max-w-7xl items-center justify-between gap-4 md:gap-8 px-4 sm:px-6">
          {/* Zone 1: Single-line Brand wordmark */}
          <button
            type="button"
            onClick={goHome}
            className="font-display text-lg font-extrabold tracking-tight text-[#0F2744] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#0F2744]"
          >
            PCampaign
          </button>

          {/* Zone 2: Concise single-line nav links (Desktop) */}
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium">
            <button
              type="button"
              onClick={() => setActiveTab('directory')}
              className={`py-1.5 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'directory'
                  ? 'border-[#D95F18] text-slate-900 font-semibold'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              Directory
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('search')}
              className={`py-1.5 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'search'
                  ? 'border-[#D95F18] text-slate-900 font-semibold'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              Search
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('backup')}
              className={`py-1.5 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'backup'
                  ? 'border-[#D95F18] text-slate-900 font-semibold'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              Data & Export
            </button>
          </nav>

          {/* Zone 3: 1 Primary Action */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => exportAsCSV({ onlyConfigured: false })}
              className="inline-flex min-h-[38px] items-center gap-2 rounded-lg bg-[#0F2744] px-3.5 py-1.5 text-xs sm:text-sm font-semibold text-white hover:bg-[#16365D] transition-colors whitespace-nowrap shrink-0"
            >
              <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Export CSV</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 mx-auto w-full max-w-7xl px-4 sm:px-6 pt-5 pb-24 md:pb-12">
        {!isOnline && (
          <div className="mb-4 flex items-center gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-sm font-medium text-amber-900">
            <WifiOff className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Offline Mode — All changes save directly to your device.</span>
          </div>
        )}

        {storageError && (
          <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-900">
            {storageError}
          </div>
        )}

        {activeTab === 'search' && (
          <GlobalSearchView
            regions={allRegions}
            vidhanSabhaData={store.vidhanSabhaData}
            onSelectLocation={jumpFromSearch}
          />
        )}

        {activeTab === 'backup' && (
          <BackupExportView
            nationalSummary={nationalSummary}
            lastUpdatedAt={store.updatedAt}
            onExportCSV={(onlyConfigured) => exportAsCSV({ onlyConfigured })}
            onExportJSON={exportAsJSON}
            onImportJSON={importFromJSON}
            onClearAll={clearAllData}
          />
        )}

        {activeTab === 'directory' && (
          <div className="space-y-6">
            {/* Breadcrumb & Back Navigation when drilled in */}
            {selectedState && (
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-1.5 text-sm">
                  <button
                    type="button"
                    onClick={handleBack}
                    className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-50 mr-1"
                  >
                    <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                    <span>Back</span>
                  </button>

                  <button
                    type="button"
                    onClick={goHome}
                    className="px-2 py-1 text-slate-600 hover:text-slate-900 font-medium"
                  >
                    All India
                  </button>
                  <ChevronRight className="h-4 w-4 text-slate-400" aria-hidden="true" />
                  <button
                    type="button"
                    onClick={() => selectState(selectedState.id)}
                    className={`px-2 py-1 font-medium ${
                      !selectedLs ? 'text-slate-900 font-semibold' : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {selectedState.name}
                  </button>

                  {selectedLs && (
                    <>
                      <ChevronRight className="h-4 w-4 text-slate-400" aria-hidden="true" />
                      <button
                        type="button"
                        onClick={() => selectLokSabha(selectedLs.id)}
                        className={`px-2 py-1 font-medium ${
                          !selectedUnit ? 'text-slate-900 font-semibold' : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {selectedLs.name}
                      </button>
                    </>
                  )}

                  {selectedUnit && (
                    <>
                      <ChevronRight className="h-4 w-4 text-slate-400" aria-hidden="true" />
                      <span className="px-2 py-1 font-semibold text-slate-900">
                        {selectedUnit.name}
                      </span>
                    </>
                  )}
                </div>
              </div>
            )}

            {/* LEVEL 1: ALL INDIA (28 States + 8 UTs) */}
            {!selectedState && (
              <div className="space-y-6">
                {/* Opening Banner displaying Political Campaign & directed by HM */}
                <section className="rounded-2xl bg-[#0F2744] px-5 py-6 sm:px-8 sm:py-7 text-white">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                      <p className="text-sm font-medium text-[#F4A261]">
                        PCampaign · directed by HM
                      </p>
                      <h1 className="mt-1 font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-white text-balance">
                        Political Campaign
                      </h1>
                      <p className="mt-2 text-sm text-slate-300 max-w-2xl">
                        Select any State or Union Territory below to browse Lok Sabha and Vidhan Sabha constituencies, update Panchayat and Municipal ward counts, and manage village lists offline.
                      </p>
                    </div>
                    <div className="shrink-0">
                      <PWAInstallButton variant="card" />
                    </div>
                  </div>
                </section>

                {/* National Summary Cards */}
                <SummaryCardsStrip items={nationalCards} />

                {/* Filter + Search Controls */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-1 rounded-xl bg-slate-200/70 p-1 overflow-x-auto">
                    {(
                      [
                        { id: 'all', label: 'All (36)' },
                        { id: 'State', label: 'States (28)' },
                        { id: 'Union Territory', label: 'Union Territories (8)' },
                      ] as Array<{ id: RegionFilter; label: string }>
                    ).map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setRegionFilter(tab.id)}
                        className={`min-h-[40px] px-4 py-1.5 text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                          regionFilter === tab.id
                            ? 'bg-white text-slate-900 shadow-xs'
                            : 'text-slate-700 hover:text-slate-900'
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>

                  <div className="relative w-full sm:w-80">
                    <Search
                      className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400"
                      aria-hidden="true"
                    />
                    <input
                      type="search"
                      value={stateQuery}
                      onChange={(e) => setStateQuery(e.target.value)}
                      placeholder="Filter state or UT..."
                      className="w-full min-h-[44px] rounded-xl border border-slate-300 bg-white pl-10 pr-4 py-2 text-sm text-slate-900 placeholder:text-slate-500 focus:border-[#0F2744] focus:outline-none"
                    />
                  </div>
                </div>

                {/* States & UTs Grid */}
                {filteredStates.length === 0 ? (
                  <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center">
                    <p className="font-semibold text-slate-900">No State or UT matches &ldquo;{stateQuery}&rdquo;</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {filteredStates.map((st) => {
                      const s = computeStateSummary(st);
                      return (
                        <button
                          key={st.id}
                          type="button"
                          onClick={() => selectState(st.id)}
                          className="group min-h-[84px] rounded-xl border border-slate-200 bg-white p-4 text-left hover:border-[#0F2744] transition-colors flex items-center justify-between gap-3"
                        >
                          <div className="min-w-0">
                            <p className="text-xs font-medium text-slate-500">
                              {st.type} · {st.capital}
                            </p>
                            <h2 className="mt-0.5 font-display text-base font-bold text-slate-900 truncate group-hover:text-[#0F2744]">
                              {st.name}
                            </h2>
                            <p className="mt-1 text-xs text-slate-600 tabular-nums">
                              {s.lokSabhaCount} Lok Sabha · {s.vidhanSabhaCount} Vidhan Sabha
                              {s.configuredUnitsCount > 0
                                ? ` · ${s.configuredUnitsCount} updated`
                                : ''}
                            </p>
                          </div>
                          <ChevronRight
                            className="h-5 w-5 text-slate-400 group-hover:text-[#0F2744] shrink-0"
                            aria-hidden="true"
                          />
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* LEVEL 2: SELECTED STATE -> LOK SABHA LIST */}
            {selectedState && !selectedLs && (
              <div className="space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200 pb-5">
                  <div>
                    <p className="text-xs font-medium text-slate-600">
                      {selectedState.type} · Capital: {selectedState.capital}
                    </p>
                    <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-slate-900">
                      {selectedState.name}
                    </h1>
                  </div>
                  <button
                    type="button"
                    onClick={() => exportAsCSV({ stateId: selectedState.id })}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-50 whitespace-nowrap self-start sm:self-auto"
                  >
                    <Download className="h-4 w-4" aria-hidden="true" />
                    <span>Export {selectedState.code} CSV</span>
                  </button>
                </div>

                <SummaryCardsStrip items={stateCards} />

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <h2 className="font-display text-lg font-bold text-slate-900">
                    Lok Sabha Constituencies ({selectedState.lokSabhas.length})
                  </h2>
                  <div className="relative w-full sm:w-80">
                    <Search
                      className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400"
                      aria-hidden="true"
                    />
                    <input
                      type="search"
                      value={lsQuery}
                      onChange={(e) => setLsQuery(e.target.value)}
                      placeholder="Filter Lok Sabha constituency..."
                      className="w-full min-h-[44px] rounded-xl border border-slate-300 bg-white pl-10 pr-4 py-2 text-sm text-slate-900 placeholder:text-slate-500 focus:border-[#0F2744] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {filteredLokSabhas.map((ls, idx) => {
                    const lsSum = computeLokSabhaSummary(ls);
                    return (
                      <button
                        key={ls.id}
                        type="button"
                        onClick={() => selectLokSabha(ls.id)}
                        className="group min-h-[80px] rounded-xl border border-slate-200 bg-white p-4 text-left hover:border-[#0F2744] transition-colors flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-medium text-slate-500">
                            LS {String(idx + 1).padStart(2, '0')}
                            {ls.reservedCategory ? ` · ${ls.reservedCategory}` : ''}
                          </p>
                          <h3 className="mt-0.5 font-display text-base font-bold text-slate-900 truncate group-hover:text-[#0F2744]">
                            {ls.name}
                          </h3>
                          <p className="mt-1 text-xs text-slate-600 tabular-nums">
                            {ls.vidhanSabhas.length > 0
                              ? `${ls.vidhanSabhas.length} Vidhan Sabha`
                              : 'UT Direct Administrative Unit'}
                            {lsSum.totalVillagesCount > 0
                              ? ` · ${lsSum.totalVillagesCount} Villages`
                              : ''}
                          </p>
                        </div>
                        <ChevronRight
                          className="h-5 w-5 text-slate-400 group-hover:text-[#0F2744] shrink-0"
                          aria-hidden="true"
                        />
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* LEVEL 3: SELECTED LOK SABHA -> VIDHAN SABHA LIST */}
            {selectedState && selectedLs && !selectedUnit && (
              <div className="space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200 pb-5">
                  <div>
                    <p className="text-xs font-medium text-slate-600">
                      {selectedState.name} · Lok Sabha Constituency
                      {selectedLs.reservedCategory ? ` · ${selectedLs.reservedCategory}` : ''}
                    </p>
                    <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-slate-900">
                      {selectedLs.name}
                    </h1>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setShowAddUnitModal(true)}
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-50 whitespace-nowrap"
                    >
                      <Plus className="h-4 w-4" aria-hidden="true" />
                      <span>Add Assembly / Unit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        exportAsCSV({ stateId: selectedState.id, lokSabhaId: selectedLs.id })
                      }
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#0F2744] px-4 py-2 text-sm font-semibold text-white hover:bg-[#16365D] whitespace-nowrap"
                    >
                      <Download className="h-4 w-4" aria-hidden="true" />
                      <span>Export LS CSV</span>
                    </button>
                  </div>
                </div>

                <SummaryCardsStrip items={lsCards} />

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <h2 className="font-display text-lg font-bold text-slate-900">
                    {selectedLs.vidhanSabhas.length > 0
                      ? `Vidhan Sabha Constituencies (${lsUnits.length})`
                      : 'Administrative Unit'}
                  </h2>
                  {lsUnits.length > 3 && (
                    <div className="relative w-full sm:w-80">
                      <Search
                        className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400"
                        aria-hidden="true"
                      />
                      <input
                        type="search"
                        value={vsQuery}
                        onChange={(e) => setVsQuery(e.target.value)}
                        placeholder="Filter Vidhan Sabha..."
                        className="w-full min-h-[44px] rounded-xl border border-slate-300 bg-white pl-10 pr-4 py-2 text-sm text-slate-900 placeholder:text-slate-500 focus:border-[#0F2744] focus:outline-none"
                      />
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {filteredUnits.map((vs, idx) => {
                    const m = getEffectiveUnitMetrics(store.vidhanSabhaData[vs.id]);
                    return (
                      <button
                        key={vs.id}
                        type="button"
                        onClick={() => selectUnit(vs.id)}
                        className="group min-h-[88px] rounded-xl border border-slate-200 bg-white p-4 text-left hover:border-[#0F2744] transition-colors flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-medium text-slate-500">
                            {selectedLs.vidhanSabhas.length > 0
                              ? `VS ${String(idx + 1).padStart(2, '0')}`
                              : 'UT Unit'}
                            {vs.reservedCategory ? ` · ${vs.reservedCategory}` : ''}
                            {m.isConfigured ? ' · Saved' : ''}
                          </p>
                          <h3 className="mt-0.5 font-display text-base font-bold text-slate-900 truncate group-hover:text-[#0F2744]">
                            {vs.name}
                          </h3>
                          <p className="mt-1 text-xs text-slate-600 tabular-nums">
                            {m.talukasCount} Talukas · {m.totalVillagesCount} Villages ·{' '}
                            {m.urbanWardsCount} Wards
                          </p>
                        </div>
                        <ChevronRight
                          className="h-5 w-5 text-slate-400 group-hover:text-[#0F2744] shrink-0"
                          aria-hidden="true"
                        />
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* LEVEL 4: VIDHAN SABHA WORKSPACE */}
            {selectedState && selectedLs && selectedUnit && (
              <VidhanSabhaWorkspace
                state={selectedState}
                lokSabha={selectedLs}
                unit={selectedUnit}
                data={getUnitData(selectedUnit.id)}
                onUpdateCounts={updateUnitCounts}
                onAddVillage={addVillage}
                onBulkAddVillages={bulkAddVillages}
                onUpdateVillage={updateVillage}
                onDeleteVillage={deleteVillage}
                onAddUrbanBody={addUrbanBody}
                onUpdateUrbanBody={updateUrbanBody}
                onDeleteUrbanBody={deleteUrbanBody}
                onExportUnitCSV={() =>
                  exportAsCSV({
                    stateId: selectedState.id,
                    lokSabhaId: selectedLs.id,
                    unitId: selectedUnit.id,
                  })
                }
              />
            )}
          </div>
        )}
      </main>

      {/* Modal: Add Custom Assembly / Zone */}
      {showAddUnitModal && selectedState && selectedLs && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/50 p-0 sm:p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-t-3xl sm:rounded-2xl bg-white p-6 shadow-xl border border-slate-200">
            <div className="flex items-center justify-between gap-4 pb-3 border-b border-slate-100">
              <h3 className="font-display text-lg font-bold text-slate-900">
                Add Assembly / Sub-Unit
              </h3>
              <button
                type="button"
                onClick={() => setShowAddUnitModal(false)}
                aria-label="Close"
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleAddCustomUnit} className="mt-4 space-y-4">
              <p className="text-xs text-slate-600">
                Adding under {selectedLs.name} ({selectedState.name})
              </p>
              <label className="block">
                <span className="block text-sm font-medium text-slate-800">
                  Constituency / Zone Name *
                </span>
                <input
                  type="text"
                  required
                  autoFocus
                  value={newUnitName}
                  onChange={(e) => setNewUnitName(e.target.value)}
                  placeholder="Enter Vidhan Sabha or zone name"
                  className="mt-1.5 w-full min-h-[44px] rounded-xl border border-slate-300 px-3.5 py-2 text-base text-slate-900 focus:border-[#0F2744] focus:outline-none"
                />
              </label>

              <div>
                <span className="block text-sm font-medium text-slate-800 mb-1.5">
                  Reservation Category (Optional)
                </span>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { val: '', label: 'General' },
                    { val: 'SC', label: 'SC' },
                    { val: 'ST', label: 'ST' },
                  ].map((opt) => (
                    <button
                      key={opt.label}
                      type="button"
                      onClick={() => setNewUnitCategory(opt.val as '' | 'SC' | 'ST')}
                      className={`min-h-[42px] rounded-xl border text-sm font-semibold ${
                        newUnitCategory === opt.val
                          ? 'border-[#0F2744] bg-[#0F2744] text-white'
                          : 'border-slate-300 bg-white text-slate-700'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddUnitModal(false)}
                  className="min-h-[44px] rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="min-h-[44px] rounded-xl bg-[#0F2744] px-5 py-2 text-sm font-semibold text-white hover:bg-[#16365D]"
                >
                  Add Unit
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Mobile Bottom Tab Bar (< 768px): keeps total sticky height <= 15% */}
      <nav
        aria-label="Mobile Navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-30 h-14 border-t border-slate-200 bg-white/95 backdrop-blur-md grid grid-cols-3 items-center"
      >
        <button
          type="button"
          onClick={() => setActiveTab('directory')}
          className={`flex flex-col items-center justify-center h-full text-xs font-medium ${
            activeTab === 'directory' ? 'text-[#D95F18] font-semibold' : 'text-slate-600'
          }`}
        >
          <FolderTree className="h-5 w-5" aria-hidden="true" />
          <span className="mt-0.5">Directory</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('search')}
          className={`flex flex-col items-center justify-center h-full text-xs font-medium ${
            activeTab === 'search' ? 'text-[#D95F18] font-semibold' : 'text-slate-600'
          }`}
        >
          <Search className="h-5 w-5" aria-hidden="true" />
          <span className="mt-0.5">Search</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('backup')}
          className={`flex flex-col items-center justify-center h-full text-xs font-medium ${
            activeTab === 'backup' ? 'text-[#D95F18] font-semibold' : 'text-slate-600'
          }`}
        >
          <Database className="h-5 w-5" aria-hidden="true" />
          <span className="mt-0.5">Data & Export</span>
        </button>
      </nav>
    </div>
  );
}
