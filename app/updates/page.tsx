import type { Metadata } from "next";
import Link from "next/link";
import { getSupportSupabase } from "@/lib/support-server";
import { pageMetadata, SITE_URL } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = pageMetadata(
  "Stock Learner Telegram Updates",
  "Latest approved educational updates from the Stock Learner Telegram channel.",
  "/updates",
);

type UpdatePost = {
  telegram_message_id: number;
  post_text: string;
  post_link: string | null;
  photo_file_id: string | null;
  posted_at: string | null;
};

export default async function UpdatesPage() {
  let posts: UpdatePost[] = [];
  let unavailable = false;
  try {
    const supabase = getSupportSupabase();
    const { data, error } = await supabase
      .from("telegram_posts")
      .select("telegram_message_id, post_text, post_link, photo_file_id, posted_at")
      .eq("status", "approved")
      .order("posted_at", { ascending: false })
      .limit(30);
    if (error) throw error;
    posts = data ?? [];
  } catch {
    unavailable = true;
  }

  return (
    <main className="min-h-screen bg-slate-950 px-5 py-16 text-white">
      <article className="mx-auto max-w-5xl">
        <nav className="text-sm text-slate-400"><Link href="/" className="text-sky-300">Home</Link> / Updates</nav>
        <div className="mt-8 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-bold uppercase tracking-widest text-sky-300">Telegram channel</p>
            <h1 className="mt-3 text-4xl font-extrabold sm:text-5xl">Latest Updates</h1>
          </div>
          <a href="https://t.me/stock_learner3" target="_blank" rel="noopener noreferrer" className="inline-flex min-h-12 items-center justify-center rounded-xl bg-emerald-600 px-5 py-3 font-bold">Join Telegram</a>
        </div>

        {unavailable ? (
          <section className="mt-8 rounded-2xl border border-slate-800 bg-slate-900 p-8 text-center">
            <h2 className="text-xl font-bold">Updates temporarily unavailable</h2>
            <p className="mt-3 text-sm text-slate-400">The Telegram post database is temporarily unavailable. Visit the channel for the latest posts.</p>
          </section>
        ) : posts.length === 0 ? (
          <section className="mt-8 rounded-2xl border border-slate-800 bg-slate-900 p-8 text-center">
            <h2 className="text-xl font-bold">No approved updates yet</h2>
            <p className="mt-3 text-sm text-slate-400">Join the Telegram channel to receive new updates.</p>
          </section>
        ) : (
          <div className="mt-8 grid gap-5 md:grid-cols-2">
            {posts.map((post) => {
              const link = post.post_link || "https://t.me/stock_learner3";
              return (
                <a key={post.telegram_message_id} href={link} target="_blank" rel="noopener noreferrer" className="group rounded-2xl border border-slate-800 bg-slate-900 p-5 transition-colors hover:border-sky-700">
                  {post.posted_at ? <time dateTime={post.posted_at} className="text-xs text-slate-400">{new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" }).format(new Date(post.posted_at))} IST</time> : null}
                  <p className="mt-3 whitespace-pre-wrap leading-7 text-slate-100">{post.post_text || "Open this photo post on Telegram."}</p>
                  {post.photo_file_id ? <p className="mt-3 text-xs font-semibold text-sky-300">Photo post · View on Telegram</p> : null}
                  <span className="mt-4 inline-flex rounded-lg border border-slate-700 px-3 py-2 text-sm font-bold text-sky-300 group-hover:border-sky-600">Join Telegram / View post</span>
                </a>
              );
            })}
          </div>
        )}

        <aside className="mt-10 rounded-xl border border-amber-400/30 bg-amber-400/5 p-5 text-sm text-amber-100">
          Educational information only. Not investment advice. Markets involve risk.
        </aside>
      </article>
    </main>
  );
}
