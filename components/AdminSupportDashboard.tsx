"use client";

import {
  ArrowLeft,
  Bell,
  Check,
  ChevronDown,
  MessageCircle,
  RefreshCw,
  Search,
  Send,
} from "lucide-react";
import Link from "next/link";
import { FormEvent, useCallback, useEffect, useRef, useState } from "react";

type ConversationStatus = "open" | "in_progress" | "resolved";

type Conversation = {
  client_id: string;
  full_name: string;
  mobile: string;
  latest_message: string | null;
  last_activity: string | null;
  unread_count: number;
  status: ConversationStatus;
};

type Message = {
  id: string;
  client_id: string;
  sender_type: "client" | "admin";
  message: string;
  created_at: string;
  attachment_url?: string | null;
  attachment_name?: string | null;
  payment_utr?: string | null;
  message_type?: string;
};

const statusLabels: Record<ConversationStatus, string> = {
  open: "Open",
  in_progress: "In Progress",
  resolved: "Resolved",
};

function formatTime(value: string | null) {
  if (!value) return "No recent activity";
  return new Date(value).toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export default function AdminSupportDashboard() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedId, setSelectedId] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [reply, setReply] = useState("");
  const [loadingList, setLoadingList] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [loadingOlder, setLoadingOlder] = useState(false);
  const [hasMoreConversations, setHasMoreConversations] = useState(false);
  const [conversationOffset, setConversationOffset] = useState(0);
  const [hasOlderMessages, setHasOlderMessages] = useState(false);
  const [olderCursor, setOlderCursor] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [telegramConfigured, setTelegramConfigured] = useState(false);
  const [notificationPermission, setNotificationPermission] =
    useState<NotificationPermission | "unsupported">("default");
  const previousUnread = useRef(new Map<string, number>());
  const knownMessageIds = useRef(new Map<string, Set<string>>());
  const hasLoadedList = useRef(false);
  const messageBoxRef = useRef<HTMLDivElement>(null);

  const selectedConversation =
    conversations.find((conversation) => conversation.client_id === selectedId) ??
    null;

  const loadConversations = useCallback(
    async (append = false) => {
      const offset = append ? conversationOffset : 0;
      const params = new URLSearchParams({
        q: search,
        status: statusFilter,
        offset: String(offset),
      });

      try {
        const response = await fetch(`/api/admin/support?${params}`, {
          cache: "no-store",
        });
        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.error || "Unable to load conversations.");
        }

        const incoming = (data.conversations ?? []) as Conversation[];
        if (!append && hasLoadedList.current) {
          const unreadIncrease = incoming.reduce((total, conversation) => {
            const previous =
              previousUnread.current.get(conversation.client_id) ?? 0;
            return total + Math.max(0, conversation.unread_count - previous);
          }, 0);

          if (unreadIncrease > 0) {
            setNotice(
              `${unreadIncrease} new client message${unreadIncrease === 1 ? "" : "s"} received.`,
            );
            if (
              notificationPermission === "granted" &&
              document.visibilityState !== "visible"
            ) {
              new Notification("New StockLearners support message", {
                body: `${unreadIncrease} client message${unreadIncrease === 1 ? "" : "s"} waiting.`,
              });
            }
          }
        }

        for (const conversation of incoming) {
          previousUnread.current.set(
            conversation.client_id,
            conversation.unread_count,
          );
        }

        setConversations((current) => {
          if (append) {
            const known = new Set(current.map((item) => item.client_id));
            return [...current, ...incoming.filter((item) => !known.has(item.client_id))];
          }
          return incoming;
        });
        setHasMoreConversations(Boolean(data.hasMore));
        setConversationOffset(Number(data.nextOffset) || 0);
        setTelegramConfigured(Boolean(data.telegramConfigured));
        setError("");
        hasLoadedList.current = true;
      } catch (loadError) {
        setError(
          loadError instanceof Error
            ? loadError.message
            : "Unable to load conversations.",
        );
      } finally {
        setLoadingList(false);
      }
    },
    [conversationOffset, notificationPermission, search, statusFilter],
  );

  const loadMessages = useCallback(
    async (clientId: string, before?: string, initial = false) => {
      if (initial) setLoadingMessages(true);

      const params = new URLSearchParams({ client_id: clientId });
      if (before) params.set("before", before);

      try {
        const response = await fetch(`/api/admin/support?${params}`, {
          cache: "no-store",
        });
        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.error || "Unable to load this conversation.");
        }

        const incoming = (data.messages ?? []) as Message[];
        if (!before) {
          const knownIds = knownMessageIds.current.get(clientId);
          if (knownIds) {
            const newClientMessages = incoming.filter(
              (message) =>
                message.sender_type === "client" && !knownIds.has(message.id),
            );
            if (newClientMessages.length > 0) {
              setNotice(
                `${newClientMessages.length} new client message${newClientMessages.length === 1 ? "" : "s"} received.`,
              );
              if (
                notificationPermission === "granted" &&
                document.visibilityState !== "visible"
              ) {
                new Notification("New StockLearners support message", {
                  body: `${newClientMessages.length} new client message${newClientMessages.length === 1 ? "" : "s"} waiting.`,
                });
              }
            }
          }
          const updatedIds = new Set(knownIds);
          for (const message of incoming) updatedIds.add(message.id);
          knownMessageIds.current.set(clientId, updatedIds);
        }

        setMessages((current) => {
          const combined = before ? [...incoming, ...current] : [...current, ...incoming];
          const unique = new Map(combined.map((message) => [message.id, message]));
          return [...unique.values()].sort(
            (left, right) =>
              new Date(left.created_at).getTime() -
              new Date(right.created_at).getTime(),
          );
        });
        setHasOlderMessages(Boolean(data.hasMore));
        setOlderCursor(data.nextBefore || null);
        if (!before && initial) {
          window.setTimeout(() => {
            messageBoxRef.current?.scrollTo({
              top: messageBoxRef.current.scrollHeight,
            });
          }, 0);
        }
      } catch (loadError) {
        setError(
          loadError instanceof Error
            ? loadError.message
            : "Unable to load this conversation.",
        );
      } finally {
        if (initial) setLoadingMessages(false);
      }
    },
    [notificationPermission],
  );

  useEffect(() => {
    const timer = window.setTimeout(() => setSearch(searchInput.trim()), 300);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    const timer = window.setTimeout(() => void loadConversations(), 0);
    const interval = window.setInterval(() => void loadConversations(), 5000);
    return () => {
      window.clearTimeout(timer);
      window.clearInterval(interval);
    };
  }, [loadConversations]);

  useEffect(() => {
    if (!selectedId) return;
    const initialLoad = window.setTimeout(
      () => void loadMessages(selectedId, undefined, true),
      0,
    );
    const interval = window.setInterval(
      () => void loadMessages(selectedId),
      5000,
    );
    return () => {
      window.clearTimeout(initialLoad);
      window.clearInterval(interval);
    };
  }, [loadMessages, selectedId]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setNotificationPermission(
        typeof Notification === "undefined"
          ? "unsupported"
          : Notification.permission,
      );
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  async function loadOlderMessages() {
    if (!selectedId || !olderCursor || loadingOlder) return;
    setLoadingOlder(true);
    try {
      await loadMessages(selectedId, olderCursor);
    } finally {
      setLoadingOlder(false);
    }
  }

  async function sendReply(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const message = reply.trim();
    if (!selectedId || !message || sending) return;

    setSending(true);
    setError("");
    try {
      const response = await fetch("/api/admin/support", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "reply", client_id: selectedId, message }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Reply could not be sent.");
      setReply("");
      setMessages((current) => [...current, data.message as Message]);
      void loadConversations();
    } catch (sendError) {
      setError(
        sendError instanceof Error ? sendError.message : "Reply could not be sent.",
      );
    } finally {
      setSending(false);
    }
  }

  async function updateStatus(status: ConversationStatus) {
    if (!selectedId) return;
    setError("");
    try {
      const response = await fetch("/api/admin/support", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "status", client_id: selectedId, status }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Status could not be changed.");
      setConversations((current) =>
        current.map((conversation) =>
          conversation.client_id === selectedId
            ? { ...conversation, status: data.conversation.status }
            : conversation,
        ),
      );
      setNotice(`Conversation marked ${statusLabels[status].toLowerCase()}.`);
    } catch (statusError) {
      setError(
        statusError instanceof Error
          ? statusError.message
          : "Status could not be changed.",
      );
    }
  }

  async function enableNotifications() {
    if (typeof Notification === "undefined") return;
    const permission = await Notification.requestPermission();
    setNotificationPermission(permission);
    if (permission === "granted") {
      setNotice("Browser notifications enabled for new support messages.");
    }
  }

  return (
    <main className="min-h-screen bg-slate-950 p-3 text-white sm:p-6">
      <div className="mx-auto max-w-[1500px]">
        <header className="mb-5 flex flex-col gap-4 rounded-2xl border border-slate-800 bg-slate-900 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <div>
            <Link
              href="/admin"
              className="inline-flex items-center gap-2 text-sm font-semibold text-slate-400 hover:text-white"
            >
              <ArrowLeft size={16} aria-hidden="true" />
              Admin panel
            </Link>
            <h1 className="mt-3 text-2xl font-extrabold sm:text-3xl">
              Client Support
            </h1>
            <p className="mt-1 text-sm text-slate-400">
              Conversations refresh automatically every 5 seconds.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => void loadConversations()}
              className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-slate-700 px-3 text-sm font-semibold hover:bg-slate-800"
            >
              <RefreshCw size={15} aria-hidden="true" />
              Refresh
            </button>
            {notificationPermission === "default" ? (
              <button
                type="button"
                onClick={() => void enableNotifications()}
                className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-blue-700 px-3 text-sm font-semibold hover:bg-blue-600"
              >
                <Bell size={15} aria-hidden="true" />
                Enable alerts
              </button>
            ) : null}
            <form action="/api/admin/logout" method="POST">
              <button className="min-h-10 rounded-lg bg-red-700 px-3 text-sm font-semibold hover:bg-red-600">
                Logout
              </button>
            </form>
          </div>
        </header>

        {!telegramConfigured ? (
          <div className="mb-4 rounded-xl border border-amber-700/60 bg-amber-950/40 p-3 text-sm text-amber-200">
            Telegram alerts are not configured. Add the server-only bot token
            and admin chat ID environment variables to enable them.
          </div>
        ) : null}
        {notice ? (
          <div
            role="status"
            className="mb-4 flex items-center justify-between gap-3 rounded-xl border border-emerald-700/50 bg-emerald-950/50 p-3 text-sm text-emerald-200"
          >
            <span className="inline-flex items-center gap-2">
              <Bell size={16} aria-hidden="true" />
              {notice}
            </span>
            <button
              type="button"
              onClick={() => setNotice("")}
              className="font-bold"
              aria-label="Dismiss notification"
            >
              ×
            </button>
          </div>
        ) : null}
        {error ? (
          <div role="alert" className="mb-4 rounded-xl bg-red-950/70 p-3 text-sm text-red-200">
            {error}
          </div>
        ) : null}

        <div className="grid min-h-[72vh] overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 md:grid-cols-[minmax(270px,360px)_1fr]">
          <aside
            className={`border-b border-slate-800 md:border-b-0 md:border-r ${
              selectedId ? "hidden md:block" : "block"
            }`}
          >
            <div className="space-y-3 border-b border-slate-800 p-4">
              <h2 className="font-bold">
                Conversations{" "}
                <span className="text-sm font-medium text-slate-400">
                  ({conversations.length})
                </span>
              </h2>
              <label className="flex min-h-11 items-center gap-2 rounded-lg border border-slate-700 bg-slate-950 px-3">
                <Search size={16} className="text-slate-400" aria-hidden="true" />
                <span className="sr-only">Search conversations</span>
                <input
                  value={searchInput}
                  onChange={(event) => setSearchInput(event.target.value)}
                  placeholder="Search name, phone, message"
                  className="w-full bg-transparent text-sm outline-none placeholder:text-slate-500"
                />
              </label>
              <label className="flex min-h-10 items-center justify-between rounded-lg border border-slate-700 px-3 text-sm">
                <span className="text-slate-400">Status</span>
                <span className="relative inline-flex items-center">
                  <select
                    value={statusFilter}
                    onChange={(event) => setStatusFilter(event.target.value)}
                    className="appearance-none bg-transparent pr-5 text-right font-semibold outline-none"
                  >
                    <option value="all" className="bg-slate-900">All</option>
                    <option value="open" className="bg-slate-900">Open</option>
                    <option value="in_progress" className="bg-slate-900">In Progress</option>
                    <option value="resolved" className="bg-slate-900">Resolved</option>
                  </select>
                  <ChevronDown size={14} className="pointer-events-none absolute right-0" aria-hidden="true" />
                </span>
              </label>
            </div>
            <div className="max-h-[calc(72vh-125px)] overflow-y-auto">
              {loadingList && conversations.length === 0 ? (
                <p className="p-5 text-sm text-slate-400">Loading conversations…</p>
              ) : conversations.length === 0 ? (
                <div className="p-6 text-center">
                  <MessageCircle className="mx-auto text-slate-600" size={28} aria-hidden="true" />
                  <p className="mt-3 text-sm text-slate-400">No support conversations found.</p>
                </div>
              ) : (
                conversations.map((conversation) => (
                  <button
                    type="button"
                    key={conversation.client_id}
                    onClick={() => {
                      setSelectedId(conversation.client_id);
                      setMessages([]);
                      knownMessageIds.current.delete(conversation.client_id);
                      setNotice("");
                      setError("");
                    }}
                    className={`w-full border-b border-slate-800 p-4 text-left transition-colors hover:bg-slate-800/80 ${
                      selectedId === conversation.client_id ? "bg-blue-950/70" : ""
                    }`}
                  >
                    <span className="flex items-start justify-between gap-2">
                      <span className="min-w-0">
                        <span className="block truncate font-bold">
                          {conversation.full_name || "Client"}
                        </span>
                        <span className="mt-1 block text-xs text-slate-400">
                          {conversation.mobile}
                        </span>
                      </span>
                      {conversation.unread_count > 0 ? (
                        <span className="inline-flex min-h-6 min-w-6 items-center justify-center rounded-full bg-blue-600 px-2 text-xs font-bold">
                          {conversation.unread_count > 99 ? "99+" : conversation.unread_count}
                        </span>
                      ) : null}
                    </span>
                    <span className="mt-3 block truncate text-sm text-slate-300">
                      {conversation.latest_message || "Photo attachment"}
                    </span>
                    <span className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
                      <span>{formatTime(conversation.last_activity)}</span>
                      <span>{statusLabels[conversation.status]}</span>
                    </span>
                  </button>
                ))
              )}
              {hasMoreConversations ? (
                <button
                  type="button"
                  onClick={() => void loadConversations(true)}
                  className="w-full p-4 text-sm font-semibold text-blue-300 hover:bg-slate-800"
                >
                  Load more conversations
                </button>
              ) : null}
            </div>
          </aside>

          <section
            className={`min-w-0 flex-col ${
              selectedId ? "flex" : "hidden md:flex"
            }`}
            aria-label="Selected support conversation"
          >
            {!selectedConversation ? (
              <div className="flex flex-1 flex-col items-center justify-center p-8 text-center">
                <MessageCircle size={36} className="text-slate-600" aria-hidden="true" />
                <h2 className="mt-4 text-lg font-bold">Select a conversation</h2>
                <p className="mt-2 text-sm text-slate-400">
                  Incoming messages will appear here automatically.
                </p>
              </div>
            ) : (
              <>
                <header className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 p-4 sm:p-5">
                  <div className="flex min-w-0 items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setSelectedId("")}
                      className="rounded-lg px-2 py-1 text-sm text-slate-300 hover:bg-slate-800 md:hidden"
                    >
                      ← Back
                    </button>
                    <div className="min-w-0">
                      <h2 className="truncate font-bold">{selectedConversation.full_name}</h2>
                      <p className="mt-1 text-xs text-slate-400">
                        {selectedConversation.mobile} · Last activity{" "}
                        {formatTime(selectedConversation.last_activity)}
                      </p>
                    </div>
                  </div>
                  <label className="relative inline-flex items-center">
                    <span className="sr-only">Conversation status</span>
                    <select
                      value={selectedConversation.status}
                      onChange={(event) =>
                        void updateStatus(event.target.value as ConversationStatus)
                      }
                      className="min-h-10 appearance-none rounded-lg border border-slate-700 bg-slate-950 py-2 pl-3 pr-8 text-sm font-semibold"
                    >
                      <option value="open">Open</option>
                      <option value="in_progress">In Progress</option>
                      <option value="resolved">Resolved</option>
                    </select>
                    <ChevronDown size={14} className="pointer-events-none absolute right-3" aria-hidden="true" />
                  </label>
                </header>

                <div
                  ref={messageBoxRef}
                  className="flex-1 space-y-3 overflow-y-auto p-4 sm:p-6"
                  role="log"
                  aria-label="Conversation messages"
                  aria-live="polite"
                >
                  {hasOlderMessages ? (
                    <div className="flex justify-center">
                      <button
                        type="button"
                        onClick={() => void loadOlderMessages()}
                        disabled={loadingOlder}
                        className="rounded-full border border-slate-700 px-4 py-2 text-xs font-semibold text-slate-300 hover:bg-slate-800 disabled:opacity-50"
                      >
                        {loadingOlder ? "Loading…" : "Load earlier messages"}
                      </button>
                    </div>
                  ) : null}
                  {loadingMessages ? (
                    <p className="py-10 text-center text-sm text-slate-400">Loading messages…</p>
                  ) : messages.length === 0 ? (
                    <p className="py-10 text-center text-sm text-slate-400">No messages yet.</p>
                  ) : (
                    messages.map((message) => (
                      <article
                        key={message.id}
                        className={`flex ${
                          message.sender_type === "admin" ? "justify-end" : "justify-start"
                        }`}
                      >
                        <div
                          className={`max-w-[88%] rounded-2xl px-4 py-3 sm:max-w-[75%] ${
                            message.sender_type === "admin"
                              ? "bg-blue-700 text-white"
                              : "bg-slate-800 text-slate-100"
                          }`}
                        >
                          <p className="whitespace-pre-wrap break-words text-sm leading-6">
                            {message.message}
                          </p>
                          {message.payment_utr ? (
                            <p className="mt-2 break-all text-xs opacity-80">
                              UTR: {message.payment_utr}
                            </p>
                          ) : null}
                          {message.attachment_url ? (
                            <a
                              href={`/api/chat/file?path=${encodeURIComponent(message.attachment_url)}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="mt-2 inline-block break-all text-xs underline underline-offset-2"
                            >
                              View {message.attachment_name || "attachment"}
                            </a>
                          ) : null}
                          <p className="mt-2 text-[10px] opacity-60">
                            {message.sender_type === "admin" ? "Admin · " : "Client · "}
                            {formatTime(message.created_at)}
                          </p>
                        </div>
                      </article>
                    ))
                  )}
                </div>

                <form onSubmit={sendReply} className="border-t border-slate-800 p-4 sm:p-5">
                  <label className="block">
                    <span className="sr-only">Reply to client</span>
                    <textarea
                      value={reply}
                      onChange={(event) => setReply(event.target.value)}
                      maxLength={4000}
                      rows={3}
                      placeholder="Write a reply…"
                      className="w-full resize-y rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm leading-6 outline-none focus:border-blue-500"
                    />
                  </label>
                  <div className="mt-3 flex items-center justify-between gap-3">
                    <p className="text-xs text-slate-500">
                      {reply.length}/4000 · Saved replies appear in client chat.
                    </p>
                    <button
                      type="submit"
                      disabled={sending || !reply.trim()}
                      className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-blue-700 px-5 text-sm font-bold hover:bg-blue-600 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <Send size={15} aria-hidden="true" />
                      {sending ? "Sending…" : "Send reply"}
                      {!sending ? <Check size={15} aria-hidden="true" /> : null}
                    </button>
                  </div>
                </form>
              </>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}
