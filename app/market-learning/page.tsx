import type { Metadata } from "next";
import Link from "next/link";
import JsonLd from "@/components/JsonLd";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata(
  "Stock Market Learning Hub: Hindi and English",
  "Original guides on support and resistance, candlesticks, FII/DII, F&O, India VIX, SIP, IPO, SEBI and risk management.",
  "/market-learning",
);

const topics = [
  ["Support and resistance", "/learn/support-and-resistance"],
  ["Pivot points", "/learn/support-and-resistance"],
  ["Candlesticks", "/learn"],
  ["Trend and volume", "/learn"],
  ["FII/DII", "/official-sources"],
  ["F&O and options basics", "/learn"],
  ["India VIX", "/official-sources"],
  ["Sectors", "/sector"],
  ["Market holidays", "/official-sources"],
  ["SEBI and investor protection", "/official-sources"],
  ["Demat and brokers", "/learn"],
  ["IPO process and GMP", "/ipo"],
  ["Risk management", "/learn"],
  ["SIP vs lump sum", "/learn/sip-investing-basics"],
  ["Beginner mistakes", "/learn"],
];

const faqs = [
  ["क्या support guaranteed level है?", "नहीं। Support और resistance संभावित areas हैं और नया news या volume उन्हें break कर सकता है।"],
  ["F&O में risk क्यों ज़्यादा माना जाता है?", "Options और futures leverage और time decay से जुड़े हो सकते हैं। Loss principal से अधिक हो सकता है।"],
  ["GMP कितना reliable है?", "GMP अनौपचारिक grey-market संकेत है। Listing या returns की guarantee नहीं देता।"],
  ["SIP vs lump sum कौन better है?", "कोई single answer नहीं है; objective, horizon, liquidity और risk tolerance देखें।"],
];

export default function MarketLearningPage() {
  return (
    <main className="min-h-screen bg-slate-950 px-5 py-16 text-white">
      <JsonLd data={{
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: faqs.map(([question, answer]) => ({
          "@type": "Question",
          name: question,
          acceptedAnswer: { "@type": "Answer", text: answer },
        })),
      }} />
      <article className="mx-auto max-w-5xl">
        <nav className="text-sm text-slate-400"><Link href="/" className="text-sky-300">Home</Link> / Market Learning Hub</nav>
        <h1 className="mt-8 text-4xl font-extrabold sm:text-5xl">Market Knowledge Hub</h1>
        <p className="mt-5 max-w-3xl text-lg leading-8 text-slate-300">Hindi और English concepts को एक जगह explore करें। यह content educational है; personalized investment advice नहीं है।</p>
        <section className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {topics.map(([title, href]) => (
            <Link key={title} href={href} className="rounded-2xl border border-slate-800 bg-slate-900 p-5 font-bold text-sky-300 hover:border-sky-600">{title}</Link>
          ))}
        </section>
        <section className="mt-12">
          <h2 className="text-2xl font-bold">Common glossary</h2>
          <dl className="mt-5 grid gap-4 sm:grid-cols-2">
            {[
              ["Demat", "Electronic account where eligible securities can be held."],
              ["Lot size", "The minimum contract quantity used in derivatives; verify on NSE."],
              ["India VIX", "NSE volatility measure based on NIFTY option prices."],
              ["FII/DII", "Foreign or domestic institutional investor flow categories reported by exchanges."],
              ["GMP", "Unregulated grey-market premium used informally for IPO sentiment; not a verified price."],
              ["ADR", "Average Daily Range: a historical average of a session's high-low range."],
            ].map(([term, meaning]) => (
              <div key={term} className="rounded-xl border border-slate-800 bg-slate-900 p-5"><dt className="font-bold">{term}</dt><dd className="mt-2 text-sm leading-6 text-slate-300">{meaning}</dd></div>
            ))}
          </dl>
        </section>
        <section className="mt-12">
          <h2 className="text-2xl font-bold">FAQs</h2>
          <div className="mt-5 space-y-4">
            {faqs.map(([question, answer]) => (
              <details key={question} className="rounded-xl border border-slate-800 bg-slate-900 p-5"><summary className="cursor-pointer font-semibold">{question}</summary><p className="mt-3 leading-7 text-slate-300">{answer}</p></details>
            ))}
          </div>
        </section>
        <aside className="mt-10 rounded-xl border border-amber-400/30 bg-amber-400/5 p-5 text-amber-100">Educational information only. Not investment advice. Markets involve risk.</aside>
        <Link href="/official-sources" className="mt-6 inline-flex rounded-xl border border-slate-700 px-5 py-3 text-sky-300">Check official sources</Link>
      </article>
    </main>
  );
}
