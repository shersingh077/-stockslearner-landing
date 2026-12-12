import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata(
  "Official Indian Market Sources: NSE, BSE, SEBI and RBI",
  "A source guide explaining where to verify Indian market data, index rules, regulatory notices and monetary-policy information.",
  "/official-sources",
);

export default function OfficialSourcesPage() {
  const sources = [
    ["NSE", "https://www.nseindia.com", "Indices, exchange notices, market status, derivatives contract specifications and corporate filings."],
    ["BSE", "https://www.bseindia.com", "SENSEX details, exchange notices, corporate announcements and market information."],
    ["SEBI", "https://www.sebi.gov.in", "Investor protection, rules, regulations, enforcement notices and market-intermediary information."],
    ["RBI", "https://www.rbi.org.in", "Monetary policy, banking, currency, economic reports and official rates."],
  ];
  return (
    <main className="min-h-screen bg-slate-950 px-5 py-16 text-white">
      <article className="mx-auto max-w-4xl">
        <h1 className="text-4xl font-extrabold">Official Sources</h1>
        <p className="mt-5 max-w-3xl text-lg leading-8 text-slate-300">Use primary sources for the final verification of market details. A third-party headline may be delayed or may not include corrections.</p>
        <div className="mt-8 grid gap-4">
          {sources.map(([name, url, text]) => (
            <section key={name} className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
              <h2 className="text-xl font-bold">{name}</h2>
              <p className="mt-2 leading-7 text-slate-300">{text}</p>
              <a href={url} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex rounded-lg border border-slate-700 px-4 py-2 text-sky-300">Visit {name}</a>
            </section>
          ))}
        </div>
      </article>
    </main>
  );
}
