import React, { useEffect } from 'react';
import { ArrowRight } from 'lucide-react';

interface SplashScreenProps {
  onDismiss: () => void;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({ onDismiss }) => {
  useEffect(() => {
    const timer = window.setTimeout(() => {
      onDismiss();
    }, 1800);
    return () => window.clearTimeout(timer);
  }, [onDismiss]);

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col items-center justify-between bg-[#0F2744] px-6 py-12 text-white"
      role="dialog"
      aria-label="PCampaign Splash Screen"
    >
      <div className="w-full max-w-md flex justify-end">
        <button
          type="button"
          onClick={onDismiss}
          className="min-h-[44px] px-4 py-2 text-sm font-medium text-slate-300 hover:text-white transition-colors whitespace-nowrap"
        >
          Skip
        </button>
      </div>

      <div className="flex flex-col items-center text-center max-w-md">
        <div className="mb-8 flex h-20 w-20 items-center justify-center rounded-2xl bg-[#16365D] border border-white/15 shadow-lg">
          <svg
            viewBox="0 0 64 64"
            className="h-12 w-12"
            aria-hidden="true"
          >
            <path d="M12 50h40" stroke="#D95F18" strokeWidth="4" strokeLinecap="round" />
            <path
              d="M18 18v24M18 18h10c6 0 10 3.5 10 8.5S34 35 28 35H18"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="4.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M46 23c-2.5-3-6-4.5-10-4.5-6.5 0-11.5 5-11.5 11.5S29.5 41.5 36 41.5c4 0 7.5-1.5 10-4.5"
              fill="none"
              stroke="#F4A261"
              strokeWidth="4"
              strokeLinecap="round"
            />
          </svg>
        </div>

        <h1 className="font-display text-4xl sm:text-5xl font-extrabold tracking-tight text-white">
          PCampaign
        </h1>

        <p className="mt-3 text-xl sm:text-2xl font-semibold tracking-tight text-[#F4A261]">
          Political Campaign
        </p>

        <p className="mt-4 text-sm text-slate-300">
          28 States · 8 Union Territories · 543 Lok Sabha · 4,123 Vidhan Sabha
        </p>

        <button
          type="button"
          onClick={onDismiss}
          className="mt-10 inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-[#D95F18] px-7 py-3 text-base font-semibold text-white hover:bg-[#c25313] active:scale-[0.98] transition-all whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          <span>Open Campaign Workspace</span>
          <ArrowRight className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      <div className="text-center">
        <p className="text-sm font-medium text-slate-300 tracking-wide">
          directed by HM
        </p>
      </div>
    </div>
  );
};
