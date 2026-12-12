import { redirect } from "next/navigation";
import { getSupportSupabase, requireAdminSession } from "@/lib/support-server";

export default async function AdminInterestPage() {
  if (!(await requireAdminSession())) redirect("/404");
  let events: Array<{ event_name: string; created_at: string }> = [];
  let views: Array<{ path: string; created_at: string }> = [];
  try {
    const supabase = getSupportSupabase();
    const eventsResult = await supabase.from("analytics_events").select("event_name,created_at").order("created_at", { ascending: false }).limit(500);
    const viewsResult = await supabase.from("page_views").select("path,created_at").order("created_at", { ascending: false }).limit(500);
    events = eventsResult.data ?? [];
    views = viewsResult.data ?? [];
  } catch {
    // Show safe empty state.
  }

  const counts = events.reduce<Record<string, number>>((acc, event) => {
    acc[event.event_name] = (acc[event.event_name] || 0) + 1;
    return acc;
  }, {});
  const popular = views.reduce<Record<string, number>>((acc, view) => {
    acc[view.path] = (acc[view.path] || 0) + 1;
    return acc;
  }, {});

  return (
    <main className="min-h-screen bg-[#0B1220] px-5 py-10 text-[#E6ECF5]">
      <div className="mx-auto max-w-6xl">
        <h1 className="text-3xl font-extrabold">Interest dashboard</h1>
        <p className="mt-3 text-sm text-[#93A1B8]">Join Telegram clicks show interest only. Actual channel joins are visible in Telegram, not on this website.</p>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {["join_telegram_click","vip_plan_click","vip_enquire_click","chat_open","chat_message_sent","contact_form_submit","calculator_used","news_outbound_click"].map((name) => (
            <article key={name} className="rounded-2xl border border-white/[0.08] bg-[#111A2E] p-5">
              <p className="text-xs uppercase tracking-widest text-[#93A1B8]">{name.replace(/_/g," ")}</p>
              <p className="mt-3 text-3xl font-extrabold">{counts[name] || 0}</p>
            </article>
          ))}
        </div>
        <section className="mt-8 rounded-2xl border border-white/[0.08] bg-[#111A2E] p-5">
          <h2 className="text-xl font-bold">Popular paths</h2>
          <div className="mt-4 space-y-2">{Object.entries(popular).sort((a,b)=>b[1]-a[1]).slice(0,15).map(([path,count]) => <div key={path} className="flex justify-between border-b border-white/[0.06] py-2 text-sm"><span>{path}</span><strong>{count}</strong></div>)}</div>
        </section>
      </div>
    </main>
  );
}
