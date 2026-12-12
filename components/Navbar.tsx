"use client";

import { useState } from "react";
import { ChevronDown, Menu, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import JoinTelegramButton from "@/components/JoinTelegramButton";

const marketLinks = [
  { name: "Market Today", href: "/market-today" },
  { name: "Market News", href: "/market-news" },
  { name: "Nifty 50", href: "/nifty-50" },
  { name: "Sensex", href: "/sensex" },
  { name: "Bank Nifty", href: "/bank-nifty" },
];

const navLinks = [
  { name: "Learn", href: "/learn" },
  { name: "Updates", href: "/updates" },
  { name: "IPO", href: "/ipo" },
  { name: "Tools", href: "/calculators" },
  { name: "VIP", href: "/vip" },
];

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-50 border-b border-white/[0.08] bg-[#0B1220]/95 text-white shadow-lg shadow-black/10 backdrop-blur-xl">
      <div className="mx-auto flex min-h-[76px] max-w-[1200px] items-center justify-between gap-3 px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-3 rounded-lg" aria-label="Stock Learner home">
          <span className="rounded-xl bg-white p-1.5">
            <Image src="/stocklearner-official-logo.jpeg" alt="Stock Learner Official" width={48} height={48} priority className="h-10 w-10 rounded-lg object-contain" />
          </span>
          <span className="hidden sm:block">
            <span className="block text-lg font-extrabold leading-5">Stock Learner</span>
            <span className="mt-1 block text-[9px] font-bold uppercase tracking-[0.16em] text-[#93A1B8]">Learn · Analyze · Grow</span>
          </span>
        </Link>

        <nav aria-label="Main navigation" className="hidden items-center gap-5 text-sm font-semibold text-[#C7D0DF] lg:flex">
          <div className="group relative">
            <Link href="/market-today" className="inline-flex items-center gap-1 py-3 hover:text-white">
              Markets <ChevronDown size={14} aria-hidden="true" />
            </Link>
            <div className="invisible absolute left-1/2 top-full w-56 -translate-x-1/2 rounded-2xl border border-white/[0.08] bg-[#111A2E] p-2 opacity-0 shadow-2xl transition-all group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100">
              {marketLinks.map((item) => (
                <Link key={item.href} href={item.href} className="block rounded-xl px-3 py-2.5 hover:bg-white/[0.06] hover:text-white">{item.name}</Link>
              ))}
            </div>
          </div>
          {navLinks.map((item) => (
            <Link key={item.href} href={item.href} aria-current={pathname === item.href ? "page" : undefined} className={`py-3 hover:text-white ${pathname === item.href ? "text-white" : ""}`}>{item.name}</Link>
          ))}
        </nav>

        <div className="hidden items-center gap-2 lg:flex">
          <Link href="/hi" lang="hi" hrefLang="hi-IN" className="min-h-11 rounded-xl px-3 py-3 text-sm font-semibold text-[#C7D0DF] hover:bg-white/[0.06]">हिंदी</Link>
          <JoinTelegramButton placement="navbar" compact />
        </div>

        <button type="button" onClick={() => setMenuOpen(true)} className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-white/[0.10] lg:hidden" aria-label="Open navigation menu" aria-expanded={menuOpen}>
          <Menu size={22} aria-hidden="true" />
        </button>
      </div>

      {menuOpen ? (
        <div className="fixed inset-0 z-[80] bg-[#0B1220] px-4 py-5 lg:hidden">
          <div className="mx-auto flex max-w-[1200px] items-center justify-between">
            <span className="flex items-center gap-3">
              <span className="rounded-xl bg-white p-1.5"><Image src="/stocklearner-official-logo.jpeg" alt="" width={48} height={48} className="h-10 w-10 rounded-lg object-contain" /></span>
              <span className="font-extrabold">Stock Learner</span>
            </span>
            <button type="button" onClick={() => setMenuOpen(false)} className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-white/[0.10]" aria-label="Close navigation menu"><X size={22} /></button>
          </div>
          <nav aria-label="Mobile navigation" className="mx-auto mt-8 max-w-[1200px]">
            <p className="px-3 text-xs font-bold uppercase tracking-widest text-[#93A1B8]">Markets</p>
            {marketLinks.map((item) => (
              <Link key={item.href} href={item.href} onClick={() => setMenuOpen(false)} className="mt-1 flex min-h-12 items-center rounded-xl px-3 text-base font-bold hover:bg-white/[0.06]">{item.name}</Link>
            ))}
            <div className="my-4 border-t border-white/[0.08]" />
            {navLinks.map((item) => (
              <Link key={item.href} href={item.href} onClick={() => setMenuOpen(false)} className="flex min-h-12 items-center rounded-xl px-3 text-base font-bold hover:bg-white/[0.06]">{item.name}</Link>
            ))}
            <Link href="/hi" hrefLang="hi-IN" onClick={() => setMenuOpen(false)} className="mt-2 flex min-h-12 items-center rounded-xl px-3 font-bold">हिंदी में देखें</Link>
            <div className="mt-5"><JoinTelegramButton placement="mobile-menu" /></div>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
