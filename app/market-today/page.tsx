import type { Metadata } from "next";
import Link from "next/link";
import JsonLd from "@/components/JsonLd";
import { officialSources } from "@/lib/market-reference";
import { SITE_URL, pageMetadata } from "@/lib/seo";
import { PIVOT_DATA, calculatePivot } from "@/lib/pivotLevels";

export const dynamic = "force-dynamic";

export const metadata: Metadata = pageMetadata(
  "Market Today: Official Indian Market Checklist",
  "A daily checklist for verifying Indian market indices, company announcements, policy and economic releases from official sources. No simulated live prices.",
  "/market-today",
);

const checklist = [
  {
    title: "Market indices and exchange notices",
    description:
      "Open official exchange pages to review current index information, market status and notices.",
    sourceIds: ["nse", "bse"],
  },
  {
    title: "Company filings and results",
    description:
      "Check company-specific exchange filings and read the original announcement before drawing conclusions.",
    sourceIds: ["nse", "bse"],
  },
  {
    title: "Rates and banking policy",
    description:
      "Verify monetary-policy and regulatory information against central-bank publications.",
    sourceIds: ["rbi"],
  },
  {
    title: "Inflation and official economic data",
    description:
      "Look up the source release, publication date, measurement period and any revisions.",
    sourceIds: ["mospi"],
  },
  {
    title: "Government and budget announcements",
    description:
      "Read the full official release and distinguish an announced policy from its eventual market impact.",
    sourceIds: ["finmin", "pib"],
  },
];

