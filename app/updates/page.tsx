import type { Metadata } from "next";
import Link from "next/link";
import { getSupportSupabase } from "@/lib/support-server";
import { pageMetadata, SITE_URL } from "@/lib/seo";
import JoinTelegramButton from "@/components/JoinTelegramButton";
import TelegramUpdatesLive from "@/components/TelegramUpdatesLive";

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
          <JoinTelegramButton placement="updates-header" />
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
          <TelegramUpdatesLive initialPosts={posts} />
        )}

        <div className="mt-8 flex justify-center"><JoinTelegramButton placement="updates-after-list" /></div>

        <aside className="mt-10 rounded-xl border border-amber-400/30 bg-amber-400/5 p-5 text-sm text-amber-100">
          Educational information only. Not investment advice. Markets involve risk.
        </aside>
      </article>
    </main>
  );
}
