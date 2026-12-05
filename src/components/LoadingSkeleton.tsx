import React from 'react';

export const DashboardSkeleton: React.FC = () => (
  <div className="mx-auto max-w-7xl space-y-6 animate-pulse">
    <div className="space-y-2">
      <div className="h-7 w-56 rounded-lg bg-slate-200 dark:bg-slate-800" />
      <div className="h-4 w-96 max-w-full rounded-lg bg-slate-200 dark:bg-slate-800" />
    </div>
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {[0, 1, 2, 3].map((i) => (
        <div
          key={i}
          className="h-36 rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#111827]"
        >
          <div className="h-3 w-28 rounded bg-slate-200 dark:bg-slate-800" />
          <div className="mt-4 h-8 w-20 rounded bg-slate-200 dark:bg-slate-800" />
          <div className="mt-4 h-5 w-24 rounded-full bg-slate-200 dark:bg-slate-800" />
        </div>
      ))}
    </div>
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
      <div className="h-72 rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#111827] lg:col-span-6" />
      <div className="h-72 rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#111827] lg:col-span-6" />
    </div>
  </div>
);
