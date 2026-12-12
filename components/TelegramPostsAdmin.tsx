"use client";

import { useCallback, useEffect, useState } from "react";

type Post = {
  id: number;
  telegram_message_id: number;
  post_text: string;
  post_link: string | null;
  photo_file_id: string | null;
  posted_at: string | null;
  status: "approved" | "needs_review" | "hidden";
};

export default function TelegramPostsAdmin() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    const response = await fetch("/api/admin/telegram", { cache: "no-store" });
    const data = await response.json();
    if (!response.ok) setError(data.error || "Unable to load posts.");
    else setPosts(data.posts || []);
  }, []);

  useEffect(() => { void load(); }, [load]);

  async function updatePost(id: number, action: "approve" | "reject" | "hide" | "delete") {
    const response = await fetch("/api/admin/telegram", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, action }),
    });
    if (response.ok) await load();
    else setError("Unable to update post.");
  }

  return (
    <main className="min-h-screen bg-slate-950 px-5 py-12 text-white">
      <div className="mx-auto max-w-5xl">
        <h1 className="text-3xl font-extrabold">Telegram post review</h1>
        {error ? <p className="mt-5 rounded-xl bg-red-950 p-4 text-red-200" role="alert">{error}</p> : null}
        <div className="mt-6 space-y-4">
          {posts.map((post) => (
            <article key={post.id} className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs font-bold uppercase text-sky-300">{post.status.replace("_", " ")}</span>
                {post.post_link ? <a href={post.post_link} target="_blank" rel="noopener noreferrer" className="text-sm text-sky-300">View post</a> : null}
              </div>
              <p className="mt-3 whitespace-pre-wrap leading-7 text-slate-200">{post.post_text || "Photo post"}</p>
              {post.status === "needs_review" ? (
                <div className="mt-4 flex gap-3">
                  <button type="button" onClick={() => void updatePost(post.id, "approve")} className="rounded-lg bg-emerald-600 px-4 py-2 font-bold">Approve</button>
                  <button type="button" onClick={() => void updatePost(post.id, "reject")} className="rounded-lg border border-slate-700 px-4 py-2 font-bold">Reject</button>
                  <button type="button" onClick={() => void updatePost(post.id, "delete")} className="rounded-lg border border-red-700 px-4 py-2 font-bold text-red-300">Delete</button>
                </div>
              ) : null}
            </article>
          ))}
        </div>
      </div>
    </main>
  );
}
