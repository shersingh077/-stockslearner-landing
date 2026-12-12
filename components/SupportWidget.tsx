"use client";

import { MessageCircle, Send, X } from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import Link from "next/link";
import { SITE_CONFIG } from "@/lib/siteConfig";
import { trackEvent } from "@/lib/analytics";

const WHATSAPP_URL = "https://wa.me/917232022212";
const TELEGRAM_URL = SITE_CONFIG.telegram.personalUrl;
const CHANNEL_URL = SITE_CONFIG.telegram.communityUrl;

export default function SupportWidget() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [language, setLanguage] = useState<"hi" | "en">("en");
  const [botAnswer, setBotAnswer] = useState(
    "Namaste! I can help with StocksLearner, learning basics, indices, IPOs and membership.",
  );

  async function askBot(question: string) {
    setBotAnswer(language === "hi" ? "Question समझ रहा हूँ…" : "Checking…");
    try {
      const response = await fetch("/api/bot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: question }),
      });
      const data = await response.json();
      setBotAnswer(data.answer || "Please contact the team.");
    } catch {
      setBotAnswer("Could not reach the help assistant. Please use website chat.");
    }
  }

  useEffect(() => {
    if (pathname.startsWith("/admin")) return;

    let active = true;
    const checkUnread = async () => {
      try {
        const response = await fetch("/api/support?mode=unread", {
          cache: "no-store",
        });
        if (!active || response.status === 401) return;
        if (!response.ok) {
          console.error("Unable to update support unread badge.");
          return;
        }
        const data = await response.json();
        setUnreadCount(Number(data.unreadCount) || 0);
      } catch {
        console.error("Unable to connect to support unread status.");
      }
    };

    void checkUnread();
    const interval = window.setInterval(() => void checkUnread(), 15_000);
    return () => {
      active = false;
      window.clearInterval(interval);
    };
  }, [pathname]);

  if (pathname.startsWith("/admin")) return null;

  return (
    <div className="fixed bottom-4 right-4 z-[70] sm:bottom-6 sm:right-6">
      {open ? (
        <section
          role="dialog"
          aria-label="StockLearners support options"
          className="mb-3 w-[min(22rem,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
        >
          <div className="flex items-start justify-between gap-3 bg-slate-950 p-5 text-white">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-sky-300">
                StockLearners support
              </p>
              <h2 className="mt-1 text-lg font-bold">How can we help?</h2>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-300 hover:bg-white/10 hover:text-white"
              aria-label="Close support options"
            >
              <X size={19} aria-hidden="true" />
            </button>
          </div>

          <div className="space-y-2 p-3">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
              <div className="mb-2 flex items-center justify-between gap-3">
                <p className="text-xs font-bold text-slate-700">
                  {language === "hi" ? "स्वचालित सहायक" : "Help assistant"}
                </p>
                <button
                  type="button"
                  onClick={() => setLanguage((value) => (value === "hi" ? "en" : "hi"))}
                  className="rounded-full border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700"
                >
                  {language === "hi" ? "English" : "हिंदी"}
                </button>
              </div>
              <p className="text-sm leading-6 text-slate-700" role="status">
                {botAnswer}
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {[
                  language === "hi" ? "StocksLearner क्या है?" : "What is StocksLearner?",
                  language === "hi" ? "सीखना कैसे शुरू करें?" : "How do I start learning?",
                  language === "hi" ? "VIP membership" : "VIP membership details",
                  language === "hi" ? "Team से बात" : "Talk to the team",
                ].map((question) => (
                  <button
                    key={question}
                    type="button"
                    onClick={() => void askBot(question)}
                    className="rounded-full border border-blue-200 bg-white px-3 py-1.5 text-xs font-semibold text-blue-800 hover:bg-blue-50"
                  >
                    {question}
                  </button>
                ))}
              </div>
              <p className="mt-3 text-[11px] leading-5 text-slate-500">
                Privacy: chats are not stored by this assistant. Do not share passwords, OTPs, card or bank details.
              </p>
              <p className="mt-2 text-[11px] leading-5 text-amber-700">
                Educational information only. Not investment advice. Markets involve risk.
              </p>
            </div>
            <a
              href="/chat"
              onClick={() => { setOpen(false); trackEvent("chat_open", { placement: "support-widget", page: pathname }); }}
              className="flex min-h-14 items-center gap-3 rounded-xl bg-blue-50 px-4 py-3 text-slate-900 transition-colors hover:bg-blue-100"
            >
              <span className="relative inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-700 text-white">
                <MessageCircle size={19} aria-hidden="true" />
                {unreadCount > 0 ? (
                  <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-bold text-white">
                    {unreadCount > 99 ? "99+" : unreadCount}
                  </span>
                ) : null}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-bold">Website live chat</span>
                <span className="mt-0.5 block text-xs text-slate-600">
                  Chat securely with our support team
                </span>
              </span>
            </a>

            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-14 items-center gap-3 rounded-xl px-4 py-3 text-slate-900 transition-colors hover:bg-slate-50"
            >
              <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-white">
                <MessageCircle size={19} aria-hidden="true" />
              </span>
              <span>
                <span className="block text-sm font-bold">WhatsApp support</span>
                <span className="mt-0.5 block text-xs text-slate-600">
                  +91 72320 22212
                </span>
              </span>
            </a>

            <a
              href={TELEGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-14 items-center gap-3 rounded-xl px-4 py-3 text-slate-900 transition-colors hover:bg-slate-50"
            >
              <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-sky-600 text-white">
                <Send size={18} aria-hidden="true" />
              </span>
              <span>
                <span className="block text-sm font-bold">Telegram support</span>
                <span className="mt-0.5 block text-xs text-slate-600">
                  @prime_stocks
                </span>
              </span>
            </a>

            <a
              href={CHANNEL_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-14 items-center gap-3 rounded-xl px-4 py-3 text-slate-900 transition-colors hover:bg-slate-50"
            >
              <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-white">
                <Send size={18} aria-hidden="true" />
              </span>
              <span>
                <span className="block text-sm font-bold">StocksLearner channel</span>
                <span className="mt-0.5 block text-xs text-slate-600">
                  {SITE_CONFIG.telegram.communityHandle}
                </span>
              </span>
            </a>
          </div>
        </section>
      ) : null}

      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-haspopup="dialog"
        className="ml-auto flex min-h-14 items-center gap-2 rounded-full bg-blue-700 px-5 font-bold text-white shadow-lg transition-colors hover:bg-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
      >
        {open ? <X size={20} aria-hidden="true" /> : <MessageCircle size={20} aria-hidden="true" />}
        <span>{open ? "Close support" : "Support"}</span>
        {!open && unreadCount > 0 ? (
          <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-red-600 px-1 text-xs">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        ) : null}
      </button>
    </div>
  );
}
