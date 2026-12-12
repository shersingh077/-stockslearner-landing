"use client";

import { useEffect, useRef, useState } from "react";

type Post = {
  telegram_message_id: number;
  post_text: string;
  post_link: string | null;
  photo_file_id: string | null;
  posted_at: string | null;
};

export default function TelegramUpdatesLive({ initialPosts }: { initialPosts: Post[] }) {
  const [posts, setPosts] = useState(initialPosts);
  const [toast, setToast] = useState(false);
  const seen = useRef(new Set(initialPosts.map((post) => post.telegram_message_id)));

  useEffect(() => {
    const poll = async () => {
      try {
        const response = await fetch("/api/updates", { cache: "no-store" });
        const data = await response.json();
        if (!response.ok || !Array.isArray(data.posts)) return;
        const newest = data.posts as Post[];
        if (newest.some((post) => !seen.current.has(post.telegram_message_id))) {
          setToast(true);
          window.setTimeout(() => setToast(false), 4000);
        }
        newest.forEach((post) => seen.current.add(post.telegram_message_id));
        setPosts(newest);
      } catch {
        // Keep the last successful list.
      }
    };
    const interval = window.setInterval(() => void poll(), 25_000);
    return () => window.clearInterval(interval);
  }, []);

  return (
    <>
      {toast ? (
        <div role="status" className="fixed bottom-24 right-4 z-[70] rounded-xl border border-emerald-400/30 bg-[#111A2E] px-4 py-3 text-sm font-bold text-emerald-300 shadow-2xl">
          New update
        </div>
      ) : null}
      {posts.length ? (
        <div className="mt-8 grid gap-5 md:grid-cols-2">
          {posts.map((post) => {
            const link = post.post_link || "https://t.me/stock_learner3";
            return (
              <a key={post.telegram_message_id} href={link} target="_blank" rel="noopener noreferrer" data-track="telegram_post_card_click" data-track-placement="updates-live-card" className="group rounded-2xl border border-white/[0.08] bg-[#111A2E] p-5 transition-transform hover:-translate-y-0.5">
                {post.posted_at ? <time dateTime={post.posted_at} className="text-xs text-[#93A1B8]">{new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" }).format(new Date(post.posted_at))} IST</time> : null}
                <p className="mt-3 whitespace-pre-wrap leading-7 text-[#E6ECF5]">{post.post_text || "Open this photo post on Telegram."}</p>
                {post.photo_file_id ? <p className="mt-3 text-xs font-semibold text-sky-300">Photo post · View on Telegram</p> : null}
                <span className="mt-4 inline-flex rounded-lg border border-white/[0.10] px-3 py-2 text-sm font-bold text-sky-300">Open in Telegram</span>
              </a>
            );
          })}
        </div>
      ) : (
        <section className="mt-8 rounded-2xl border border-white/[0.08] bg-[#111A2E] p-8 text-center">
          <h2 className="text-xl font-bold">No approved updates yet</h2>
          <p className="mt-3 text-sm text-[#93A1B8]">Join the Telegram channel to receive new updates.</p>
        </section>
      )}
    </>
  );
}
