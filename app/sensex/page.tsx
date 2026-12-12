import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "@/lib/seo";
import JoinTelegramButton from "@/components/JoinTelegramButton";

export const metadata: Metadata = pageMetadata(
  "SENSEX Explained: Calculation, Sectors and Market Basics",
  "Learn about the BSE SENSEX, free-float market-cap calculation, sector representation and official verification.",
  "/sensex",
);

export default function SensexPage() {
  return (
    <main className="min-h-screen bg-slate-950 px-5 py-16 text-white">
      <article className="mx-auto max-w-4xl">
        <nav className="text-sm text-slate-400"><Link href="/market-today" className="text-sky-300">Market Today</Link> / SENSEX</nav>
        <h1 className="mt-8 text-4xl font-extrabold sm:text-5xl">SENSEX: Beginner&apos;s Guide</h1>
        <p className="mt-5 text-lg leading-8 text-slate-300">The SENSEX is BSE&apos;s 30-company benchmark index. It is a broad market reference, not a guarantee or a complete view of every listed company.</p>
        <section className="mt-10 grid gap-4 sm:grid-cols-2">
          {[
            ["Calculation", "SENSEX uses free-float market capitalization for constituent companies, with an index divisor that preserves continuity through changes."],
            ["Sectors", "Its constituents are diversified across major sectors. The latest weights and review rules must be checked on BSE."],
            ["Trading hours", "Normal BSE cash-market sessions are generally 9:15 AM–3:30 PM India time. Verify auction and special-session schedules on BSE."],
            ["Milestones", "A milestone is a historical reference point, not a forecast. Compare with underlying earnings, inflation and longer-term market context."],
            ["What moves it", "Large constituent earnings, sector allocation, macro releases, liquidity, global cues and domestic/international flows can affect the index."],
            ["Reading the index", "Compare levels and movement over compatible timeframes. Watch official announcements and avoid interpreting one day as a durable trend."],
          ].map(([title, text]) => (
            <div key={title} className="rounded-2xl border border-slate-800 bg-slate-900 p-5"><h2 className="text-xl font-bold">{title}</h2><p className="mt-3 leading-7 text-slate-300">{text}</p></div>
          ))}
        </section>
        <aside className="mt-8 rounded-xl border border-amber-400/30 bg-amber-400/5 p-5 text-amber-100">Educational information only. Not investment advice. Markets involve risk. Check latest constituents and weights on BSE.</aside>
        <a href="https://www.bseindia.com/indices" target="_blank" rel="noopener noreferrer" className="mt-8 inline-flex rounded-xl bg-blue-700 px-5 py-3 font-bold">Official BSE index data</a>
        <div className="mt-8"><JoinTelegramButton placement="sensex" /></div>
      </article>
    </main>
  );
}
