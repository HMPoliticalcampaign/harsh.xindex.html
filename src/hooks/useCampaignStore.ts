import { useCallback, useEffect, useMemo, useState } from 'react';
import { INDIA_ELECTORAL_DATA } from '../data/indiaElectoralData';
import type {
  AggregatedSummary,
  AssemblyConstituency,
  CampaignStorePayload,
  LokSabhaConstituency,
  StateOrUT,
  UrbanLocalBody,
  VidhanSabhaData,
  VillageEntry,
} from '../types/campaign';

const STORAGE_KEY = 'pcampaign_store_v1';

const EMPTY_PAYLOAD: CampaignStorePayload = {
  version: 1,
  updatedAt: new Date().toISOString(),
  vidhanSabhaData: {},
  customAssemblies: [],
};

function generateId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}_${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
}

export function createEmptyUnitData(unitId: string): VidhanSabhaData {
  return {
    unitId,
    talukasCount: 0,
    zillaPanchayatSeats: 0,
    talukaPanchayatSeats: 0,
    totalVillagesCount: 0,
    nagarpalikasCount: 0,
    mahanagarpalikasCount: 0,
    urbanWardsCount: 0,
    urbanBodies: [],
    villages: [],
    coordinatorName: '',
    coordinatorPhone: '',
    updatedAt: '',
  };
}

export function getEffectiveUnitMetrics(data?: VidhanSabhaData) {
  if (!data) {
    return {
      talukasCount: 0,
      zillaPanchayatSeats: 0,
      talukaPanchayatSeats: 0,
      totalVillagesCount: 0,
      loggedVillagesCount: 0,
      nagarpalikasCount: 0,
      mahanagarpalikasCount: 0,
      urbanWardsCount: 0,
      isConfigured: false,
    };
  }

  const bodiesNagarpalikas = data.urbanBodies.filter((b) => b.type === 'Nagarpalika').length;
  const bodiesMahanagarpalikas = data.urbanBodies.filter((b) => b.type === 'Mahanagarpalika').length;
  const bodiesWards = data.urbanBodies.reduce((sum, b) => sum + (b.wardsCount || 0), 0);

  const nagarpalikasCount = Math.max(data.nagarpalikasCount || 0, bodiesNagarpalikas);
  const mahanagarpalikasCount = Math.max(data.mahanagarpalikasCount || 0, bodiesMahanagarpalikas);
  const urbanWardsCount = Math.max(data.urbanWardsCount || 0, bodiesWards);
  const totalVillagesCount = Math.max(data.totalVillagesCount || 0, data.villages.length);

  const isConfigured =
    data.talukasCount > 0 ||
    data.zillaPanchayatSeats > 0 ||
    data.talukaPanchayatSeats > 0 ||
    totalVillagesCount > 0 ||
    nagarpalikasCount > 0 ||
    mahanagarpalikasCount > 0 ||
    urbanWardsCount > 0 ||
    data.villages.length > 0 ||
    data.urbanBodies.length > 0 ||
    Boolean(data.coordinatorName?.trim());

  return {
    talukasCount: data.talukasCount || 0,
    zillaPanchayatSeats: data.zillaPanchayatSeats || 0,
    talukaPanchayatSeats: data.talukaPanchayatSeats || 0,
    totalVillagesCount,
    loggedVillagesCount: data.villages.length,
    nagarpalikasCount,
    mahanagarpalikasCount,
    urbanWardsCount,
    isConfigured,
  };
}

function loadStore(): CampaignStorePayload {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY_PAYLOAD;
    const parsed = JSON.parse(raw) as Partial<CampaignStorePayload>;
    if (parsed && parsed.version === 1 && parsed.vidhanSabhaData) {
      return {
        version: 1,
        updatedAt: parsed.updatedAt || new Date().toISOString(),
        vidhanSabhaData: parsed.vidhanSabhaData,
        customAssemblies: Array.isArray(parsed.customAssemblies) ? parsed.customAssemblies : [],
      };
    }
  } catch {
    // Fallback to empty payload if corrupted
  }
  return EMPTY_PAYLOAD;
}

