import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "@/lib/seo";
import { VIP_PLANS } from "@/lib/vipConfig";
import { RA_CONFIG } from "@/lib/raConfig";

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
            <article key={plan.id} data-track="vip_plan_click" data-track-placement="vip-plan-card" data-track-plan={plan.title} className={`relative rounded-2xl border p-6 shadow-xl ${plan.recommended ? "border-sky-400 bg-slate-900" : "border-slate-800 bg-slate-900"}`}>
              {plan.recommended ? (
                <p className="absolute -top-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-amber-300 px-4 py-1 text-xs font-bold text-slate-950">Best Value / Recommended</p>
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
              <Link href={`/chat?message=${encodeURIComponent(`${plan.title} membership details`)}`} data-track="vip_enquire_click" data-track-placement="vip-plan-card" data-track-plan={plan.title} className="inline-flex min-h-12 w-full items-center justify-center rounded-lg bg-sky-300 px-5 py-3 font-bold text-slate-950 hover:bg-sky-200">
                Enquire
              </Link>
            </article>
          ))}
        </div>

        <section className="mt-10 overflow-x-auto rounded-2xl border border-slate-800 bg-slate-900" aria-labelledby="vip-comparison">
          <h2 id="vip-comparison" className="p-6 text-xl font-bold">Plan comparison</h2>
          <table className="w-full min-w-[620px] border-t border-slate-800 text-sm">
            <thead className="text-slate-300"><tr><th className="p-4 text-left">Benefit</th>{VIP_PLANS.map((plan) => <th key={plan.id} className="p-4 text-left">{plan.title}</th>)}</tr></thead>
            <tbody>
              {[["Learning material", "Yes"], ["Community access", "Yes"], ["Study notes", "Yes"], ["Webinars", "1 Month: No / 1 Year: Yes / Lifetime: Yes"]].map((row) => (
                <tr key={row[0]} className="border-t border-slate-800"><th className="p-4 text-left text-slate-300">{row[0]}</th>{VIP_PLANS.map((plan) => <td key={plan.id} className="p-4">{row[1].includes("/") ? row[1].split("/")[plan.id === "1_month" ? 0 : plan.id === "1_year" ? 1 : 2].replace("1 Month: ", "").replace(" 1 Year: ", "").replace(" Lifetime: ", "") : row[1]}</td>)}</tr>
              ))}
            </tbody>
          </table>
        </section>

        <section className="mt-10 rounded-2xl border border-slate-800 bg-slate-900 p-6" aria-labelledby="vip-faq">
          <h2 id="vip-faq" className="text-xl font-bold">Membership FAQ</h2>
          <div className="mt-4 space-y-3">
            <details className="rounded-xl border border-slate-800 p-4"><summary className="cursor-pointer font-semibold">What does Lifetime mean?</summary><p className="mt-3 text-sm leading-6 text-slate-300">Lifetime means access for as long as the service operates.</p></details>
            <details className="rounded-xl border border-slate-800 p-4"><summary className="cursor-pointer font-semibold">Are payments connected?</summary><p className="mt-3 text-sm leading-6 text-slate-300">No. Online payments are disconnected; use Enquire to contact the team.</p></details>
          </div>
        </section>

        {RA_CONFIG.raName && RA_CONFIG.raRegistrationNumber ? (
          <section className="mt-10 rounded-2xl border border-amber-400/30 bg-amber-400/5 p-6" aria-labelledby="ra-partner">
            <h2 id="ra-partner" className="text-xl font-bold text-amber-200">Research by a SEBI Registered partner</h2>
            <p className="mt-3 leading-7 text-slate-200">
              Research recommendations are provided exclusively by {RA_CONFIG.raName}, SEBI Registered {RA_CONFIG.raRegistrationType}, Registration No. {RA_CONFIG.raRegistrationNumber}, valid until {RA_CONFIG.raRegistrationValidUntil}, in the expert&apos;s own private premium group.
              Stock Learner is an independent education platform and does not itself provide investment recommendations. Any subscription to the expert&apos;s research service is between you and the expert.
            </p>
            <a href="https://www.sebi.gov.in" target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex rounded-xl border border-amber-300/40 px-4 py-2 font-bold text-amber-200">Verify on SEBI</a>
            <p className="mt-4 text-xs leading-5 text-slate-300">
              Investments in securities market are subject to market risks. Read all related documents carefully. Registration granted by SEBI and certification from NISM in no way guarantees performance or returns.
            </p>
          </section>
        ) : null}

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
        <aside className="mt-4 rounded-xl border border-red-400/30 bg-red-400/5 p-5 text-sm leading-6 text-red-100">
          Futures and Options trading carries a high risk of loss. Most individual traders lose money in F&amp;O. Trade only with money you can afford to lose.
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