export default function MarketTodayPage() {
  const sourceById = new Map(officialSources.map((source) => [source.id, source]));
  const date = new Intl.DateTimeFormat("en-IN", {
    dateStyle: "full",
    timeZone: "Asia/Kolkata",
  }).format(new Date());

  return (
    <main className="min-h-screen bg-slate-950 px-6 py-16 text-white">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
            {
              "@type": "ListItem",
              position: 2,
              name: "Market Today checklist",
              item: `${SITE_URL}/market-today`,
            },
          ],
        }}
      />
      <article className="mx-auto max-w-4xl">
        <nav aria-label="Breadcrumb" className="text-sm text-slate-400">
          <Link href="/" className="hover:text-white">Home</Link>
          <span aria-hidden="true"> / </span>
          <span aria-current="page">Market Today</span>
        </nav>
        <p className="mt-8 text-sm font-semibold uppercase tracking-wide text-sky-400">
          Daily verification checklist · {date}
        </p>
        <h1 className="mt-3 text-4xl font-extrabold sm:text-5xl">
          Market Today: Check the Official Sources
        </h1>
        <p className="mt-5 text-lg leading-8 text-slate-300">
          This page is a source-checking guide, not a generated market report.
          StockLearners has no connected live-price provider or verified
          automated news feed, so it does not show fabricated Nifty, Sensex,
          commodity or crypto values or claim current market movers.
        </p>
        <section className="mt-8" aria-labelledby="market-widget-title">
          <h2 id="market-widget-title" className="text-xl font-bold">Live market widget</h2>
          <div className="mt-4 overflow-hidden rounded-2xl border border-slate-800 bg-white">
            <iframe title="TradingView India ticker tape" src="https://s.tradingview.com/embed-widget/ticker-tape/?locale=en" className="h-20 w-full" loading="lazy" />
          </div>
          <div className="mt-4 overflow-hidden rounded-2xl border border-slate-800 bg-white">
            <iframe
              title="TradingView India market overview"
              src="https://s.tradingview.com/embed-widget/market-overview/?locale=en"
              className="h-[520px] w-full"
              loading="lazy"
            />
          </div>
          <p className="mt-3 text-xs leading-5 text-slate-400">
            Market information is provided by the embedded TradingView widget and remains subject to its availability and attribution terms. It is not generated or verified by StocksLearner.
          </p>
          <div className="mt-4 grid gap-4 lg:grid-cols-3">
            {[
              ["NIFTY 50", "NSE:NIFTY"],
              ["SENSEX", "BSE:SENSEX"],
              ["BANK NIFTY", "NSE:BANKNIFTY"],
            ].map(([name, symbol]) => (
              <div key={symbol} className="overflow-hidden rounded-2xl border border-slate-800 bg-white">
                <iframe title={`${name} TradingView chart`} src={`https://s.tradingview.com/widgetembed/?symbol=${encodeURIComponent(symbol)}&interval=D&theme=light&style=1&locale=en`} className="h-[320px] w-full" loading="lazy" />
              </div>
            ))}
          </div>
        </section>
        <section className="mt-8 rounded-2xl border border-slate-800 bg-slate-900 p-5" aria-labelledby="pivot-status">
          <h2 id="pivot-status" className="text-xl font-bold">Nifty, Sensex and Bank Nifty pivot levels</h2>
          {PIVOT_DATA.asOf ? (
            <p className="mt-3 text-sm text-slate-300">Last updated: {PIVOT_DATA.asOf}</p>
          ) : (
            <p className="mt-3 text-sm text-amber-200">Data unavailable / not yet updated. No invented levels are shown.</p>
          )}
          <div className="mt-5 grid gap-4 lg:grid-cols-3">
            {Object.entries(PIVOT_DATA.indices).map(([name, input]) => {
              const levels = calculatePivot(input);
              const stale = !PIVOT_DATA.asOf;
              return (
                <section key={name} className="rounded-xl border border-slate-800 bg-slate-950 p-4">
                  <h3 className="font-bold">{name}</h3>
                  {levels && !stale ? (
                    <dl className="mt-4 grid grid-cols-2 gap-x-3 gap-y-2 text-sm">
                      {[
                        ["Pivot", levels.pivot],
                        ["Support 1", levels.support1],
                        ["Support 2", levels.support2],
                        ["Support 3", levels.support3],
                        ["Resistance 1", levels.resistance1],
                        ["Resistance 2", levels.resistance2],
                        ["Resistance 3", levels.resistance3],
                      ].map(([label, value]) => (
                        <div key={String(label)}><dt className="text-slate-500">{label}</dt><dd className="font-semibold text-sky-200">{Number(value).toFixed(2)}</dd></div>
                      ))}
                    </dl>
                  ) : (
                    <p className="mt-4 text-sm text-slate-400">Levels unavailable until the daily JSON is updated from an official source.</p>
                  )}
                </section>
              );
            })}
          </div>
          <p className="mt-5 text-sm leading-6 text-slate-300">
            Indicative statistical range, not a prediction or recommendation. Average daily range cannot be calculated until valid ADR inputs are maintained.
          </p>
          <p className="mt-3 text-sm text-slate-400">
            Support and resistance are zones, not guarantees. New information and volume can invalidate a level.
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <a href="https://www.nseindia.com" target="_blank" rel="noopener noreferrer" className="rounded-lg border border-slate-700 px-3 py-2 text-sm text-sky-200">Check live on NSE</a>
            <a href="https://www.bseindia.com" target="_blank" rel="noopener noreferrer" className="rounded-lg border border-slate-700 px-3 py-2 text-sm text-sky-200">Check live on BSE</a>
          </div>
        </section>
        <div className="mt-8 space-y-4">
          {checklist.map((item) => (
            <section
              key={item.title}
              className="rounded-2xl border border-slate-800 bg-slate-900 p-5"
            >
              <h2 className="text-xl font-bold">{item.title}</h2>
              <p className="mt-2 leading-7 text-slate-300">
                {item.description}
              </p>
              <div className="mt-4 flex flex-wrap gap-3">
                {item.sourceIds.map((id) => {
                  const source = sourceById.get(id);
                  if (!source) return null;
                  return (
                    <a
                      key={source.id}
                      href={source.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-lg border border-slate-700 px-3 py-2 text-sm text-sky-200 hover:border-sky-400"
                    >
                      {source.name}
                    </a>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
        <aside className="mt-8 rounded-xl border border-amber-400/30 bg-amber-400/5 p-5 text-sm leading-6 text-amber-100">
          Educational purpose only. Not investment advice. Markets are subject
          to risk. Market hours, data availability and official-source pages can
          change; verify timestamps and data conditions at the source.
        </aside>
        <p className="mt-6 text-sm text-slate-400">
          For verified source links by topic, visit{" "}
          <Link href="/news" className="text-sky-300 hover:underline">
            the StockLearners news source directory
          </Link>
          .
        </p>
      </article>
    </main>
  );
}
