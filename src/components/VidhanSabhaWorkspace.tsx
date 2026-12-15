import React, { useEffect, useMemo, useState } from 'react';
import {
  Building2,
  Check,
  Edit3,
  ListPlus,
  MapPin,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import type {
  AssemblyConstituency,
  LokSabhaConstituency,
  StateOrUT,
  UrbanBodyType,
  UrbanLocalBody,
  VidhanSabhaData,
  VillageEntry,
} from '../types/campaign';
import { getEffectiveUnitMetrics } from '../hooks/useCampaignStore';
import { SummaryCardsStrip, type SummaryStatItem } from './SummaryCardsStrip';

interface VidhanSabhaWorkspaceProps {
  state: StateOrUT;
  lokSabha: LokSabhaConstituency;
  unit: AssemblyConstituency;
  data: VidhanSabhaData;
  onUpdateCounts: (unitId: string, patch: Partial<VidhanSabhaData>) => void;
  onAddVillage: (unitId: string, input: Omit<VillageEntry, 'id' | 'updatedAt'>) => void;
  onBulkAddVillages: (unitId: string, names: string[], taluka?: string) => number;
  onUpdateVillage: (unitId: string, villageId: string, patch: Partial<VillageEntry>) => void;
  onDeleteVillage: (unitId: string, villageId: string) => void;
  onAddUrbanBody: (unitId: string, input: Omit<UrbanLocalBody, 'id'>) => void;
  onUpdateUrbanBody: (unitId: string, bodyId: string, patch: Partial<UrbanLocalBody>) => void;
  onDeleteUrbanBody: (unitId: string, bodyId: string) => void;
  onExportUnitCSV: () => void;
}

type SectionTab = 'counts' | 'villages' | 'urban';

function parsePositiveInt(value: string): number {
  const num = parseInt(value.replace(/[^0-9]/g, ''), 10);
  return Number.isNaN(num) || num < 0 ? 0 : num;
}

export const VidhanSabhaWorkspace: React.FC<VidhanSabhaWorkspaceProps> = ({
  state,
  lokSabha,
  unit,
  data,
  onUpdateCounts,
  onAddVillage,
  onBulkAddVillages,
  onUpdateVillage,
  onDeleteVillage,
  onAddUrbanBody,
  onUpdateUrbanBody,
  onDeleteUrbanBody,
  onExportUnitCSV,
}) => {
  const [activeTab, setActiveTab] = useState<SectionTab>('counts');
  const [saveToast, setSaveToast] = useState<string | null>(null);

  // Counts form state synced with current unit
  const [talukasCount, setTalukasCount] = useState(String(data.talukasCount || 0));
  const [zillaSeats, setZillaSeats] = useState(String(data.zillaPanchayatSeats || 0));
  const [talukaSeats, setTalukaSeats] = useState(String(data.talukaPanchayatSeats || 0));
  const [totalVillages, setTotalVillages] = useState(String(data.totalVillagesCount || 0));
  const [nagarpalikas, setNagarpalikas] = useState(String(data.nagarpalikasCount || 0));
  const [mahanagarpalikas, setMahanagarpalikas] = useState(String(data.mahanagarpalikasCount || 0));
  const [urbanWards, setUrbanWards] = useState(String(data.urbanWardsCount || 0));
  const [coordinatorName, setCoordinatorName] = useState(data.coordinatorName || '');
  const [coordinatorPhone, setCoordinatorPhone] = useState(data.coordinatorPhone || '');

  useEffect(() => {
    setTalukasCount(String(data.talukasCount || 0));
    setZillaSeats(String(data.zillaPanchayatSeats || 0));
    setTalukaSeats(String(data.talukaPanchayatSeats || 0));
    setTotalVillages(String(data.totalVillagesCount || 0));
    setNagarpalikas(String(data.nagarpalikasCount || 0));
    setMahanagarpalikas(String(data.mahanagarpalikasCount || 0));
    setUrbanWards(String(data.urbanWardsCount || 0));
    setCoordinatorName(data.coordinatorName || '');
    setCoordinatorPhone(data.coordinatorPhone || '');
  }, [unit.id, data]);

  // Village search & modal state
  const [villageQuery, setVillageQuery] = useState('');
  const [showVillageModal, setShowVillageModal] = useState(false);
  const [editingVillage, setEditingVillage] = useState<VillageEntry | null>(null);
  const [vName, setVName] = useState('');
  const [vTaluka, setVTaluka] = useState('');
  const [vGramPanchayat, setVGramPanchayat] = useState('');
  const [vBooths, setVBooths] = useState('');
  const [vNotes, setVNotes] = useState('');
  const [confirmDeleteVillageId, setConfirmDeleteVillageId] = useState<string | null>(null);

  // Bulk add villages modal
  const [showBulkModal, setShowBulkModal] = useState(false);
  const [bulkText, setBulkText] = useState('');
  const [bulkTaluka, setBulkTaluka] = useState('');

  // Urban body modal
  const [showUrbanModal, setShowUrbanModal] = useState(false);
  const [editingUrban, setEditingUrban] = useState<UrbanLocalBody | null>(null);
  const [uName, setUName] = useState('');
  const [uType, setUType] = useState<UrbanBodyType>('Nagarpalika');
  const [uWards, setUWards] = useState('');
  const [confirmDeleteUrbanId, setConfirmDeleteUrbanId] = useState<string | null>(null);

  const metrics = useMemo(() => getEffectiveUnitMetrics(data), [data]);

  const summaryItems: SummaryStatItem[] = [
    { label: 'Talukas / Blocks', value: metrics.talukasCount },
    { label: 'Zilla Panchayat Seats', value: metrics.zillaPanchayatSeats },
    { label: 'Taluka Panchayat Seats', value: metrics.talukaPanchayatSeats },
    {
      label: 'Total Villages',
      value: metrics.totalVillagesCount,
      detail: `${metrics.loggedVillagesCount} listed below`,
    },
    {
      label: 'Nagarpalika & Maha.',
      value: metrics.nagarpalikasCount + metrics.mahanagarpalikasCount,
      detail: `${metrics.nagarpalikasCount} NP · ${metrics.mahanagarpalikasCount} MNP`,
    },
    { label: 'Urban Wards / Blocks', value: metrics.urbanWardsCount },
  ];

  const triggerToast = (msg: string) => {
    setSaveToast(msg);
    window.setTimeout(() => {
      setSaveToast((curr) => (curr === msg ? null : curr));
    }, 2600);
  };

  const handleSaveCounts = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateCounts(unit.id, {
      talukasCount: parsePositiveInt(talukasCount),
      zillaPanchayatSeats: parsePositiveInt(zillaSeats),
      talukaPanchayatSeats: parsePositiveInt(talukaSeats),
      totalVillagesCount: parsePositiveInt(totalVillages),
      nagarpalikasCount: parsePositiveInt(nagarpalikas),
      mahanagarpalikasCount: parsePositiveInt(mahanagarpalikas),
      urbanWardsCount: parsePositiveInt(urbanWards),
      coordinatorName: coordinatorName.trim(),
      coordinatorPhone: coordinatorPhone.trim(),
    });
    triggerToast('Saved constituency counts');
  };

  const openAddVillage = () => {
    setEditingVillage(null);
    setVName('');
    setVTaluka('');
    setVGramPanchayat('');
    setVBooths('');
    setVNotes('');
    setShowVillageModal(true);
  };

  const openEditVillage = (village: VillageEntry) => {
    setEditingVillage(village);
    setVName(village.name);
    setVTaluka(village.taluka || '');
    setVGramPanchayat(village.gramPanchayat || '');
    setVBooths(village.boothsCount ? String(village.boothsCount) : '');
    setVNotes(village.notes || '');
    setShowVillageModal(true);
  };

  const handleVillageSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!vName.trim()) return;
    const payload = {
      name: vName.trim(),
      taluka: vTaluka.trim() || undefined,
      gramPanchayat: vGramPanchayat.trim() || undefined,
      boothsCount: vBooths.trim() ? parsePositiveInt(vBooths) : undefined,
      notes: vNotes.trim() || undefined,
    };

    if (editingVillage) {
      onUpdateVillage(unit.id, editingVillage.id, payload);
      triggerToast(`Updated "${payload.name}"`);
    } else {
      onAddVillage(unit.id, payload);
      triggerToast(`Added "${payload.name}"`);
    }
    setShowVillageModal(false);
  };

  const handleBulkSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const names = bulkText
      .split(/[\n,]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    if (names.length === 0) return;
    onBulkAddVillages(unit.id, names, bulkTaluka);
    setBulkText('');
    setBulkTaluka('');
    setShowBulkModal(false);
    triggerToast(`Added ${names.length} village entries`);
  };

  const openAddUrban = () => {
    setEditingUrban(null);
    setUName('');
    setUType('Nagarpalika');
    setUWards('');
    setShowUrbanModal(true);
  };

  const openEditUrban = (body: UrbanLocalBody) => {
    setEditingUrban(body);
    setUName(body.name);
    setUType(body.type);
    setUWards(String(body.wardsCount || 0));
    setShowUrbanModal(true);
  };

  const handleUrbanSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!uName.trim()) return;
    const payload = {
      name: uName.trim(),
      type: uType,
      wardsCount: parsePositiveInt(uWards),
    };
    if (editingUrban) {
      onUpdateUrbanBody(unit.id, editingUrban.id, payload);
      triggerToast(`Updated "${payload.name}"`);
    } else {
      onAddUrbanBody(unit.id, payload);
      triggerToast(`Added "${payload.name}"`);
    }
    setShowUrbanModal(false);
  };

  const filteredVillages = useMemo(() => {
    const q = villageQuery.trim().toLowerCase();
    if (!q) return data.villages;
    return data.villages.filter(
      (v) =>
        v.name.toLowerCase().includes(q) ||
        (v.taluka && v.taluka.toLowerCase().includes(q)) ||
        (v.gramPanchayat && v.gramPanchayat.toLowerCase().includes(q))
    );
  }, [data.villages, villageQuery]);

  return (
    <div className="space-y-6">
      {/* Header Title & Context */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <p className="text-xs font-medium text-slate-600">
            {state.name} · {lokSabha.name} Lok Sabha
            {unit.reservedCategory ? ` · Reserved (${unit.reservedCategory})` : ''}
          </p>
          <h2 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-slate-900 text-balance">
            {unit.name}
          </h2>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={openAddVillage}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#D95F18] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#c25313] transition-colors whitespace-nowrap"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Add Village</span>
          </button>
          <button
            type="button"
            onClick={onExportUnitCSV}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-800 hover:bg-slate-50 transition-colors whitespace-nowrap"
          >
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Save Feedback */}
      {saveToast && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-900"
        >
          <Check className="h-4 w-4 text-emerald-700 shrink-0" aria-hidden="true" />
          <span>{saveToast}</span>
        </div>
      )}

      {/* Top KPI Summary Cards */}
      <SummaryCardsStrip items={summaryItems} />

      {/* Segmented Navigation Tabs */}
      <div className="flex items-center gap-1 rounded-xl bg-slate-100 p-1 overflow-x-auto">
        <button
          type="button"
          onClick={() => setActiveTab('counts')}
          className={`min-h-[42px] flex-1 px-4 py-2 text-sm font-semibold rounded-lg transition-colors whitespace-nowrap ${
            activeTab === 'counts'
              ? 'bg-white text-slate-900 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Seat & Unit Counts
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('villages')}
          className={`min-h-[42px] flex-1 px-4 py-2 text-sm font-semibold rounded-lg transition-colors whitespace-nowrap ${
            activeTab === 'villages'
              ? 'bg-white text-slate-900 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Villages ({data.villages.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('urban')}
          className={`min-h-[42px] flex-1 px-4 py-2 text-sm font-semibold rounded-lg transition-colors whitespace-nowrap ${
            activeTab === 'urban'
              ? 'bg-white text-slate-900 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Nagarpalika & Wards ({data.urbanBodies.length})
        </button>
      </div>

      {/* TAB 1: Counts Form */}
      {activeTab === 'counts' && (
        <form
          onSubmit={handleSaveCounts}
          className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 space-y-6"
        >
          <div>
            <h3 className="font-display text-lg font-bold text-slate-900">
              Update Constituency Counts
            </h3>
            <p className="mt-1 text-sm text-slate-600">
              Enter total Talukas, Panchayat seats, Villages, and Urban Municipal counts for {unit.name}.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <label className="block">
              <span className="block text-sm font-medium text-slate-800">
                Total Talukas / Blocks
              </span>
              <input
                type="number"
                min={0}
                inputMode="numeric"
                value={talukasCount}
                onChange={(e) => setTalukasCount(e.target.value)}
                className="mt-1.5 w-full min-h-[44px] rounded-xl border border-slate-300 bg-white px-3.5 py-2 font-mono-num text-base text-slate-900 focus:border-[#0F2744] focus:outline-none focus:ring-2 focus:ring-[#0F2744]/20"
              />
            </label>

            <label className="block">
              <span className="block text-sm font-medium text-slate-800">
                Zilla Panchayat Seats
              </span>
              <input
                type="number"
                min={0}
                inputMode="numeric"
                value={zillaSeats}
                onChange={(e) => setZillaSeats(e.target.value)}
                className="mt-1.5 w-full min-h-[44px] rounded-xl border border-slate-300 bg-white px-3.5 py-2 font-mono-num text-base text-slate-900 focus:border-[#0F2744] focus:outline-none focus:ring-2 focus:ring-[#0F2744]/20"
              />
            </label>

            <label className="block">
              <span className="block text-sm font-medium text-slate-800">
                Taluka Panchayat Seats
              </span>
              <input
                type="number"
                min={0}
                inputMode="numeric"
                value={talukaSeats}
                onChange={(e) => setTalukaSeats(e.target.value)}
                className="mt-1.5 w-full min-h-[44px] rounded-xl border border-slate-300 bg-white px-3.5 py-2 font-mono-num text-base text-slate-900 focus:border-[#0F2744] focus:outline-none focus:ring-2 focus:ring-[#0F2744]/20"
              />
            </label>

            <label className="block">
              <span className="block text-sm font-medium text-slate-800">
                Total Villages in Constituency
              </span>
              <input
                type="number"
                min={0}
                inputMode="numeric"
                value={totalVillages}
                onChange={(e) => setTotalVillages(e.target.value)}
                className="mt-1.5 w-full min-h-[44px] rounded-xl border border-slate-300 bg-white px-3.5 py-2 font-mono-num text-base text-slate-900 focus:border-[#0F2744] focus:outline-none focus:ring-2 focus:ring-[#0F2744]/20"
              />
            </label>

            <label className="block">
              <span className="block text-sm font-medium text-slate-800">
                Total Nagarpalikas (Municipalities)
              </span>
              <input
                type="number"
                min={0}
                inputMode="numeric"
                value={nagarpalikas}
                onChange={(e) => setNagarpalikas(e.target.value)}
                className="mt-1.5 w-full min-h-[44px] rounded-xl border border-slate-300 bg-white px-3.5 py-2 font-mono-num text-base text-slate-900 focus:border-[#0F2744] focus:outline-none focus:ring-2 focus:ring-[#0F2744]/20"
              />
            </label>

            <label className="block">
              <span className="block text-sm font-medium text-slate-800">
                Total Mahanagarpalikas (Corporations)
              </span>
              <input
                type="number"
                min={0}
                inputMode="numeric"
                value={mahanagarpalikas}
                onChange={(e) => setMahanagarpalikas(e.target.value)}
                className="mt-1.5 w-full min-h-[44px] rounded-xl border border-slate-300 bg-white px-3.5 py-2 font-mono-num text-base text-slate-900 focus:border-[#0F2744] focus:outline-none focus:ring-2 focus:ring-[#0F2744]/20"
              />
            </label>

            <label className="block">
              <span className="block text-sm font-medium text-slate-800">
                Total Wards / Blocks (Urban)
              </span>
              <input
                type="number"
                min={0}
                inputMode="numeric"
                value={urbanWards}
                onChange={(e) => setUrbanWards(e.target.value)}
                className="mt-1.5 w-full min-h-[44px] rounded-xl border border-slate-300 bg-white px-3.5 py-2 font-mono-num text-base text-slate-900 focus:border-[#0F2744] focus:outline-none focus:ring-2 focus:ring-[#0F2744]/20"
              />
            </label>

            <label className="block">
              <span className="block text-sm font-medium text-slate-800">
                Campaign Coordinator (Optional)
              </span>
              <input
                type="text"
                placeholder="Full name"
                value={coordinatorName}
                onChange={(e) => setCoordinatorName(e.target.value)}
                className="mt-1.5 w-full min-h-[44px] rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-base text-slate-900 focus:border-[#0F2744] focus:outline-none focus:ring-2 focus:ring-[#0F2744]/20"
              />
            </label>

            <label className="block">
              <span className="block text-sm font-medium text-slate-800">
                Coordinator Phone (Optional)
              </span>
              <input
                type="tel"
                inputMode="tel"
                placeholder="10-digit mobile"
                value={coordinatorPhone}
                onChange={(e) => setCoordinatorPhone(e.target.value)}
                className="mt-1.5 w-full min-h-[44px] rounded-xl border border-slate-300 bg-white px-3.5 py-2 font-mono-num text-base text-slate-900 focus:border-[#0F2744] focus:outline-none focus:ring-2 focus:ring-[#0F2744]/20"
              />
            </label>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
            <p className="text-xs text-slate-500">
              {data.updatedAt
                ? `Last saved on ${new Date(data.updatedAt).toLocaleString('en-IN')}`
                : 'Saved locally on this device for offline use'}
            </p>
            <button
              type="submit"
              className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-[#0F2744] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#16365D] transition-colors whitespace-nowrap"
            >
              <Check className="h-4 w-4" aria-hidden="true" />
              <span>Save Counts</span>
            </button>
          </div>
        </form>
      )}

      {/* TAB 2: Villages Directory */}
      {activeTab === 'villages' && (
        <div className="rounded-2xl border border-slate-200 bg-white">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 sm:p-5 border-b border-slate-200">
            <div className="relative flex-1">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="search"
                value={villageQuery}
                onChange={(e) => setVillageQuery(e.target.value)}
                placeholder="Filter villages by name, taluka, or gram panchayat..."
                className="w-full min-h-[44px] rounded-xl border border-slate-300 bg-slate-50 pl-10 pr-4 py-2 text-sm text-slate-900 placeholder:text-slate-500 focus:bg-white focus:border-[#0F2744] focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setShowBulkModal(true)}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-50 whitespace-nowrap"
              >
                <ListPlus className="h-4 w-4" aria-hidden="true" />
                <span>Bulk Add</span>
              </button>
              <button
                type="button"
                onClick={openAddVillage}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#D95F18] px-4 py-2 text-sm font-semibold text-white hover:bg-[#c25313] whitespace-nowrap"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>Add Village</span>
              </button>
            </div>
          </div>

          {filteredVillages.length === 0 ? (
            <div className="p-8 sm:p-12 text-center">
              <MapPin className="mx-auto h-9 w-9 text-slate-300" aria-hidden="true" />
              <h4 className="mt-3 font-display text-base font-bold text-slate-900">
                {data.villages.length === 0 ? 'No villages added yet' : 'No matching villages'}
              </h4>
              <p className="mt-1 text-sm text-slate-600 max-w-md mx-auto">
                {data.villages.length === 0
                  ? `Start logging villages under ${unit.name} one by one or paste a list with Bulk Add.`
                  : 'Try clearing your search filter to see all villages in this constituency.'}
              </p>
              {data.villages.length === 0 && (
                <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={openAddVillage}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#0F2744] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#16365D]"
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    <span>Add First Village</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowBulkModal(true)}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50"
                  >
                    <ListPlus className="h-4 w-4" aria-hidden="true" />
                    <span>Bulk Paste List</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <ul className="divide-y divide-slate-100">
              {filteredVillages.map((village, idx) => (
                <li
                  key={village.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 sm:px-5 py-3.5 hover:bg-slate-50/70 transition-colors"
                >
                  <div className="min-w-0">
                    <div className="flex items-baseline gap-2.5">
                      <span className="font-mono-num text-xs text-slate-400 shrink-0">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <p className="font-semibold text-base text-slate-900 truncate">
                        {village.name}
                      </p>
                    </div>
                    <p className="mt-0.5 pl-6 text-xs text-slate-600">
                      {[
                        village.taluka ? `Taluka: ${village.taluka}` : null,
                        village.gramPanchayat ? `GP: ${village.gramPanchayat}` : null,
                        village.boothsCount ? `${village.boothsCount} Booths` : null,
                        village.notes ? village.notes : null,
                      ]
                        .filter(Boolean)
                        .join(' · ') || 'No additional details added'}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 pl-6 sm:pl-0 shrink-0">
                    <button
                      type="button"
                      onClick={() => openEditVillage(village)}
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                    >
                      <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Edit</span>
                    </button>

                    {confirmDeleteVillageId === village.id ? (
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            onDeleteVillage(unit.id, village.id);
                            setConfirmDeleteVillageId(null);
                            triggerToast(`Removed "${village.name}"`);
                          }}
                          className="min-h-[40px] rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-700"
                        >
                          Confirm
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteVillageId(null)}
                          className="min-h-[40px] rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteVillageId(village.id)}
                        aria-label={`Delete ${village.name}`}
                        className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 hover:text-red-600 hover:border-red-200"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {/* TAB 3: Nagarpalikas & Mahanagarpalikas */}
      {activeTab === 'urban' && (
        <div className="rounded-2xl border border-slate-200 bg-white">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 sm:p-5 border-b border-slate-200">
            <div>
              <h3 className="font-display text-base font-bold text-slate-900">
                Nagarpalikas & Mahanagarpalikas
              </h3>
              <p className="text-xs text-slate-600 mt-0.5">
                Track each Municipality or Municipal Corporation and its Wards / Blocks.
              </p>
            </div>
            <button
              type="button"
              onClick={openAddUrban}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#D95F18] px-4 py-2 text-sm font-semibold text-white hover:bg-[#c25313] whitespace-nowrap shrink-0"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Add Urban Body</span>
            </button>
          </div>

          {data.urbanBodies.length === 0 ? (
            <div className="p-8 sm:p-12 text-center">
              <Building2 className="mx-auto h-9 w-9 text-slate-300" aria-hidden="true" />
              <h4 className="mt-3 font-display text-base font-bold text-slate-900">
                No Nagarpalikas or Mahanagarpalikas added yet
              </h4>
              <p className="mt-1 text-sm text-slate-600 max-w-md mx-auto">
                Add each Nagarpalika or Mahanagarpalika under {unit.name} to track its exact Ward / Block count.
              </p>
              <button
                type="button"
                onClick={openAddUrban}
                className="mt-5 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#0F2744] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#16365D]"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>Add First Urban Body</span>
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-slate-100">
              {data.urbanBodies.map((body) => (
                <li
                  key={body.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 sm:px-5 py-4 hover:bg-slate-50/70"
                >
                  <div>
                    <p className="font-semibold text-base text-slate-900">{body.name}</p>
                    <p className="mt-0.5 text-xs text-slate-600">
                      {body.type} ·{' '}
                      <span className="font-mono-num font-semibold text-slate-800">
                        {body.wardsCount} Wards / Blocks
                      </span>
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => openEditUrban(body)}
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                    >
                      <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Edit</span>
                    </button>

                    {confirmDeleteUrbanId === body.id ? (
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            onDeleteUrbanBody(unit.id, body.id);
                            setConfirmDeleteUrbanId(null);
                            triggerToast(`Removed "${body.name}"`);
                          }}
                          className="min-h-[40px] rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-700"
                        >
                          Confirm
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteUrbanId(null)}
                          className="min-h-[40px] rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteUrbanId(body.id)}
                        aria-label={`Delete ${body.name}`}
                        className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 hover:text-red-600 hover:border-red-200"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {/* Modal: Add / Edit Single Village */}
      {showVillageModal && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/50 p-0 sm:p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-t-3xl sm:rounded-2xl bg-white p-6 shadow-xl border border-slate-200 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between gap-4 pb-3 border-b border-slate-100">
              <h3 className="font-display text-lg font-bold text-slate-900">
                {editingVillage ? 'Edit Village' : 'Add Village'}
              </h3>
              <button
                type="button"
                onClick={() => setShowVillageModal(false)}
                aria-label="Close"
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleVillageSubmit} className="mt-4 space-y-4">
              <label className="block">
                <span className="block text-sm font-medium text-slate-800">
                  Village Name *
                </span>
                <input
                  type="text"
                  required
                  autoFocus
                  value={vName}
                  onChange={(e) => setVName(e.target.value)}
                  placeholder="e.g. Rampur Kalan"
                  className="mt-1.5 w-full min-h-[44px] rounded-xl border border-slate-300 px-3.5 py-2 text-base text-slate-900 focus:border-[#0F2744] focus:outline-none"
                />
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="block">
                  <span className="block text-sm font-medium text-slate-800">
                    Taluka / Block
                  </span>
                  <input
                    type="text"
                    value={vTaluka}
                    onChange={(e) => setVTaluka(e.target.value)}
                    placeholder="e.g. Sadar Block"
                    className="mt-1.5 w-full min-h-[44px] rounded-xl border border-slate-300 px-3.5 py-2 text-base text-slate-900 focus:border-[#0F2744] focus:outline-none"
                  />
                </label>

                <label className="block">
                  <span className="block text-sm font-medium text-slate-800">
                    Gram Panchayat
                  </span>
                  <input
                    type="text"
                    value={vGramPanchayat}
                    onChange={(e) => setVGramPanchayat(e.target.value)}
                    placeholder="Optional"
                    className="mt-1.5 w-full min-h-[44px] rounded-xl border border-slate-300 px-3.5 py-2 text-base text-slate-900 focus:border-[#0F2744] focus:outline-none"
                  />
                </label>
              </div>

              <label className="block">
                <span className="block text-sm font-medium text-slate-800">
                  Polling Booths Count (Optional)
                </span>
                <input
                  type="number"
                  min={0}
                  inputMode="numeric"
                  value={vBooths}
                  onChange={(e) => setVBooths(e.target.value)}
                  placeholder="0"
                  className="mt-1.5 w-full min-h-[44px] rounded-xl border border-slate-300 px-3.5 py-2 font-mono-num text-base text-slate-900 focus:border-[#0F2744] focus:outline-none"
                />
              </label>

              <label className="block">
                <span className="block text-sm font-medium text-slate-800">
                  Campaign Notes (Optional)
                </span>
                <textarea
                  rows={2}
                  value={vNotes}
                  onChange={(e) => setVNotes(e.target.value)}
                  placeholder="Key contacts, booth captain, or local priorities"
                  className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-base text-slate-900 focus:border-[#0F2744] focus:outline-none"
                />
              </label>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowVillageModal(false)}
                  className="min-h-[44px] rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="min-h-[44px] rounded-xl bg-[#0F2744] px-5 py-2 text-sm font-semibold text-white hover:bg-[#16365D]"
                >
                  {editingVillage ? 'Save Changes' : 'Add Village'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Bulk Add Villages */}
      {showBulkModal && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/50 p-0 sm:p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-t-3xl sm:rounded-2xl bg-white p-6 shadow-xl border border-slate-200 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between gap-4 pb-3 border-b border-slate-100">
              <h3 className="font-display text-lg font-bold text-slate-900">
                Bulk Add Villages
              </h3>
              <button
                type="button"
                onClick={() => setShowBulkModal(false)}
                aria-label="Close"
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleBulkSubmit} className="mt-4 space-y-4">
              <label className="block">
                <span className="block text-sm font-medium text-slate-800">
                  Taluka / Block Name (Applied to all, optional)
                </span>
                <input
                  type="text"
                  value={bulkTaluka}
                  onChange={(e) => setBulkTaluka(e.target.value)}
                  placeholder="e.g. Anand Taluka"
                  className="mt-1.5 w-full min-h-[44px] rounded-xl border border-slate-300 px-3.5 py-2 text-base text-slate-900 focus:border-[#0F2744] focus:outline-none"
                />
              </label>

              <label className="block">
                <span className="block text-sm font-medium text-slate-800">
                  Village Names (One per line or comma-separated)
                </span>
                <textarea
                  rows={6}
                  required
                  value={bulkText}
                  onChange={(e) => setBulkText(e.target.value)}
                  placeholder={'Rampur\nSitapur\nGovindpur'}
                  className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-base text-slate-900 focus:border-[#0F2744] focus:outline-none"
                />
              </label>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowBulkModal(false)}
                  className="min-h-[44px] rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="min-h-[44px] rounded-xl bg-[#D95F18] px-5 py-2 text-sm font-semibold text-white hover:bg-[#c25313]"
                >
                  Add All Villages
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Add / Edit Urban Body */}
      {showUrbanModal && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/50 p-0 sm:p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-t-3xl sm:rounded-2xl bg-white p-6 shadow-xl border border-slate-200">
            <div className="flex items-center justify-between gap-4 pb-3 border-b border-slate-100">
              <h3 className="font-display text-lg font-bold text-slate-900">
                {editingUrban ? 'Edit Urban Body' : 'Add Nagarpalika / Mahanagarpalika'}
              </h3>
              <button
                type="button"
                onClick={() => setShowUrbanModal(false)}
                aria-label="Close"
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleUrbanSubmit} className="mt-4 space-y-4">
              <div>
                <span className="block text-sm font-medium text-slate-800 mb-1.5">
                  Body Type
                </span>
                <div className="grid grid-cols-2 gap-2">
                  {(['Nagarpalika', 'Mahanagarpalika'] as UrbanBodyType[]).map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setUType(t)}
                      className={`min-h-[44px] rounded-xl border px-3 py-2 text-sm font-semibold transition-colors ${
                        uType === t
                          ? 'border-[#0F2744] bg-[#0F2744] text-white'
                          : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              <label className="block">
                <span className="block text-sm font-medium text-slate-800">
                  Municipality / Corporation Name *
                </span>
                <input
                  type="text"
                  required
                  autoFocus
                  value={uName}
                  onChange={(e) => setUName(e.target.value)}
                  placeholder="e.g. Anand Nagarpalika"
                  className="mt-1.5 w-full min-h-[44px] rounded-xl border border-slate-300 px-3.5 py-2 text-base text-slate-900 focus:border-[#0F2744] focus:outline-none"
                />
              </label>

              <label className="block">
                <span className="block text-sm font-medium text-slate-800">
                  Total Wards / Blocks *
                </span>
                <input
                  type="number"
                  min={0}
                  required
                  inputMode="numeric"
                  value={uWards}
                  onChange={(e) => setUWards(e.target.value)}
                  placeholder="e.g. 36"
                  className="mt-1.5 w-full min-h-[44px] rounded-xl border border-slate-300 px-3.5 py-2 font-mono-num text-base text-slate-900 focus:border-[#0F2744] focus:outline-none"
                />
              </label>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowUrbanModal(false)}
                  className="min-h-[44px] rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="min-h-[44px] rounded-xl bg-[#0F2744] px-5 py-2 text-sm font-semibold text-white hover:bg-[#16365D]"
                >
                  {editingUrban ? 'Save Changes' : 'Add Urban Body'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
