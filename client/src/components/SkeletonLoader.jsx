import React from 'react';

export const CardSkeleton = () => (
  <div className="p-6 bg-white dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-800 animate-pulse">
    <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-1/3 mb-4"></div>
    <div className="h-8 bg-slate-200 dark:bg-slate-700 rounded w-1/2 mb-2"></div>
    <div className="h-3 bg-slate-200 dark:bg-slate-700 rounded w-2/3"></div>
  </div>
);

export const TableSkeleton = () => (
  <div className="w-full space-y-3 animate-pulse p-4">
    <div className="h-10 bg-slate-200 dark:bg-slate-800 rounded-xl w-full"></div>
    <div className="h-14 bg-slate-200 dark:bg-slate-800 rounded-xl w-full"></div>
    <div className="h-14 bg-slate-200 dark:bg-slate-800 rounded-xl w-full"></div>
    <div className="h-14 bg-slate-200 dark:bg-slate-800 rounded-xl w-full"></div>
  </div>
);
