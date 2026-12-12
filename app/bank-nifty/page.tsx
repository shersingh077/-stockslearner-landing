import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "@/lib/seo";
import JoinTelegramButton from "@/components/JoinTelegramButton";

export const metadata: Metadata = pageMetadata(
  "BANK NIFTY Explained: Calculation, Banks and Derivatives",
  "Understand the NIFTY Bank index, free-float market-cap calculation, sector exposure, derivatives and risk basics.",
  "/bank-nifty",
);

export default function BankNiftyPage() {
  return (
    <main className="min-h-screen bg-slate-950 px-5 py-16 text-white">
      <article className="mx-auto max-w-4xl">
        <nav className="text-sm text-slate-400"><Link href="/market-today" className="text-sky-300">Market Today</Link> / BANK NIFTY</nav>
        <h1 className="mt-8 text-4xl font-extrabold sm:text-5xl">BANK NIFTY: Beginner&apos;s Guide</h1>
        <p className="mt-5 text-lg leading-8 text-slate-300">NIFTY Bank tracks major banking stocks. It may be more concentrated and volatile than a broad-market index because performance is tied heavily to banks and financial conditions.</p>
        <section className="mt-10 grid gap-4 sm:grid-cols-2">
          {[
            ["Calculation", "It uses free-float market capitalization of eligible banking constituents; the divisor and constituent rules are maintained by NSE."],
            ["Banks represented", "Public and private sector banks can be represented subject to eligibility rules. Check the latest official constituents and weights."],
            ["Trading and expiry", "Derivatives contracts have fixed trading hours and expiry/lot rules that can change. Verify contract specifications on NSE."],
            ["What moves it", "Net interest margin, credit growth, asset quality, RBI policy, liquidity, deposits and bank-specific filings can influence the index."],
            ["Reading the index", "Use price structure, sector breadth and volume together. A bank-heavy move can differ from NIFTY 50 or SENSEX."],
            ["Risk context", "Concentration and leverage can amplify losses. Learning materials do not establish a trading strategy or guaranteed outcome."],
          ].map(([title, text]) => (
            <div key={title} className="rounded-2xl border border-slate-800 bg-slate-900 p-5"><h2 className="text-xl font-bold">{title}</h2><p className="mt-3 leading-7 text-slate-300">{text}</p></div>
          ))}
        </section>
        <aside className="mt-8 rounded-xl border border-amber-400/30 bg-amber-400/5 p-5 text-amber-100">Educational information only. Not investment advice. Markets involve risk. Verify expiry days and lot sizes on NSE.</aside>
        <a href="https://www.nseindia.com/products/content/equities/indices" target="_blank" rel="noopener noreferrer" className="mt-8 inline-flex rounded-xl bg-blue-700 px-5 py-3 font-bold">Official NSE index data</a>
        <div className="mt-8"><JoinTelegramButton placement="bank-nifty" /></div>
      </article>
    </main>
  );
}
