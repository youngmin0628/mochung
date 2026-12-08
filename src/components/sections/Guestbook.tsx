"use client";

import { useCallback, useEffect, useState } from "react";
import { copy } from "@/data/wedding";
import { FadeIn } from "@/components/ui/FadeIn";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { useToast } from "@/components/ui/Toast";
import { formatDotDate } from "@/lib/dday";
import { LIMITS, type GuestbookEntry } from "@/lib/validation";

type Status = "loading" | "ready" | "disabled" | "error";
type ListResponse = { configured: boolean; entries: GuestbookEntry[]; hasMore: boolean };

const charCount = (s: string) => [...s].length;

function EntryItem({
  entry,
  onDeleted,
}: {
  entry: GuestbookEntry;
  onDeleted: (id: string) => void;
}) {
  const t = copy.guestbook;
  const toast = useToast();
  const [confirming, setConfirming] = useState(false);
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  const handleDelete = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    try {
      const res = await fetch("/api/guestbook", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: entry.id, password }),
      });
      if (res.status === 403) {
        toast(copy.toast.wrongPassword);
        return;
      }
      if (!res.ok && res.status !== 404) throw new Error(String(res.status));
      toast(copy.toast.guestbookDeleted);
      onDeleted(entry.id);
    } catch {
      toast(copy.toast.deleteFailed);
    } finally {
      setBusy(false);
    }
  };

  return (
    <li className="py-5" data-guestbook-entry>
      <div className="flex items-baseline justify-between gap-3">
        {/* 사용자 입력은 모두 텍스트 노드로만 렌더한다 (XSS 방지) */}
        <p className="min-w-0 truncate text-[15px] font-medium text-ink">{entry.name}</p>
        <div className="flex shrink-0 items-baseline gap-3">
          <time dateTime={entry.created_at} className="text-xs tabular-nums text-ink-sub">
            {formatDotDate(entry.created_at)}
          </time>
          {!confirming && (
            <button
              type="button"
              onClick={() => setConfirming(true)}
              className="text-xs text-ink-sub underline decoration-line underline-offset-4"
              aria-label={`${entry.name} ${t.delete}`}
            >
              {t.delete}
            </button>
          )}
        </div>
      </div>
      <p className="mt-2 whitespace-pre-line text-sm text-ink" data-guestbook-message>
        {entry.message}
      </p>

      {confirming && (
        <form onSubmit={handleDelete} className="mt-4 flex gap-2" data-delete-form>
          <label htmlFor={`del-${entry.id}`} className="sr-only">
            {t.deletePassword}
          </label>
          <input
            id={`del-${entry.id}`}
            type="password"
            required
            autoFocus
            autoComplete="off"
            maxLength={LIMITS.passwordMax}
            placeholder={t.deletePassword}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="field min-w-0 flex-1 py-2"
          />
          <button type="submit" disabled={busy} className="btn-line h-11 shrink-0 px-3">
            {t.deleteConfirm}
          </button>
          <button
            type="button"
            onClick={() => {
              setConfirming(false);
              setPassword("");
            }}
            className="btn-line h-11 shrink-0 px-3"
          >
            {t.cancel}
          </button>
        </form>
      )}
    </li>
  );
}

