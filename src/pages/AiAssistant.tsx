import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Copy, RotateCcw, Send, Sparkles } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { askMarketAI, getActiveGeminiKey } from '../services/geminiService';

interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  engine?: 'gemini' | 'statistical';
  fallbackReason?: string;
}

const RobotAvatar: React.FC<{ className?: string }> = ({ className = 'h-6 w-6' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.9"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <line x1="12" y1="3" x2="12" y2="6" />
    <circle cx="12" cy="2.5" r="1" fill="currentColor" stroke="none" />
    <rect x="4" y="6" width="16" height="13" rx="4.5" />
    <line x1="2" y1="11" x2="4" y2="11" />
    <line x1="20" y1="11" x2="22" y2="11" />
    <circle cx="9.2" cy="11.5" r="1.3" fill="currentColor" stroke="none" />
    <circle cx="14.8" cy="11.5" r="1.3" fill="currentColor" stroke="none" />
    <path d="M9.5 15c.7.8 1.6 1.2 2.5 1.2s1.8-.4 2.5-1.2" />
  </svg>
);

export const AiAssistant: React.FC = () => {
  const { role, language, markets, commodities, priceRecords, latestRecords } = useApp();
  const isBn = language === 'bn';

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const feedRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const smartPrompts = useMemo(() => {
    if (role === 'farmer') {
      return isBn
        ? [
            'কেমন আছো? আজকের বাজারের কী অবস্থা?',
            'আজ আলুর দাম কোন বাজারে সবচেয়ে বেশি?',
            '৫০০ কেজি পেঁয়াজ কোথায় বিক্রি করলে লাভ বেশি হবে?',
            'আজ কোন বাজারে কাঁচা মরিচের দাম বেশি?',
          ]
        : [
            'Hi! How are the wholesale markets today?',
            'Which market has the highest potato price today?',
            'Where should I sell 500 kg of onions for max profit?',
            'Any >25% price spikes I should know about?',
          ];
    }
    if (role === 'consumer') {
      return isBn
        ? [
            'কেমন আছো? আজকের বাজারের কী অবস্থা?',
            'আজকের বাজার লিস্ট অনুযায়ী কোথায় কিনলে সাশ্রয় হবে?',
            'আজ কোন বাজারে পেঁয়াজের দাম সবচেয়ে কম?',
            'আজ কোনো অস্বাভাবিক মূল্য স্পাইক আছে কি?',
          ]
        : [
            'Hi! How are retail prices looking today?',
            'Which market has the cheapest onion today?',
            'Where can I save the most on daily staples today?',
            'Which commodities have >25% price spikes?',
          ];
    }
    if (role === 'agent') {
      return isBn
        ? [
            'কেমন আছো? আজকের বাজারের কী অবস্থা?',
            'আজ কোন কোন বাজারে >২৫% স্পাইক শনাক্ত হয়েছে?',
            'সবচেয়ে বেশি পাইকারি-খুচরা ব্যবধান কোথায়?',
            'আজ আলু ও পেঁয়াজের গড় দর কত?',
          ]
        : [
            'Hi! Give me a quick market coverage summary.',
            'Which markets have >25% price spikes today?',
            'Where is the widest wholesale-to-retail gap?',
            'What are today’s average onion and potato rates?',
          ];
    }
    return isBn
      ? [
          'কেমন আছো? আজকের বাজারের কী অবস্থা?',
          'আজকের শীর্ষ >২৫% মূল্য অসঙ্গতিগুলো কী কী?',
          'কোন বাজারে পেঁয়াজের দাম সবচেয়ে কম?',
          'সবচেয়ে বেশি পাইকারি-খুচরা ব্যবধান কোথায়?',
        ]
      : [
          'Hi! How is the overall market looking today?',
          'Summarize today’s >25% price anomalies.',
          'Where is the widest wholesale-to-retail markup?',
          'Which market has the lowest onion retail price?',
        ];
  }, [role, isBn]);

  useEffect(() => {
    feedRef.current?.scrollTo({
      top: feedRef.current.scrollHeight,
      behavior: 'smooth',
    });
  }, [messages, isSending]);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 140)}px`;
  }, [input]);

  const handleSend = async (promptText?: string) => {
    const text = (promptText ?? input).trim();
    if (!text || isSending) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      sender: 'user',
      text,
    };

    const nextHistory = [...messages, userMsg].slice(-6).map((m) => ({
      sender: m.sender,
      text: m.text,
    }));

    setMessages((prev) => [...prev, userMsg]);
    if (!promptText) setInput('');
    setIsSending(true);

    try {
      const res = await askMarketAI({
        query: text,
        language,
        userRole: role,
        history: nextHistory.slice(0, -1),
        markets,
        commodities,
        priceRecords,
        latestRecords,
      });

      const botMsg: ChatMessage = {
        id: `a-${Date.now()}`,
        sender: 'assistant',
        text: res.text,
        engine: res.engine,
        fallbackReason: res.fallbackReason,
      };

      setMessages((prev) => [...prev, botMsg]);
    } catch (err) {
      console.error('AiAssistant handleSend error:', err);
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          sender: 'assistant',
          text:
            language === 'bn'
              ? 'দুঃখিত, এই মুহূর্তে উত্তর তৈরি করতে সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।'
              : 'Sorry, something went wrong while generating a response. Please try again.',
          engine: 'statistical',
          fallbackReason: 'Client Error',
        },
      ]);
    } finally {
      setIsSending(false);
    }
  };

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      void handleSend();
    }
  };

  const hasGeminiKey = Boolean(getActiveGeminiKey());

  return (
    <div className="mx-auto flex h-[calc(100vh-7.5rem)] max-w-4xl flex-col rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-[#111827]">
      {/* Top Chat Header */}
      <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5 dark:border-slate-800">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-sm">
            <RobotAvatar className="h-6 w-6" />
          </span>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                AgriPulse AI
              </h1>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-[#059669] dark:bg-emerald-950/60 dark:text-emerald-400">
                <Sparkles className="h-3 w-3" />
                {hasGeminiKey ? 'Gemini Live AI' : 'Offline Statistical Engine'}
              </span>
            </div>
            <p className="text-xs text-[#475569] dark:text-slate-400">
              {isBn
                ? `${markets.length}টি বাজার ও ${priceRecords.length}টি লাইভ রেকর্ডের সাথে সংযুক্ত`
                : `Grounded in ${markets.length} markets & ${priceRecords.length} live price records`}
            </p>
          </div>
        </div>

        {messages.length > 0 && (
          <button
            onClick={() => setMessages([])}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-[#475569] transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>{isBn ? 'নতুন চ্যাট' : 'Clear Chat'}</span>
          </button>
        )}
      </div>

      {/* Chat Feed / Welcome State */}
      <div ref={feedRef} className="flex-1 overflow-y-auto px-4 py-6 sm:px-6">
        {messages.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-[#059669] to-[#0F5C51] text-white shadow-lg">
              <RobotAvatar className="h-9 w-9" />
            </div>
            <h2 className="mt-5 text-xl font-bold text-[#0F172A] dark:text-[#F8FAFC] sm:text-2xl">
              {isBn
                ? 'আসসালামু আলাইকুম! আমি AgriPulse AI'
                : 'Hello! I’m AgriPulse AI'}
            </h2>
            <p className="mt-2 max-w-md text-xs leading-relaxed text-[#475569] dark:text-slate-400 sm:text-sm">
              {isBn
                ? 'বাংলা, ইংরেজি বা বাংলিশে যেকোনো প্রশ্ন করুন—আজকের বাজার দর, লাভজনক বাজার, বা সাশ্রয়ী কেনাকাটার পরামর্শ দিতে আমি প্রস্তুত।'
                : 'Ask me anything in English, বাংলা, or Banglish—from casual market check-ins to live crop prices, profit routing, and spike alerts.'}
            </p>

            <div className="mt-7 grid w-full max-w-2xl grid-cols-1 gap-2.5 sm:grid-cols-2">
              {smartPrompts.map((prompt) => (
                <button
                  key={prompt}
                  onClick={() => void handleSend(prompt)}
                  className="rounded-xl border border-slate-200 bg-[#F8FAFC] px-4 py-3 text-left text-xs font-medium text-[#0F172A] transition hover:border-[#059669] hover:bg-emerald-50/50 dark:border-slate-800 dark:bg-slate-900 dark:text-[#F8FAFC] dark:hover:border-emerald-500"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex items-start gap-3 ${
                  msg.sender === 'user' ? 'justify-end' : 'justify-start'
                }`}
              >
                {msg.sender === 'assistant' && (
                  <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-600 text-white">
                    <RobotAvatar className="h-5 w-5" />
                  </span>
                )}

                <div
                  className={`group relative max-w-[82%] whitespace-pre-line rounded-2xl px-4 py-3 text-xs leading-relaxed sm:text-sm ${
                    msg.sender === 'user'
                      ? 'bg-[#059669] text-white'
                      : 'border border-slate-200 bg-[#F8FAFC] text-[#0F172A] dark:border-slate-800 dark:bg-slate-900 dark:text-[#F8FAFC]'
                  }`}
                >
                  <div>{msg.text}</div>

                  {msg.sender === 'assistant' && (
                    <div className="mt-2 flex items-center justify-between gap-4 border-t border-slate-200/70 pt-1.5 text-[10px] text-[#475569] dark:border-slate-800 dark:text-slate-400">
                      <span>
                        {msg.engine === 'gemini'
                          ? 'Gemini Live AI'
                          : msg.fallbackReason
                            ? `Offline Statistical Engine (${msg.fallbackReason})`
                            : 'Offline Statistical Engine'}
                      </span>
                      <button
                        onClick={() => handleCopy(msg.id, msg.text)}
                        className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 hover:bg-slate-200/70 dark:hover:bg-slate-800"
                        title="Copy message"
                      >
                        {copiedId === msg.id ? (
                          <>
                            <Check className="h-3 w-3 text-[#059669]" />
                            <span>{isBn ? 'কপি হয়েছে' : 'Copied'}</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3 w-3" />
                            <span>{isBn ? 'কপি' : 'Copy'}</span>
                          </>
                        )}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}

            {isSending && (
              <div className="flex items-start gap-3">
                <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-600 text-white">
                  <RobotAvatar className="h-5 w-5" />
                </span>
                <div className="inline-flex items-center gap-1.5 rounded-2xl border border-slate-200 bg-[#F8FAFC] px-4 py-3 dark:border-slate-800 dark:bg-slate-900">
                  <span className="h-2 w-2 animate-bounce rounded-full bg-[#059669] [animation-delay:-0.3s]" />
                  <span className="h-2 w-2 animate-bounce rounded-full bg-[#059669] [animation-delay:-0.15s]" />
                  <span className="h-2 w-2 animate-bounce rounded-full bg-[#059669]" />
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Bottom Floating-Style Pill Input Bar */}
      <div className="border-t border-slate-200 p-3.5 dark:border-slate-800 sm:p-4">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void handleSend();
          }}
          className="flex items-end gap-2 rounded-2xl border border-slate-200 bg-[#F8FAFC] px-3.5 py-2 shadow-sm focus-within:border-[#059669] dark:border-slate-700 dark:bg-slate-900"
        >
          <textarea
            ref={textareaRef}
            rows={1}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={
              isBn
                ? 'বাংলা, ইংরেজি বা বাংলিশে লিখুন... (Enter পাঠাতে, Shift+Enter নতুন লাইন)'
                : 'Message AgriPulse AI... (Enter to send, Shift+Enter for new line)'
            }
            className="max-h-36 flex-1 resize-none bg-transparent py-1.5 text-sm text-[#0F172A] placeholder:text-slate-400 focus:outline-none dark:text-[#F8FAFC]"
          />
          <button
            type="submit"
            disabled={isSending || !input.trim()}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#059669] text-white transition hover:bg-[#047857] disabled:opacity-40"
            aria-label="Send message"
          >
            <Send className="h-4 w-4" />
          </button>
        </form>
      </div>
    </div>
  );
};
