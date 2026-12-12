import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "@/lib/seo";
import { VIP_PLANS } from "@/lib/vipConfig";

export const metadata: Metadata = pageMetadata(
  "StocksLearner Membership: Learning Plans",
  "Compare educational learning plans and community access. No profit promises or connected payments.",
  "/vip",
);

export default function VipPage() {
  return (
    <main className="min-h-screen bg-slate-950 px-4 py-12 text-white sm:px-6">
      <div className="mx-auto max-w-6xl">
        <header className="mb-12 text-center">
          <p className="inline-flex rounded-full border border-sky-400/20 bg-sky-400/10 px-4 py-2 text-sm font-semibold text-sky-300">
            Learning membership
          </p>
          <h1 className="mt-5 text-4xl font-extrabold sm:text-5xl">Ways to learn with StocksLearner</h1>
          <p className="mx-auto mt-4 max-w-2xl leading-7 text-slate-300">
            Explore learning material, community access and webinars. Plans are educational; no profit or return is promised.
          </p>
        </header>

        <div className="grid gap-6 md:grid-cols-3">
          {VIP_PLANS.map((plan) => (
            <article key={plan.id} className={`relative rounded-2xl border p-6 shadow-xl ${plan.recommended ? "border-sky-400 bg-slate-900" : "border-slate-800 bg-slate-900"}`}>
              {plan.recommended ? (
                <p className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-sky-300 px-4 py-1 text-xs font-bold text-slate-950">Recommended</p>
              ) : null}
              <h2 className="text-2xl font-bold">{plan.title}</h2>
              {plan.price === "₹—" ? (
                <div className="mt-5">
                  <p className="text-xl font-extrabold">Price on request</p>
                  <Link href="/chat" className="mt-2 inline-block text-sm font-semibold text-sky-300 underline">
                    Chat with us
                  </Link>
                </div>
              ) : (
                <p className="mt-5 text-4xl font-extrabold">{plan.price}</p>
              )}
              <p className="mt-3 min-h-14 text-sm leading-6 text-slate-400">{plan.description}</p>
              <ul className="my-7 space-y-3 text-sm text-slate-300">
                {plan.features.map((feature) => <li key={feature}>✓ {feature}</li>)}
              </ul>
              <Link href={`/chat?message=${encodeURIComponent(`${plan.title} membership details`)}`} className="inline-flex min-h-12 w-full items-center justify-center rounded-lg bg-sky-300 px-5 py-3 font-bold text-slate-950 hover:bg-sky-200">
                Enquire
              </Link>
            </article>
          ))}
        </div>

        <section className="mt-10 grid gap-4 rounded-2xl border border-slate-800 bg-slate-900 p-6 sm:grid-cols-2">
          {[
            ["SIP basics", "/learn/sip-investing-basics"],
            ["Long-term investing", "/learn"],
            ["IPO basics", "/ipo"],
            ["Trading basics", "/learn/share-market-basics"],
          ].map(([title, href]) => (
            <Link key={title} href={href} className="rounded-xl border border-slate-800 px-5 py-4 font-bold text-sky-300 hover:border-sky-700">{title}</Link>
          ))}
        </section>

        <aside className="mt-8 rounded-xl border border-amber-400/30 bg-amber-400/5 p-5 text-sm leading-6 text-amber-100">
          Educational information only. Not investment advice. Markets involve risk. Online payments are currently disconnected.
        </aside>
        <div className="mt-5 flex flex-wrap gap-5 text-sm">
          <Link href="/refund-policy" className="text-sky-300 underline">Refund policy</Link>
          <Link href="/disclaimer" className="text-sky-300 underline">Risk disclaimer</Link>
          <Link href="/chat" className="text-sky-300 underline">Chat with the team</Link>
        </div>
      </div>
    </main>
  );
}
