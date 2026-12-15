import React, { useRef, useState } from 'react';
import { Check, Download, FileSpreadsheet, RotateCcw, Upload } from 'lucide-react';
import type { AggregatedSummary } from '../types/campaign';
import { PWAInstallButton } from './PWAInstallButton';

interface BackupExportViewProps {
  nationalSummary: AggregatedSummary;
  lastUpdatedAt: string;
  onExportCSV: (onlyConfigured: boolean) => void;
  onExportJSON: () => void;
  onImportJSON: (text: string, mode: 'merge' | 'replace') => { ok: boolean; message: string };
  onClearAll: () => void;
}

export const BackupExportView: React.FC<BackupExportViewProps> = ({
  nationalSummary,
  lastUpdatedAt,
  onExportCSV,
  onExportJSON,
  onImportJSON,
  onClearAll,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [importMode, setImportMode] = useState<'merge' | 'replace'>('merge');
  const [statusMessage, setStatusMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const res = onImportJSON(text, importMode);
      setStatusMessage({ ok: res.ok, text: res.message });
    } catch {
      setStatusMessage({ ok: false, text: 'Unable to read the selected file.' });
    }
    e.target.value = '';
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold text-slate-900">
          Offline Data & Export
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          All entries are saved directly on this device for offline field use. Export backups anytime.
        </p>
      </div>

      {statusMessage && (
        <div
          role="status"
          className={`flex items-center gap-2 rounded-xl border px-4 py-3 text-sm font-medium ${
            statusMessage.ok
              ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
              : 'border-red-200 bg-red-50 text-red-900'
          }`}
        >
          <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{statusMessage.text}</span>
        </div>
      )}

      {/* Storage Overview */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
        <h3 className="font-display text-lg font-bold text-slate-900">
          Saved Campaign Records
        </h3>
        <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div>
            <p className="text-xs font-medium text-slate-600">Configured Seats</p>
            <p className="mt-1 font-mono-num text-2xl font-bold text-slate-900">
              {nationalSummary.configuredUnitsCount.toLocaleString('en-IN')}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-slate-600">Villages Listed</p>
            <p className="mt-1 font-mono-num text-2xl font-bold text-slate-900">
              {nationalSummary.loggedVillagesCount.toLocaleString('en-IN')}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-slate-600">Urban Bodies</p>
            <p className="mt-1 font-mono-num text-2xl font-bold text-slate-900">
              {(
                nationalSummary.nagarpalikasCount + nationalSummary.mahanagarpalikasCount
              ).toLocaleString('en-IN')}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-slate-600">Last Updated</p>
            <p className="mt-1 text-sm font-semibold text-slate-800">
              {lastUpdatedAt ? new Date(lastUpdatedAt).toLocaleDateString('en-IN') : 'Today'}
            </p>
          </div>
        </div>
      </div>

      {/* Export Options */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 flex flex-col justify-between gap-4">
          <div>
            <h3 className="font-display text-lg font-bold text-slate-900">
              Spreadsheet Export (CSV)
            </h3>
            <p className="mt-1 text-sm text-slate-600">
              Open directly in Excel or Google Sheets with all seat counts, urban wards, and village lists.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => onExportCSV(true)}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#0F2744] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#16365D]"
            >
              <FileSpreadsheet className="h-4 w-4" aria-hidden="true" />
              <span>Export Edited Seats</span>
            </button>
            <button
              type="button"
              onClick={() => onExportCSV(false)}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50"
            >
              <span>Export All 4,123+ Seats</span>
            </button>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 flex flex-col justify-between gap-4">
          <div>
            <h3 className="font-display text-lg font-bold text-slate-900">
              Device Backup (JSON)
            </h3>
            <p className="mt-1 text-sm text-slate-600">
              Save a complete portable backup file to share with campaign coordinators or move to another phone.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={onExportJSON}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#D95F18] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#c25313]"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>Download JSON Backup</span>
            </button>
          </div>
        </div>
      </div>

      {/* Import Backup */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 space-y-4">
        <div>
          <h3 className="font-display text-lg font-bold text-slate-900">
            Restore or Merge Backup
          </h3>
          <p className="mt-1 text-sm text-slate-600">
            Load a previously exported PCampaign JSON backup file.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setImportMode('merge')}
            className={`min-h-[40px] rounded-xl px-4 py-2 text-sm font-semibold border transition-colors ${
              importMode === 'merge'
                ? 'border-[#0F2744] bg-[#0F2744] text-white'
                : 'border-slate-300 bg-white text-slate-700'
            }`}
          >
            Merge with Existing Data
          </button>
          <button
            type="button"
            onClick={() => setImportMode('replace')}
            className={`min-h-[40px] rounded-xl px-4 py-2 text-sm font-semibold border transition-colors ${
              importMode === 'replace'
                ? 'border-[#0F2744] bg-[#0F2744] text-white'
                : 'border-slate-300 bg-white text-slate-700'
            }`}
          >
            Replace All Existing Data
          </button>
        </div>

        <div>
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            onChange={handleFileChange}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50"
          >
            <Upload className="h-4 w-4" aria-hidden="true" />
            <span>Select JSON Backup File</span>
          </button>
        </div>
      </div>

      {/* Install Mobile App + Reset */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="font-display text-base font-bold text-slate-900">
            Mobile App Installation & Reset
          </h3>
          <p className="mt-1 text-sm text-slate-600">
            Install PCampaign to your phone home screen for one-tap offline field access.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <PWAInstallButton variant="card" />

          {confirmReset ? (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  onClearAll();
                  setConfirmReset(false);
                  setStatusMessage({ ok: true, text: 'All local entries cleared.' });
                }}
                className="min-h-[44px] rounded-xl bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
              >
                Confirm Clear All
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="min-h-[44px] rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-red-200 bg-white px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-50"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>Clear Local Edits</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
