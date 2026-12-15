import React, { useMemo, useState } from 'react';
import { ChevronRight, Search } from 'lucide-react';
import type { StateOrUT, VidhanSabhaData } from '../types/campaign';

interface SearchResultItem {
  key: string;
  kind: 'State / UT' | 'Lok Sabha' | 'Vidhan Sabha' | 'Village' | 'Urban Body';
  title: string;
  subtitle: string;
  stateId: string;
  lokSabhaId?: string;
  unitId?: string;
}

interface GlobalSearchViewProps {
  regions: StateOrUT[];
  vidhanSabhaData: Record<string, VidhanSabhaData>;
  onSelectLocation: (stateId: string, lokSabhaId?: string, unitId?: string) => void;
}

type SearchFilter = 'all' | 'state' | 'ls' | 'vs' | 'village';

export const GlobalSearchView: React.FC<GlobalSearchViewProps> = ({
  regions,
  vidhanSabhaData,
  onSelectLocation,
}) => {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<SearchFilter>('all');

  const results = useMemo<SearchResultItem[]>(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];

    const matches: SearchResultItem[] = [];
    const LIMIT = 60;

    for (const state of regions) {
      if (
        (filter === 'all' || filter === 'state') &&
        state.name.toLowerCase().includes(q)
      ) {
        matches.push({
          key: `st:${state.id}`,
          kind: 'State / UT',
          title: state.name,
          subtitle: `${state.type} · ${state.lokSabhas.length} Lok Sabha`,
          stateId: state.id,
        });
        if (matches.length >= LIMIT) break;
      }

      for (const ls of state.lokSabhas) {
        if (
          (filter === 'all' || filter === 'ls') &&
          ls.name.toLowerCase().includes(q)
        ) {
          matches.push({
            key: `ls:${ls.id}`,
            kind: 'Lok Sabha',
            title: ls.name,
            subtitle: `${state.name} · ${ls.vidhanSabhas.length} Vidhan Sabha`,
            stateId: state.id,
            lokSabhaId: ls.id,
          });
          if (matches.length >= LIMIT) break;
        }

        const units =
          ls.vidhanSabhas.length > 0
            ? ls.vidhanSabhas
            : [{ id: `${ls.id}__ut-unit`, name: `${ls.name} (UT Administrative Unit)` }];

        for (const vs of units) {
          if (
            (filter === 'all' || filter === 'vs') &&
            vs.name.toLowerCase().includes(q)
          ) {
            matches.push({
              key: `vs:${vs.id}`,
              kind: 'Vidhan Sabha',
              title: vs.name,
              subtitle: `${state.name} · ${ls.name} LS`,
              stateId: state.id,
              lokSabhaId: ls.id,
              unitId: vs.id,
            });
            if (matches.length >= LIMIT) break;
          }

          if (filter === 'all' || filter === 'village') {
            const unitData = vidhanSabhaData[vs.id];
            if (unitData) {
              for (const vil of unitData.villages) {
                if (
                  vil.name.toLowerCase().includes(q) ||
                  (vil.taluka && vil.taluka.toLowerCase().includes(q))
                ) {
                  matches.push({
                    key: `vil:${vil.id}`,
                    kind: 'Village',
                    title: vil.name,
                    subtitle: `${vs.name} · ${ls.name} · ${state.name}`,
                    stateId: state.id,
                    lokSabhaId: ls.id,
                    unitId: vs.id,
                  });
                  if (matches.length >= LIMIT) break;
                }
              }
            }
          }
        }
        if (matches.length >= LIMIT) break;
      }
      if (matches.length >= LIMIT) break;
    }

    return matches;
  }, [regions, vidhanSabhaData, query, filter]);

  const tabs: Array<{ id: SearchFilter; label: string }> = [
    { id: 'all', label: 'All' },
    { id: 'state', label: 'States & UTs' },
    { id: 'ls', label: 'Lok Sabha' },
    { id: 'vs', label: 'Vidhan Sabha' },
    { id: 'village', label: 'Villages' },
  ];

  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-display text-2xl font-bold text-slate-900">
          Search Electoral Directory
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Find any State, Union Territory, Lok Sabha, Vidhan Sabha, or saved Village offline.
        </p>
      </div>

      <div className="relative">
        <Search
          className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400"
          aria-hidden="true"
        />
        <input
          type="search"
          autoFocus
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Type state, Lok Sabha, Vidhan Sabha, or village name..."
          className="w-full min-h-[50px] rounded-2xl border border-slate-300 bg-white pl-12 pr-4 py-3 text-base text-slate-900 placeholder:text-slate-500 focus:border-[#0F2744] focus:outline-none focus:ring-2 focus:ring-[#0F2744]/20"
        />
      </div>

      <div className="flex items-center gap-1.5 rounded-xl bg-slate-100 p-1 overflow-x-auto">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFilter(tab.id)}
            className={`min-h-[40px] px-3.5 py-1.5 text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
              filter === tab.id
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {!query.trim() ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center">
          <p className="font-display text-base font-semibold text-slate-900">
            Start typing to search across India
          </p>
          <p className="mt-1 text-sm text-slate-600">
            Examples: &ldquo;Varanasi&rdquo;, &ldquo;Surat&rdquo;, &ldquo;Patna&rdquo;, &ldquo;Ladakh&rdquo;, or any village name you added.
          </p>
        </div>
      ) : results.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center">
          <p className="font-display text-base font-semibold text-slate-900">
            No results found for &ldquo;{query.trim()}&rdquo;
          </p>
          <p className="mt-1 text-sm text-slate-600">
            Check spelling or switch the filter tab to &ldquo;All&rdquo;.
          </p>
        </div>
      ) : (
        <div className="rounded-2xl border border-slate-200 bg-white divide-y divide-slate-100">
          {results.map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => onSelectLocation(item.stateId, item.lokSabhaId, item.unitId)}
              className="w-full min-h-[60px] flex items-center justify-between gap-4 px-4 sm:px-5 py-3.5 text-left hover:bg-slate-50 transition-colors"
            >
              <div className="min-w-0">
                <p className="text-xs font-medium text-[#D95F18]">
                  {item.kind}
                </p>
                <p className="font-semibold text-base text-slate-900 truncate">
                  {item.title}
                </p>
                <p className="text-xs text-slate-600 truncate">
                  {item.subtitle}
                </p>
              </div>
              <ChevronRight className="h-5 w-5 text-slate-400 shrink-0" aria-hidden="true" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
