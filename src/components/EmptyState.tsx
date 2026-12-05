import React from 'react';
import { Database } from 'lucide-react';
import { useApp } from '../context/AppContext';

interface EmptyStateProps {
  actionLabelEn?: string;
  actionLabelBn?: string;
  onAction?: () => void;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  actionLabelEn,
  actionLabelBn,
  onAction,
}) => {
  const { language } = useApp();
  const isBn = language === 'bn';

  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-[#111827]">
      <span className="flex h-11 w-11 items-center justify-center rounded-full bg-slate-100 text-[#475569] dark:bg-slate-800 dark:text-slate-400">
        <Database className="h-5 w-5" />
      </span>
      <p className="mt-3 text-sm font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
        {isBn
          ? 'এই নির্বাচনের জন্য এখনো কোনো লাইভ তথ্য পাওয়া যায়নি'
          : 'No live records available for this selection yet'}
      </p>
      {onAction && actionLabelEn && (
        <button
          onClick={onAction}
          className="mt-4 rounded-lg bg-[#059669] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#047857]"
        >
          {isBn ? (actionLabelBn ?? actionLabelEn) : actionLabelEn}
        </button>
      )}
    </div>
  );
};
