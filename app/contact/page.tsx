import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "@/lib/seo";
import { BUSINESS_CONFIG } from "@/lib/businessConfig";

export const metadata: Metadata = pageMetadata(
  "Contact StockLearners",
  "Contact StockLearners for account, community and educational-content questions.",
  "/contact",
);

export default function ContactPage() {
  return (
    <main className="min-h-screen bg-slate-950 px-6 py-20 text-white">
      <section className="mx-auto max-w-3xl">
        <Link href="/" className="text-sky-300">StockLearners</Link>
        <h1 className="mt-8 text-4xl font-bold">Contact StockLearners</h1>
        <p className="mt-5 max-w-2xl leading-8 text-slate-300">
          For questions about your account, community access or educational
          content, start a conversation through the website or use our official
          Telegram links. Do not send passwords, OTPs or sensitive financial
          information in chat.
        </p>
        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {BUSINESS_CONFIG.email ? <a href={`mailto:${BUSINESS_CONFIG.email}`} className="rounded-xl border border-slate-700 p-4 text-sky-300">{BUSINESS_CONFIG.email}</a> : null}
          {BUSINESS_CONFIG.phone ? <a href={`tel:${BUSINESS_CONFIG.phone}`} className="rounded-xl border border-slate-700 p-4 text-sky-300">{BUSINESS_CONFIG.phone}</a> : null}
          {BUSINESS_CONFIG.address ? <p className="rounded-xl border border-slate-700 p-4 text-slate-300">{BUSINESS_CONFIG.address}</p> : null}
        </div>
        <form action="/api/contact" method="POST" className="mt-8 grid gap-4 rounded-2xl border border-slate-800 bg-slate-900 p-5 sm:grid-cols-2">
          <label className="text-sm">Name<input name="name" maxLength={80} className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3" /></label>
          <label className="text-sm">Email or phone<input name="email" maxLength={120} className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3" /></label>
          <label className="text-sm sm:col-span-2">Message<textarea name="message" required maxLength={2000} rows={5} className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3" /></label>
          <label className="text-xs text-slate-400 sm:col-span-2"><input name="consent" type="checkbox" required className="mr-2" />We will use your details only to reply to your enquiry.</label>
          <button type="submit" className="min-h-12 rounded-xl bg-blue-600 px-5 py-3 font-bold sm:col-span-2">Send enquiry</button>
        </form>
        <a
          href="https://t.me/stock_learner3"
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 inline-flex rounded-xl border border-slate-600 px-6 py-3 font-semibold text-white hover:bg-slate-800"
        >
          Join Telegram community
        </a>
        <a
          href="https://t.me/prime_stocks"
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 inline-flex rounded-xl border border-slate-600 px-6 py-3 font-semibold text-white hover:bg-slate-800"
        >
          Contact @prime_stocks on Telegram
        </a>
        <p className="mt-8 text-sm leading-6 text-slate-400">
          For privacy questions, see our{" "}
          <Link href="/privacy" className="text-sky-300 underline">
            Privacy Policy
          </Link>
          . Market content is educational only and is not investment advice.
        </p>
      </section>
    </main>
  );
}