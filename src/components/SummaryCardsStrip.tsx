import React from 'react';

export interface SummaryStatItem {
  label: string;
  value: number;
  detail?: string;
}

interface SummaryCardsStripProps {
  items: SummaryStatItem[];
}

export const SummaryCardsStrip: React.FC<SummaryCardsStripProps> = ({ items }) => {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
      {items.map((item) => (
        <div
          key={item.label}
          className="rounded-xl border border-slate-200 bg-white px-4 py-3.5"
        >
          <p className="text-xs font-medium text-slate-600 leading-snug">
            {item.label}
          </p>
          <p className="mt-1.5 font-mono-num text-2xl font-bold text-slate-900 tracking-tight">
            {item.value.toLocaleString('en-IN')}
          </p>
          {item.detail && (
            <p className="mt-0.5 text-xs text-slate-500 truncate">
              {item.detail}
            </p>
          )}
        </div>
      ))}
    </div>
  );
};
