import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata(
  "Support and Resistance Explained",
  "Learn support, resistance, pivot levels and why chart areas can fail. Educational information only.",
  "/learn/support-and-resistance",
);

export default function SupportResistancePage() {
  return (
    <main className="min-h-screen bg-slate-950 px-5 py-16 text-white">
      <article className="mx-auto max-w-4xl">
        <Link href="/learn" className="text-sky-300">Learning guides</Link>
        <h1 className="mt-6 text-4xl font-extrabold">Support and Resistance</h1>
        <p className="mt-5 text-lg leading-8 text-slate-300">Support and resistance are zones used to describe areas where buying or selling pressure may have appeared repeatedly.</p>
        <section className="mt-8 grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5"><h2 className="text-xl font-bold">Support</h2><p className="mt-3 leading-7 text-slate-300">An area where demand may reduce a decline. It is not a floor and can break with volume or new information.</p></div>
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5"><h2 className="text-xl font-bold">Resistance</h2><p className="mt-3 leading-7 text-slate-300">An area where supply may reduce an advance. It is not a ceiling and can become support after a breakout.</p></div>
        </section>
        <h2 className="mt-10 text-2xl font-bold">Pivot calculation</h2>
        <p className="mt-3 leading-7 text-slate-300">Classic pivot = (Previous High + Previous Low + Previous Close) / 3. R1, R2, R3 and S1, S2, S3 use standard formulas. Levels are statistical references, not predictions or recommendations.</p>
        <aside className="mt-8 rounded-xl border border-amber-400/30 bg-amber-400/5 p-5 text-amber-100">Educational information only. Not investment advice. Markets involve risk.</aside>
      </article>
    </main>
  );
}
