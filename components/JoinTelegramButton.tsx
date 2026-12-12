"use client";

import { Send } from "lucide-react";
import { trackEvent } from "@/lib/analytics";

type Props = {
  placement?: string;
  compact?: boolean;
  className?: string;
};

export default function JoinTelegramButton({
  placement = "component",
  compact = false,
  className = "",
}: Props) {
  function handleClick() {
    trackEvent("join_telegram_click", { placement, page: window.location.pathname });
  }

  return (
    <a
      href="https://t.me/stock_learner3"
      target="_blank"
      rel="noopener noreferrer"
      onClick={handleClick}
      className={`inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#2AABEE] to-[#229ED9] font-bold text-white shadow-[0_10px_30px_rgba(42,171,238,0.18)] transition-transform hover:-translate-y-0.5 motion-reduce:transform-none ${compact ? "min-h-11 px-4 py-2 text-sm" : "min-h-12 px-5 py-3"} ${className}`}
    >
      <Send size={compact ? 16 : 18} aria-hidden="true" />
      <span>
        <span className="block">Join Telegram Channel</span>
        {!compact ? <span className="mt-0.5 block text-[11px] font-medium text-sky-50/90">Free market learning updates</span> : null}
      </span>
    </a>
  );
}
