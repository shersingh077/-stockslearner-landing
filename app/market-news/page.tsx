import type { Metadata } from "next";
import Link from "next/link";
import JsonLd from "@/components/JsonLd";
import { fetchMarketNews } from "@/lib/news-server";
import { NEWS_FEEDS } from "@/lib/newsFeeds";
import { pageMetadata, SITE_URL } from "@/lib/seo";
import JoinTelegramButton from "@/components/JoinTelegramButton";

export const dynamic = "force-dynamic";

export const metadata: Metadata = pageMetadata(
  "Indian Market News: Nifty, Sensex, Economy and IPO",
  "Public-RSS headlines covering Indian and global markets, commodities, RBI economy and IPO news. Educational context, with links to original sources.",
  "/market-news",
);

const categories = ["Indian markets", "Global markets", "Commodities", "Currency", "Economy and RBI", "IPO"] as const;

export default async function MarketNewsPage() {
  const { items, failedFeeds, fetchedAt } = await fetchMarketNews();
  const ist = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" }).format(new Date(fetchedAt));
  const grouped = new Map(categories.map((category) => [
    category,
    items.filter((item) => item.category === category).slice(0, 10),
  ]));

  const schema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
      { "@type": "ListItem", position: 2, name: "Market News", item: `${SITE_URL}/market-news` },
    ],
  };

  return (
    <main className="min-h-screen bg-slate-950 px-5 py-16 text-white">
      <JsonLd data={schema} />
      <div className="mx-auto max-w-6xl">
        <nav className="text-sm text-slate-400"><Link href="/" className="text-sky-300">Home</Link> / Market News</nav>
        <h1 className="mt-8 text-4xl font-extrabold sm:text-5xl">Market News</h1>
        <p className="mt-5 max-w-3xl leading-8 text-slate-300">Headlines and short excerpts from public RSS feeds. Read the original source for full context.</p>

        <section className="mt-8 rounded-2xl border border-amber-400/30 bg-amber-400/5 p-5">
          <h2 className="text-xl font-bold">Today in markets</h2>
          <p className="mt-3 text-sm leading-6 text-slate-200">
            {items.length} recently indexed headlines across {NEWS_FEEDS.length} public feeds.
            {items.length ? ` Top current headline: ${items[0].title}` : " No items are currently available."}
          </p>
          <p className="mt-3 text-xs text-slate-400">Last updated: {ist} IST · Refreshes automatically at most every 30 minutes.</p>
        </section>

        {failedFeeds.length ? (
          <p className="mt-5 rounded-xl border border-slate-800 bg-slate-900 p-4 text-sm text-slate-400">
            Temporarily unavailable feeds: {failedFeeds.join(", ")}. Other sources remain visible.
          </p>
        ) : null}

        <nav aria-label="Market news categories" className="mt-7 flex flex-wrap gap-2">
          {[
            ["India", "Indian markets"],
            ["Global", "Global markets"],
            ["Crude and commodities", "Commodities"],
            ["Currency", "Indian markets"],
            ["Economy and RBI", "Economy and RBI"],
            ["IPO", "IPO"],
          ].map(([label, category]) => (
            <a key={label} href={`#${category.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`} className="min-h-11 rounded-full border border-slate-700 px-4 py-2 text-sm font-semibold text-slate-200 hover:border-sky-500">{label}</a>
          ))}
        </nav>

        {categories.map((category) => {
          const categoryItems = grouped.get(category) ?? [];
          if (!categoryItems.length) return null;
          return (
            <section key={category} id={category.toLowerCase().replace(/[^a-z0-9]+/g, "-")} className="mt-10">
              <h2 className="text-2xl font-bold">{category}</h2>
              <div className="mt-5 grid gap-4 md:grid-cols-2">
                {categoryItems.map((item) => (
                  <article key={item.id} className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
                    <p className="text-xs text-sky-300">{item.source}</p>
                    <h3 className="mt-2 text-lg font-bold leading-7">{item.title}</h3>
                    {item.snippet ? <p className="mt-3 text-sm leading-6 text-slate-300">{item.snippet}</p> : null}
                    <div className="mt-4 flex items-center justify-between gap-3">
                      <time className="text-xs text-slate-500" dateTime={item.publishedAt}>
                        {new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" }).format(new Date(item.publishedAt))} IST
                      </time>
                      <a href={item.link} target="_blank" rel="noopener noreferrer" data-track="news_outbound_click" data-track-placement="market-news-card" className="text-sm font-bold text-sky-300">
                        Read on {item.source}
                      </a>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          );
        })}

        {!items.length ? (
          <section className="mt-10 rounded-2xl border border-slate-800 bg-slate-900 p-8 text-center">
            <h2 className="text-xl font-bold">Market news temporarily unavailable</h2>
            <p className="mt-3 text-sm leading-6 text-slate-400">Public feeds could not be reached. Please retry shortly or use the official sources.</p>
            <Link href="/official-sources" className="mt-5 inline-flex rounded-xl border border-slate-700 px-5 py-3 text-sky-300">Official sources</Link>
          </section>
        ) : null}

        <aside className="mt-10 rounded-xl border border-amber-400/30 bg-amber-400/5 p-5 text-sm leading-6 text-amber-100">
          Educational information only. Not investment advice. Markets involve risk.
        </aside>
        <div className="mt-8 flex justify-center"><JoinTelegramButton placement="market-news-after-list" /></div>
      </div>
    </main>
  );
}
