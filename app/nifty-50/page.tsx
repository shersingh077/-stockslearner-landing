import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "@/lib/seo";
import JoinTelegramButton from "@/components/JoinTelegramButton";

export const metadata: Metadata = pageMetadata(
  "NIFTY 50 Explained: Calculation, Sectors and Trading",
  "Learn what NIFTY 50 is, how free-float market-cap calculation works, its sectors, weights and trading basics.",
  "/nifty-50",
);

export default function NiftyPage() {
  return (
    <main className="min-h-screen bg-slate-950 px-5 py-16 text-white">
      <article className="mx-auto max-w-4xl">
        <nav className="text-sm text-slate-400"><Link href="/market-today" className="text-sky-300">Market Today</Link> / NIFTY 50</nav>
        <p className="mt-8 text-sm font-bold uppercase tracking-widest text-sky-300">Index education</p>
        <h1 className="mt-3 text-4xl font-extrabold sm:text-5xl">NIFTY 50: Beginner&apos;s Guide</h1>
        <p className="mt-5 text-lg leading-8 text-slate-300">NIFTY 50 is a benchmark index representing 50 selected Indian companies listed on NSE. It is used as a broad indicator of large-cap market conditions, not as a prediction or investment recommendation.</p>
        <section className="mt-10 grid gap-4 sm:grid-cols-2">
          {[
            ["Calculation", "The index uses free-float market capitalization: share price × free-float shares, aggregated and normalized with an index divisor."],
            ["Sectors", "Financial services, IT, energy, consumer, industrial and other sectors contribute to the index. Sector and constituent weights change."],
            ["Trading hours", "Normal NSE equity hours are generally 9:15 AM–3:30 PM India time. Auction and other sessions can differ; verify NSE."],
            ["Derivatives", "NIFTY weekly/monthly expiry schedules and lot sizes can change. Verify the latest contract specifications on NSE before use."],
            ["What moves it", "Index direction can reflect sector performance, heavyweight earnings, macro releases, foreign and domestic flows, rupee, crude and global cues."],
            ["How to read it", "Review the level, time, volume and broad-market breadth with context. Check the official source and avoid single-level predictions."],
          ].map(([title, text]) => (
            <div key={title} className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
              <h2 className="text-xl font-bold">{title}</h2><p className="mt-3 leading-7 text-slate-300">{text}</p>
            </div>
          ))}
        </section>
        <aside className="mt-8 rounded-xl border border-amber-400/30 bg-amber-400/5 p-5 text-amber-100">Educational information only. Not investment advice. Markets involve risk. Check latest constituents and weights on the official NSE source.</aside>
        <div className="mt-8 flex flex-wrap gap-3">
          <a href="https://www.nseindia.com/products/content/equities/indices" target="_blank" rel="noopener noreferrer" className="rounded-xl bg-blue-700 px-5 py-3 font-bold">Official NSE index data</a>
          <Link href="/official-sources" className="rounded-xl border border-slate-700 px-5 py-3">Official sources</Link>
        </div>
        <div className="mt-8"><JoinTelegramButton placement="nifty-50" /></div>
      </article>
    </main>
  );
}
