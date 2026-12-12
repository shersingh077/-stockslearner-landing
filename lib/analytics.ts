const SESSION_KEY = "stocklearner-anonymous-session";

export function getAnonymousSessionId() {
  if (typeof window === "undefined") return "";
  try {
    const existing = window.localStorage.getItem(SESSION_KEY);
    if (existing && /^[a-zA-Z0-9_-]{16,80}$/.test(existing)) return existing;
    const bytes = crypto.getRandomValues(new Uint8Array(24));
    const id = Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
    window.localStorage.setItem(SESSION_KEY, id);
    return id;
  } catch {
    return "";
  }
}

export function trackEvent(name: string, props: Record<string, string | number | boolean> = {}) {
  if (typeof window === "undefined") return;
  const sessionId = getAnonymousSessionId();
  if (!sessionId) return;
  void fetch("/api/analytics", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name,
      props,
      page_path: window.location.pathname,
      session_id: sessionId,
    }),
    keepalive: true,
  }).catch(() => undefined);
}
