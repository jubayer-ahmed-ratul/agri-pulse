import React, { useState } from 'react';
import { Check, Copy, X } from 'lucide-react';
import { DEMO_CREDENTIALS, MVP_SCOPE_COMPARISON, UserRole } from '../data/marketData';
import { useApp } from '../context/AppContext';

interface DemoScopeModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const DemoScopeModal: React.FC<DemoScopeModalProps> = ({ isOpen, onClose }) => {
  const { language, setRole, resetDemoData } = useApp();
  const [copiedEmail, setCopiedEmail] = useState<string | null>(null);
  const isBn = language === 'bn';

  if (!isOpen) return null;

  const handleCopy = (email: string) => {
    navigator.clipboard.writeText(email);
    setCopiedEmail(email);
    setTimeout(() => setCopiedEmail(null), 1500);
  };

  const handleQuickSwitch = (role: UserRole) => {
    setRole(role);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
    >
      <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-[#111827]">
        <div className="flex items-start justify-between border-b border-slate-200 pb-4 dark:border-slate-800">
          <div>
            <h2 className="text-xl font-bold text-[#0F172A] dark:text-[#F8FAFC]">
              {isBn ? 'ডেমো অ্যাকাউন্ট ও প্রজেক্ট স্কোপ' : 'Demo Credentials & Project Scope'}
            </h2>
            <p className="mt-1 text-sm text-[#475569] dark:text-slate-400">
              {isBn
                ? 'বিচারকদের দ্রুত পরীক্ষার জন্য এক-ক্লিক রোল সুইচ এবং এমভিপি বনাম ভবিষ্যৎ পরিকল্পনা।'
                : 'Pre-filled judge credentials with one-click role switching and MVP vs. Planned scope.'}
            </p>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-5">
          <h3 className="text-sm font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
            {isBn ? 'প্রি-ফিল্ড ডেমো লগইন (এক-ক্লিক সুইচ)' : 'Pre-filled Demo Logins (One-Click Switch)'}
          </h3>
          <div className="mt-3 grid gap-3 sm:grid-cols-3">
            {DEMO_CREDENTIALS.map((cred) => (
              <div
                key={cred.role}
                className="rounded-lg border border-slate-200 bg-[#F8FAFC] p-3.5 dark:border-slate-800 dark:bg-slate-900/60"
              >
                <div className="text-sm font-semibold text-[#059669] dark:text-emerald-400">
                  {isBn ? cred.labelBn : cred.labelEn}
                </div>
                <div className="mt-0.5 text-xs text-[#475569] dark:text-slate-400">
                  {isBn ? cred.nameBn : cred.nameEn}
                </div>
                <div className="mt-2.5 space-y-1 text-xs">
                  <div className="flex items-center justify-between gap-1 font-mono text-slate-700 dark:text-slate-300">
                    <span className="truncate">{cred.email}</span>
                    <button
                      onClick={() => handleCopy(cred.email)}
                      className="shrink-0 rounded p-1 hover:bg-slate-200 dark:hover:bg-slate-800"
                      title="Copy email"
                    >
                      {copiedEmail === cred.email ? (
                        <Check className="h-3.5 w-3.5 text-[#059669]" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                    </button>
                  </div>
                  <div className="font-mono text-slate-500 dark:text-slate-400">
                    Pass: {cred.password}
                  </div>
                </div>
                <button
                  onClick={() => handleQuickSwitch(cred.role)}
                  className="mt-3 w-full rounded-lg bg-[#059669] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[#047857]"
                >
                  {isBn ? 'এই রোলে প্রবেশ করুন' : `Switch to ${cred.role}`}
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-6">
          <h3 className="text-sm font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
            {isBn ? 'কার্যকর এমভিপি বনাম পরিকল্পিত ফিচার' : 'Functional MVP vs. Planned Future Features'}
          </h3>
          <div className="mt-3 overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-800">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-[#475569] dark:bg-slate-900 dark:text-slate-400">
                <tr>
                  <th className="px-3 py-2.5 font-semibold">{isBn ? 'ক্ষেত্র' : 'Area'}</th>
                  <th className="px-3 py-2.5 font-semibold text-[#059669] dark:text-emerald-400">
                    {isBn ? 'কার্যকর এমভিপি' : 'Functional MVP (Live)'}
                  </th>
                  <th className="px-3 py-2.5 font-semibold text-[#D97706] dark:text-amber-400">
                    {isBn ? 'পরিকল্পিত ভবিষ্যৎ' : 'Planned Future'}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {MVP_SCOPE_COMPARISON.map((row) => (
                  <tr key={row.areaEn} className="bg-white dark:bg-[#111827]">
                    <td className="px-3 py-2.5 font-medium text-[#0F172A] dark:text-[#F8FAFC]">
                      {isBn ? row.areaBn : row.areaEn}
                    </td>
                    <td className="px-3 py-2.5 text-[#475569] dark:text-slate-300">
                      {isBn ? row.mvpBn : row.mvpEn}
                    </td>
                    <td className="px-3 py-2.5 text-[#475569] dark:text-slate-400">
                      {isBn ? row.futureBn : row.futureEn}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4 dark:border-slate-800">
          <button
            onClick={() => {
              resetDemoData();
              onClose();
            }}
            className="rounded-lg border border-slate-300 px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            {isBn ? 'ডেমো ডেটা রিসেট করুন' : 'Reset Demo Data'}
          </button>
          <button
            onClick={onClose}
            className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 dark:bg-slate-700 dark:hover:bg-slate-600"
          >
            {isBn ? 'বন্ধ করুন' : 'Close'}
          </button>
        </div>
      </div>
    </div>
  );
};
