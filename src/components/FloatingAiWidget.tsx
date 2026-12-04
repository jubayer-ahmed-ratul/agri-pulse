import React, { useMemo, useRef, useState } from 'react';
import { Bot, Maximize2, Send, Sparkles, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { askMarketAssistant, getActiveGeminiKey } from '../services/aiService';

interface WidgetMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  engine?: 'gemini' | 'statistical';
}

export const FloatingAiWidget: React.FC = () => {
  const {
    currentPath,
    navigate,
    isAuthenticated,
    role,
    language,
    markets,
    commodities,
    priceRecords,
    latestRecords,
  } = useApp();

  const isBn = language === 'bn';
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [messages, setMessages] = useState<WidgetMessage[]>([
    {
      id: 'init',
      sender: 'assistant',
      text: isBn
        ? 'হ্যালো! আজকের বাজার দর, সাশ্রয়ী বাজার বা নিট লাভ সম্পর্কে জিজ্ঞাসা করুন।'
        : 'Hi! Ask me about today’s lowest market prices, farmer profit, or >25% price spikes.',
      engine: getActiveGeminiKey() ? 'gemini' : 'statistical',
    },
  ]);

  const scrollRef = useRef<HTMLDivElement | null>(null);

  const quickChips = useMemo(() => {
    if (isAuthenticated && role === 'farmer') {
      return isBn
        ? [
            'বগুড়ার কৃষকের জন্য আলু বিক্রির সেরা বাজার কোনটি?',
            'পেঁয়াজ বিক্রিতে আজ সর্বোচ্চ লাভ কোথায়?',
            'আজ কোনো মূল্য অসঙ্গতি আছে কি?',
          ]
        : [
            'Where is potato profit highest today?',
            'Best market to sell onions for max profit?',
            'Any >25% price spikes today?',
          ];
    }
    if (isAuthenticated && role === 'admin') {
      return isBn
        ? [
            'আজকের শীর্ষ মূল্য অসঙ্গতি ও স্পাইক কী কী?',
            'সবচেয়ে বেশি পাইকারি-খুচরা ব্যবধান কোথায়?',
            'আজ কোন বাজারে পেঁয়াজের দাম সবচেয়ে কম?',
          ]
        : [
            'Any >25% price spikes today?',
            'Where is the biggest wholesale-retail gap?',
            'Which market has the cheapest onion today?',
          ];
    }
    return isBn
      ? [
          'আজ সবচেয়ে সস্তা বাজার কোনটি?',
          'আজ কোন বাজারে পেঁয়াজের দাম সবচেয়ে কম?',
          'কোন বাজারে মূল্য অসঙ্গতি বেশি?',
        ]
      : [
          'Which market has the cheapest onion today?',
          'Where is potato profit highest today?',
          'Any >25% price spikes?',
        ];
  }, [isAuthenticated, role, isBn]);

  // Hide automatically when already on the full AI Assistant page
  if (currentPath === '/dashboard/ai') {
    return null;
  }

  const handleSend = async (promptText?: string) => {
    const text = (promptText ?? input).trim();
    if (!text || isSending) return;

    const userMsg: WidgetMessage = { id: `u-${Date.now()}`, sender: 'user', text };
    setMessages((prev) => [...prev, userMsg]);
    if (!promptText) setInput('');
    setIsSending(true);

    setTimeout(() => {
      scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
    }, 50);

    const res = await askMarketAssistant({
      query: text,
      language,
      markets,
      commodities,
      priceRecords,
      latestRecords,
    });

    const botMsg: WidgetMessage = {
      id: `a-${Date.now()}`,
      sender: 'assistant',
      text: res.text,
      engine: res.engine,
    };

    setMessages((prev) => [...prev, botMsg]);
    setIsSending(false);

    setTimeout(() => {
      scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
    }, 50);
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end">
      {/* Expandable Quick-Chat Popover Card */}
      <div
        className={`mb-3 flex max-h-[520px] w-[360px] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl transition-all duration-200 dark:border-slate-800 dark:bg-[#111827] sm:w-[400px] ${
          isOpen
            ? 'pointer-events-auto scale-100 opacity-100'
            : 'pointer-events-none h-0 scale-95 opacity-0'
        }`}
        aria-hidden={!isOpen}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 bg-gradient-to-r from-[#071617] to-[#0F5C51] px-4 py-3 text-white dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/15 text-emerald-200">
              <Bot className="h-4 w-4" />
            </span>
            <div>
              <div className="text-sm font-bold leading-tight">AgriPulse AI</div>
              <div className="flex items-center gap-1.5 text-[10px] text-emerald-200">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                <span>{getActiveGeminiKey() ? 'Gemini 2.5 Flash' : 'Statistical Engine'}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1">
            {isAuthenticated && (
              <button
                onClick={() => {
                  setIsOpen(false);
                  navigate('/dashboard/ai');
                }}
                className="inline-flex items-center gap-1 rounded-lg bg-white/10 px-2 py-1 text-[11px] font-semibold text-white transition hover:bg-white/20"
                title={isBn ? 'পূর্ণ স্ক্রিনে দেখুন' : 'Full View'}
              >
                <Maximize2 className="h-3 w-3" />
                <span>{isBn ? 'পূর্ণ ভিউ' : 'Full View'}</span>
              </button>
            )}
            <button
              onClick={() => setIsOpen(false)}
              className="rounded-lg p-1 text-white/80 transition hover:bg-white/15 hover:text-white"
              aria-label="Close AI chat"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Context-Aware Quick Chips */}
        <div className="flex flex-wrap gap-1.5 border-b border-slate-100 bg-[#F8FAFC] px-3.5 py-2.5 dark:border-slate-800 dark:bg-slate-900/60">
          {quickChips.map((chip) => (
            <button
              key={chip}
              onClick={() => handleSend(chip)}
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-left text-[11px] font-medium text-[#475569] transition hover:border-[#059669] hover:text-[#059669] dark:border-slate-700 dark:bg-[#111827] dark:text-slate-300"
            >
              {chip}
            </button>
          ))}
        </div>

        {/* Live Chat Feed */}
        <div ref={scrollRef} className="flex-1 space-y-2.5 overflow-y-auto p-3.5">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[85%] whitespace-pre-line rounded-xl px-3 py-2 text-xs leading-relaxed ${
                  msg.sender === 'user'
                    ? 'bg-[#059669] text-white'
                    : 'border border-slate-200 bg-[#F8FAFC] text-[#0F172A] dark:border-slate-800 dark:bg-slate-900 dark:text-[#F8FAFC]'
                }`}
              >
                {msg.text}
              </div>
            </div>
          ))}
          {isSending && (
            <div className="text-[11px] text-[#475569] dark:text-slate-400">
              {isBn ? 'উত্তর তৈরি হচ্ছে...' : 'Thinking...'}
            </div>
          )}
        </div>

        {/* Input */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="flex items-center gap-2 border-t border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-[#111827]"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={isBn ? 'বাজার সম্পর্কে লিখুন...' : 'Ask about prices, profit, spikes...'}
            className="flex-1 rounded-xl border border-slate-200 bg-[#F8FAFC] px-3 py-2 text-xs text-[#0F172A] focus:border-[#059669] focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-[#F8FAFC]"
          />
          <button
            type="submit"
            disabled={isSending || !input.trim()}
            className="rounded-xl bg-[#059669] p-2 text-white transition hover:bg-[#047857] disabled:opacity-50"
            aria-label="Send message"
          >
            <Send className="h-4 w-4" />
          </button>
        </form>
      </div>

      {/* Floating Action Button */}
      <button
        onClick={() => setIsOpen((prev) => !prev)}
        className="inline-flex items-center gap-2 rounded-full bg-emerald-600 px-4 py-3 text-sm font-semibold text-white shadow-xl transition hover:scale-105 hover:bg-emerald-700"
        aria-label="Toggle AI Assistant"
      >
        {isOpen ? <X className="h-5 w-5" /> : <Sparkles className="h-5 w-5" />}
        <span className="hidden sm:inline">{isBn ? 'AI সহায়তা' : 'Ask AI'}</span>
      </button>
    </div>
  );
};