export function useCampaignStore() {
  const [store, setStore] = useState<CampaignStorePayload>(() => loadStore());
  const [storageError, setStorageError] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
      setStorageError(null);
    } catch {
      setStorageError('Device storage limit reached. Export a JSON backup to safeguard your records.');
    }
  }, [store]);

  // Merge custom assemblies into master data cleanly
  const allRegions: StateOrUT[] = useMemo(() => {
    if (store.customAssemblies.length === 0) return INDIA_ELECTORAL_DATA;
    return INDIA_ELECTORAL_DATA.map((state) => {
      const stateAdditions = store.customAssemblies.filter((a) => a.stateId === state.id);
      if (stateAdditions.length === 0) return state;
      return {
        ...state,
        lokSabhas: state.lokSabhas.map((ls) => {
          const lsAdditions = stateAdditions.filter((a) => a.lokSabhaId === ls.id);
          if (lsAdditions.length === 0) return ls;
          return {
            ...ls,
            vidhanSabhas: [
              ...ls.vidhanSabhas,
              ...lsAdditions.map((a) => ({
                id: a.id,
                name: a.name,
                reservedCategory: a.reservedCategory,
                isCustom: true,
              })),
            ],
          };
        }),
      };
    });
  }, [store.customAssemblies]);

  const getLokSabhaUnits = useCallback(
    (ls: LokSabhaConstituency): AssemblyConstituency[] => {
      if (ls.vidhanSabhas.length > 0) return ls.vidhanSabhas;
      return [
        {
          id: `${ls.id}__ut-unit`,
          name: `${ls.name} (UT Administrative Unit)`,
        },
      ];
    },
    []
  );

  const getUnitData = useCallback(
    (unitId: string): VidhanSabhaData => {
      return store.vidhanSabhaData[unitId] || createEmptyUnitData(unitId);
    },
    [store.vidhanSabhaData]
  );

  const updateUnitCounts = useCallback(
    (unitId: string, patch: Partial<VidhanSabhaData>) => {
      setStore((prev) => {
        const current = prev.vidhanSabhaData[unitId] || createEmptyUnitData(unitId);
        const now = new Date().toISOString();
        return {
          ...prev,
          updatedAt: now,
          vidhanSabhaData: {
            ...prev.vidhanSabhaData,
            [unitId]: {
              ...current,
              ...patch,
              unitId,
              updatedAt: now,
            },
          },
        };
      });
    },
    []
  );

  const addVillage = useCallback(
    (unitId: string, input: Omit<VillageEntry, 'id' | 'updatedAt'>) => {
      const trimmedName = input.name.trim();
      if (!trimmedName) return;
      setStore((prev) => {
        const current = prev.vidhanSabhaData[unitId] || createEmptyUnitData(unitId);
        const now = new Date().toISOString();
        const newVillage: VillageEntry = {
          ...input,
          name: trimmedName,
          id: generateId('vil'),
          updatedAt: now,
        };
        const nextVillages = [newVillage, ...current.villages];
        const nextTotalVillages =
          current.totalVillagesCount <= current.villages.length
            ? nextVillages.length
            : current.totalVillagesCount;

        return {
          ...prev,
          updatedAt: now,
          vidhanSabhaData: {
            ...prev.vidhanSabhaData,
            [unitId]: {
              ...current,
              villages: nextVillages,
              totalVillagesCount: nextTotalVillages,
              updatedAt: now,
            },
          },
        };
      });
    },
    []
  );

  const bulkAddVillages = useCallback(
    (unitId: string, rawNames: string[], taluka?: string) => {
      const cleaned = rawNames
        .map((n) => n.trim())
        .filter((n) => n.length > 0);
      if (cleaned.length === 0) return 0;

      setStore((prev) => {
        const current = prev.vidhanSabhaData[unitId] || createEmptyUnitData(unitId);
        const now = new Date().toISOString();
        const existingLower = new Set(current.villages.map((v) => v.name.toLowerCase()));
        const uniqueToAdd = cleaned.filter((name) => {
          const lower = name.toLowerCase();
          if (existingLower.has(lower)) return false;
          existingLower.add(lower);
          return true;
        });

        if (uniqueToAdd.length === 0) return prev;

        const newEntries: VillageEntry[] = uniqueToAdd.map((name) => ({
          id: generateId('vil'),
          name,
          taluka: taluka?.trim() || undefined,
          updatedAt: now,
        }));

        const nextVillages = [...newEntries, ...current.villages];
        const nextTotalVillages = Math.max(current.totalVillagesCount, nextVillages.length);

        return {
          ...prev,
          updatedAt: now,
          vidhanSabhaData: {
            ...prev.vidhanSabhaData,
            [unitId]: {
              ...current,
              villages: nextVillages,
              totalVillagesCount: nextTotalVillages,
              updatedAt: now,
            },
          },
        };
      });

      return cleaned.length;
    },
    []
  );

  const updateVillage = useCallback(
    (unitId: string, villageId: string, patch: Partial<VillageEntry>) => {
      setStore((prev) => {
        const current = prev.vidhanSabhaData[unitId];
        if (!current) return prev;
        const now = new Date().toISOString();
        return {
          ...prev,
          updatedAt: now,
          vidhanSabhaData: {
            ...prev.vidhanSabhaData,
            [unitId]: {
              ...current,
              villages: current.villages.map((v) =>
                v.id === villageId ? { ...v, ...patch, updatedAt: now } : v
              ),
              updatedAt: now,
            },
          },
        };
      });
    },
    []
  );

  const deleteVillage = useCallback((unitId: string, villageId: string) => {
    setStore((prev) => {
      const current = prev.vidhanSabhaData[unitId];
      if (!current) return prev;
      const now = new Date().toISOString();
      return {
        ...prev,
        updatedAt: now,
        vidhanSabhaData: {
          ...prev.vidhanSabhaData,
          [unitId]: {
            ...current,
            villages: current.villages.filter((v) => v.id !== villageId),
            updatedAt: now,
          },
        },
      };
    });
  }, []);

  const addUrbanBody = useCallback(
    (unitId: string, input: Omit<UrbanLocalBody, 'id'>) => {
      const name = input.name.trim();
      if (!name) return;
      setStore((prev) => {
        const current = prev.vidhanSabhaData[unitId] || createEmptyUnitData(unitId);
        const now = new Date().toISOString();
        const nextBodies: UrbanLocalBody[] = [
          ...current.urbanBodies,
          { ...input, name, id: generateId('ulb') },
        ];
        const nagarCount = nextBodies.filter((b) => b.type === 'Nagarpalika').length;
        const mahaCount = nextBodies.filter((b) => b.type === 'Mahanagarpalika').length;
        const wardsSum = nextBodies.reduce((s, b) => s + (b.wardsCount || 0), 0);

        return {
          ...prev,
          updatedAt: now,
          vidhanSabhaData: {
            ...prev.vidhanSabhaData,
            [unitId]: {
              ...current,
              urbanBodies: nextBodies,
              nagarpalikasCount: Math.max(current.nagarpalikasCount, nagarCount),
              mahanagarpalikasCount: Math.max(current.mahanagarpalikasCount, mahaCount),
              urbanWardsCount: Math.max(current.urbanWardsCount, wardsSum),
              updatedAt: now,
            },
          },
        };
      });
    },
    []
  );

  const updateUrbanBody = useCallback(
    (unitId: string, bodyId: string, patch: Partial<UrbanLocalBody>) => {
      setStore((prev) => {
        const current = prev.vidhanSabhaData[unitId];
        if (!current) return prev;
        const now = new Date().toISOString();
        const nextBodies = current.urbanBodies.map((b) =>
          b.id === bodyId ? { ...b, ...patch } : b
        );
        const nagarCount = nextBodies.filter((b) => b.type === 'Nagarpalika').length;
        const mahaCount = nextBodies.filter((b) => b.type === 'Mahanagarpalika').length;
        const wardsSum = nextBodies.reduce((s, b) => s + (b.wardsCount || 0), 0);

        return {
          ...prev,
          updatedAt: now,
          vidhanSabhaData: {
            ...prev.vidhanSabhaData,
            [unitId]: {
              ...current,
              urbanBodies: nextBodies,
              nagarpalikasCount: nagarCount,
              mahanagarpalikasCount: mahaCount,
              urbanWardsCount: wardsSum,
              updatedAt: now,
            },
          },
        };
      });
    },
    []
  );

  const deleteUrbanBody = useCallback((unitId: string, bodyId: string) => {
    setStore((prev) => {
      const current = prev.vidhanSabhaData[unitId];
      if (!current) return prev;
      const now = new Date().toISOString();
      const nextBodies = current.urbanBodies.filter((b) => b.id !== bodyId);
      const nagarCount = nextBodies.filter((b) => b.type === 'Nagarpalika').length;
      const mahaCount = nextBodies.filter((b) => b.type === 'Mahanagarpalika').length;
      const wardsSum = nextBodies.reduce((s, b) => s + (b.wardsCount || 0), 0);

      return {
        ...prev,
        updatedAt: now,
        vidhanSabhaData: {
          ...prev.vidhanSabhaData,
          [unitId]: {
            ...current,
            urbanBodies: nextBodies,
            nagarpalikasCount: nagarCount,
            mahanagarpalikasCount: mahaCount,
            urbanWardsCount: wardsSum,
            updatedAt: now,
          },
        },
      };
    });
  }, []);

  const addCustomAssembly = useCallback(
    (stateId: string, lokSabhaId: string, name: string, reservedCategory?: 'SC' | 'ST') => {
      const cleanName = name.trim();
      if (!cleanName) return null;
      const id = generateId(`${lokSabhaId}__custom`);
      setStore((prev) => ({
        ...prev,
        updatedAt: new Date().toISOString(),
        customAssemblies: [
          ...prev.customAssemblies,
          { id, stateId, lokSabhaId, name: cleanName, reservedCategory },
        ],
      }));
      return id;
    },
    []
  );

  const computeLokSabhaSummary = useCallback(
    (ls: LokSabhaConstituency): AggregatedSummary => {
      const units = getLokSabhaUnits(ls);
      let talukasCount = 0;
      let zillaPanchayatSeats = 0;
      let talukaPanchayatSeats = 0;
      let totalVillagesCount = 0;
      let loggedVillagesCount = 0;
      let nagarpalikasCount = 0;
      let mahanagarpalikasCount = 0;
      let urbanWardsCount = 0;
      let configuredUnitsCount = 0;

      for (const unit of units) {
        const m = getEffectiveUnitMetrics(store.vidhanSabhaData[unit.id]);
        talukasCount += m.talukasCount;
        zillaPanchayatSeats += m.zillaPanchayatSeats;
        talukaPanchayatSeats += m.talukaPanchayatSeats;
        totalVillagesCount += m.totalVillagesCount;
        loggedVillagesCount += m.loggedVillagesCount;
        nagarpalikasCount += m.nagarpalikasCount;
        mahanagarpalikasCount += m.mahanagarpalikasCount;
        urbanWardsCount += m.urbanWardsCount;
        if (m.isConfigured) configuredUnitsCount += 1;
      }

      return {
        lokSabhaCount: 1,
        vidhanSabhaCount: ls.vidhanSabhas.length,
        talukasCount,
        zillaPanchayatSeats,
        talukaPanchayatSeats,
        totalVillagesCount,
        loggedVillagesCount,
        nagarpalikasCount,
        mahanagarpalikasCount,
        urbanWardsCount,
        configuredUnitsCount,
      };
    },
    [getLokSabhaUnits, store.vidhanSabhaData]
  );

  const computeStateSummary = useCallback(
    (state: StateOrUT): AggregatedSummary => {
      const summary: AggregatedSummary = {
        lokSabhaCount: state.lokSabhas.length,
        vidhanSabhaCount: 0,
        talukasCount: 0,
        zillaPanchayatSeats: 0,
        talukaPanchayatSeats: 0,
        totalVillagesCount: 0,
        loggedVillagesCount: 0,
        nagarpalikasCount: 0,
        mahanagarpalikasCount: 0,
        urbanWardsCount: 0,
        configuredUnitsCount: 0,
      };

      for (const ls of state.lokSabhas) {
        const s = computeLokSabhaSummary(ls);
        summary.vidhanSabhaCount += s.vidhanSabhaCount;
        summary.talukasCount += s.talukasCount;
        summary.zillaPanchayatSeats += s.zillaPanchayatSeats;
        summary.talukaPanchayatSeats += s.talukaPanchayatSeats;
        summary.totalVillagesCount += s.totalVillagesCount;
        summary.loggedVillagesCount += s.loggedVillagesCount;
        summary.nagarpalikasCount += s.nagarpalikasCount;
        summary.mahanagarpalikasCount += s.mahanagarpalikasCount;
        summary.urbanWardsCount += s.urbanWardsCount;
        summary.configuredUnitsCount += s.configuredUnitsCount;
      }

      return summary;
    },
    [computeLokSabhaSummary]
  );

  const nationalSummary = useMemo<AggregatedSummary>(() => {
    const summary: AggregatedSummary = {
      lokSabhaCount: 0,
      vidhanSabhaCount: 0,
      talukasCount: 0,
      zillaPanchayatSeats: 0,
      talukaPanchayatSeats: 0,
      totalVillagesCount: 0,
      loggedVillagesCount: 0,
      nagarpalikasCount: 0,
      mahanagarpalikasCount: 0,
      urbanWardsCount: 0,
      configuredUnitsCount: 0,
    };

    for (const st of allRegions) {
      const s = computeStateSummary(st);
      summary.lokSabhaCount += s.lokSabhaCount;
      summary.vidhanSabhaCount += s.vidhanSabhaCount;
      summary.talukasCount += s.talukasCount;
      summary.zillaPanchayatSeats += s.zillaPanchayatSeats;
      summary.talukaPanchayatSeats += s.talukaPanchayatSeats;
      summary.totalVillagesCount += s.totalVillagesCount;
      summary.loggedVillagesCount += s.loggedVillagesCount;
      summary.nagarpalikasCount += s.nagarpalikasCount;
      summary.mahanagarpalikasCount += s.mahanagarpalikasCount;
      summary.urbanWardsCount += s.urbanWardsCount;
      summary.configuredUnitsCount += s.configuredUnitsCount;
    }

    return summary;
  }, [allRegions, computeStateSummary]);

  const exportAsJSON = useCallback(() => {
    const blob = new Blob([JSON.stringify(store, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `pcampaign-backup-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
  }, [store]);

  const exportAsCSV = useCallback(
    (options?: { stateId?: string; lokSabhaId?: string; unitId?: string; onlyConfigured?: boolean }) => {
      const escapeCsv = (val: string | number | undefined) => {
        const str = String(val ?? '');
        if (/[",\n]/.test(str)) {
          return `"${str.replace(/"/g, '""')}"`;
        }
        return str;
      };

      const rows: string[] = [
        [
          'State/UT',
          'Type',
          'Lok Sabha',
          'Vidhan Sabha / Unit',
          'Talukas/Blocks',
          'Zilla Panchayat Seats',
          'Taluka Panchayat Seats',
          'Total Villages',
          'Logged Villages Count',
          'Nagarpalikas',
          'Mahanagarpalikas',
          'Total Urban Wards/Blocks',
          'Urban Bodies Detail',
          'Villages List',
          'Coordinator',
        ].join(','),
      ];

      for (const state of allRegions) {
        if (options?.stateId && state.id !== options.stateId) continue;
        for (const ls of state.lokSabhas) {
          if (options?.lokSabhaId && ls.id !== options.lokSabhaId) continue;
          const units = getLokSabhaUnits(ls);
          for (const unit of units) {
            if (options?.unitId && unit.id !== options.unitId) continue;
            const raw = store.vidhanSabhaData[unit.id];
            const m = getEffectiveUnitMetrics(raw);
            if (options?.onlyConfigured && !m.isConfigured) continue;

            const urbanDetail = (raw?.urbanBodies || [])
              .map((b) => `${b.name} (${b.type}: ${b.wardsCount} wards)`)
              .join('; ');
            const villageList = (raw?.villages || [])
              .map((v) => (v.taluka ? `${v.name} [${v.taluka}]` : v.name))
              .join('; ');

            rows.push(
              [
                escapeCsv(state.name),
                escapeCsv(state.type),
                escapeCsv(ls.name),
                escapeCsv(unit.name),
                m.talukasCount,
                m.zillaPanchayatSeats,
                m.talukaPanchayatSeats,
                m.totalVillagesCount,
                m.loggedVillagesCount,
                m.nagarpalikasCount,
                m.mahanagarpalikasCount,
                m.urbanWardsCount,
                escapeCsv(urbanDetail),
                escapeCsv(villageList),
                escapeCsv(raw?.coordinatorName || ''),
              ].join(',')
            );
          }
        }
      }

      const blob = new Blob([rows.join('\n')], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `pcampaign-data-${new Date().toISOString().slice(0, 10)}.csv`;
      link.click();
      URL.revokeObjectURL(url);
    },
    [allRegions, getLokSabhaUnits, store.vidhanSabhaData]
  );

  const importFromJSON = useCallback(
    (jsonText: string, mode: 'merge' | 'replace'): { ok: boolean; message: string } => {
      try {
        const parsed = JSON.parse(jsonText) as Partial<CampaignStorePayload>;
        if (!parsed || parsed.version !== 1 || typeof parsed.vidhanSabhaData !== 'object') {
          return { ok: false, message: 'Invalid backup file format.' };
        }
        const incomingUnits = parsed.vidhanSabhaData || {};
        const incomingCustom = Array.isArray(parsed.customAssemblies) ? parsed.customAssemblies : [];
        const now = new Date().toISOString();

        if (mode === 'replace') {
          setStore({
            version: 1,
            updatedAt: now,
            vidhanSabhaData: incomingUnits,
            customAssemblies: incomingCustom,
          });
          return {
            ok: true,
            message: `Restored ${Object.keys(incomingUnits).length} constituency records.`,
          };
        }

        setStore((prev) => {
          const mergedUnits = { ...prev.vidhanSabhaData };
          for (const [key, val] of Object.entries(incomingUnits)) {
            if (val) mergedUnits[key] = val;
          }
          const existingCustomIds = new Set(prev.customAssemblies.map((c) => c.id));
          const mergedCustom = [
            ...prev.customAssemblies,
            ...incomingCustom.filter((c) => !existingCustomIds.has(c.id)),
          ];
          return {
            version: 1,
            updatedAt: now,
            vidhanSabhaData: mergedUnits,
            customAssemblies: mergedCustom,
          };
        });

        return {
          ok: true,
          message: `Merged ${Object.keys(incomingUnits).length} constituency records.`,
        };
      } catch {
        return { ok: false, message: 'Could not read JSON file. Please verify the file.' };
      }
    },
    []
  );

  const clearAllData = useCallback(() => {
    setStore({
      version: 1,
      updatedAt: new Date().toISOString(),
      vidhanSabhaData: {},
      customAssemblies: [],
    });
  }, []);

  return {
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
  };
}