export function Guestbook() {
  const t = copy.guestbook;
  const toast = useToast();
  const [status, setStatus] = useState<Status>("loading");
  const [entries, setEntries] = useState<GuestbookEntry[]>([]);
  const [hasMore, setHasMore] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [form, setForm] = useState({ name: "", message: "", password: "" });
  const [submitting, setSubmitting] = useState(false);

  const fetchPage = useCallback(async (before?: string): Promise<ListResponse> => {
    const url = before ? `/api/guestbook?before=${encodeURIComponent(before)}` : "/api/guestbook";
    const res = await fetch(url);
    if (!res.ok) throw new Error(String(res.status));
    return res.json();
  }, []);

  useEffect(() => {
    let alive = true;
    fetchPage()
      .then((d) => {
        if (!alive) return;
        if (!d.configured) return setStatus("disabled");
        setEntries(d.entries);
        setHasMore(d.hasMore);
        setStatus("ready");
      })
      .catch(() => alive && setStatus("error"));
    return () => {
      alive = false;
    };
  }, [fetchPage]);

  const loadMore = async () => {
    const last = entries[entries.length - 1];
    if (!last || loadingMore) return;
    setLoadingMore(true);
    try {
      const d = await fetchPage(last.created_at);
      setEntries((prev) => {
        const seen = new Set(prev.map((e) => e.id));
        return [...prev, ...d.entries.filter((e) => !seen.has(e.id))];
      });
      setHasMore(d.hasMore);
    } catch {
      toast(t.loadFailed);
    } finally {
      setLoadingMore(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (submitting) return; // 중복 제출 방지
    setSubmitting(true);
    try {
      const res = await fetch("/api/guestbook", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error(String(res.status));
      const { entry } = (await res.json()) as { entry: GuestbookEntry };
      setEntries((prev) => [entry, ...prev]);
      setForm({ name: "", message: "", password: "" });
      toast(copy.toast.guestbookPosted);
    } catch {
      toast(copy.toast.guestbookFailed);
    } finally {
      setSubmitting(false);
    }
  };

  const count = charCount(form.message);

  return (
    <section id="guestbook" data-section="guestbook" className="px-8 py-24">
      <FadeIn>
        <SectionTitle en={t.en} ko={t.ko} />
      </FadeIn>

      <FadeIn>
        {status === "loading" && <div className="h-40" aria-hidden />}

        {status === "disabled" && (
          <p data-preparing className="border-y border-line py-10 text-center text-sm text-ink-sub">
            {copy.preparing}
          </p>
        )}

        {status === "error" && (
          <p className="border-y border-line py-10 text-center text-sm text-ink-sub">{t.loadFailed}</p>
        )}

        {status === "ready" && (
          <>
            <form onSubmit={handleSubmit} className="space-y-4" data-guestbook-form>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label htmlFor="gb-name" className="sr-only">
                    {t.name.label}
                  </label>
                  <input
                    id="gb-name"
                    className="field"
                    required
                    maxLength={LIMITS.nameMax}
                    autoComplete="name"
                    placeholder={t.name.placeholder}
                    value={form.name}
                    onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                  />
                </div>
                <div>
                  <label htmlFor="gb-password" className="sr-only">
                    {t.password.label}
                  </label>
                  <input
                    id="gb-password"
                    type="password"
                    className="field"
                    required
                    minLength={LIMITS.passwordMin}
                    maxLength={LIMITS.passwordMax}
                    autoComplete="new-password"
                    placeholder={t.password.placeholder}
                    title={t.password.label}
                    value={form.password}
                    onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
                  />
                </div>
              </div>
              <div>
                <label htmlFor="gb-message" className="sr-only">
                  {t.message.label}
                </label>
                <textarea
                  id="gb-message"
                  className="field h-28 resize-none"
                  required
                  maxLength={LIMITS.messageMax * 2 /* 이모지(서로게이트) 여유, 실제 제한은 아래 글자수 */}
                  placeholder={t.message.placeholder}
                  aria-describedby="gb-count"
                  value={form.message}
                  onChange={(e) =>
                    setForm((f) => ({
                      ...f,
                      message: [...e.target.value].slice(0, LIMITS.messageMax).join(""),
                    }))
                  }
                />
                <p id="gb-count" className="mt-1 text-right text-xs tabular-nums text-ink-sub" data-char-count>
                  {count}/{LIMITS.messageMax}
                </p>
              </div>
              <button type="submit" disabled={submitting} className="btn-line h-12 w-full">
                {submitting ? t.submitting : t.submit}
              </button>
            </form>

            <ul className="mt-10 divide-y divide-line border-y border-line" data-guestbook-list>
              {entries.length === 0 && (
                <li className="py-10 text-center text-sm text-ink-sub">{t.empty}</li>
              )}
              {entries.map((entry) => (
                <EntryItem
                  key={entry.id}
                  entry={entry}
                  onDeleted={(id) => setEntries((prev) => prev.filter((e) => e.id !== id))}
                />
              ))}
            </ul>

            {hasMore && (
              <div className="mt-6 flex justify-center">
                <button
                  type="button"
                  onClick={loadMore}
                  disabled={loadingMore}
                  className="btn-line h-11 px-8"
                >
                  {t.more}
                </button>
              </div>
            )}
          </>
        )}
      </FadeIn>
    </section>
  );
}
