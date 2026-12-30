"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  resetAdminSessionCache,
  setModerationStatus,
  useAdminSession,
  useModeration,
} from "@/components/useModeration";
import { usePartnerBooks } from "@/components/usePartnerBooks";
import { STORIES } from "@/lib/data/stories";
import { useUiLang } from "@/lib/i18n/UiLang";
import {
  MODERATION_STATUSES,
  countByStatus,
  ownKey,
  partnerKey,
  statusOf,
  type ModerationStatus,
} from "@/lib/moderation";
import { normalizeSearch } from "@/lib/partner-ranking";

interface AdminRow {
  key: string;
  title: string;
  subtitle: string;
  href: string;
}

const STATUS_STYLE: Record<ModerationStatus, string> = {
  approved: "bg-green-100 text-green-900 ring-green-300",
  pending: "bg-amber-100 text-amber-900 ring-amber-300",
  hidden: "bg-stone-200 text-stone-700 ring-stone-300",
  deleted: "bg-red-100 text-red-900 ring-red-300",
};

/**
 * Admin panel (/admin): password login (ADMIN_PASSWORD env on the
 * server), then approve / send-to-review / hide / delete / restore
 * for our stories and partner books. Decisions are a localStorage
 * overlay on this device until a backend database exists — the UI
 * says so plainly.
 */
export function AdminClient() {
  const { t, uiLang } = useUiLang();
  const session = useAdminSession();
  const moderation = useModeration();
  const partnerBooks = usePartnerBooks(session.admin);
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<ModerationStatus | "all">("all");

  const ownRows = useMemo<AdminRow[]>(
    () =>
      STORIES.map((story) => ({
        key: ownKey(story.slug),
        title: story.titles[uiLang],
        subtitle: `${story.titles.he} · ${story.level} · ${t.ageGroups[story.ageGroup]}`,
        href: `/story/${story.slug}`,
      })),
    [t, uiLang],
  );
  const partnerRows = useMemo<AdminRow[]>(
    () =>
      partnerBooks.map((book) => ({
        key: partnerKey(book.slug),
        title: book.title,
        subtitle: [book.author, book.ages[0]].filter(Boolean).join(" · "),
        href: `/partner/${book.slug}`,
      })),
    [partnerBooks],
  );

  async function login(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ password }),
      });
      if (!res.ok) {
        setError(res.status === 503 ? t.adminNotConfigured : t.adminWrongPassword);
        return;
      }
      resetAdminSessionCache();
      window.location.reload();
    } catch {
      setError(t.adminWrongPassword);
    } finally {
      setBusy(false);
    }
  }

  async function logout() {
    await fetch("/api/admin/logout", { method: "POST" }).catch(() => null);
    resetAdminSessionCache();
    window.location.reload();
  }

  if (!session.ready) {
    return <p className="py-10 text-center text-stone-500">{t.loading}</p>;
  }

  if (!session.admin) {
    return (
      <div className="mx-auto max-w-sm space-y-4 py-6">
        <h1 className="text-3xl font-extrabold text-stone-800">{t.adminTitle}</h1>
        {!session.configured ? (
          <p className="rounded-2xl bg-amber-50 p-4 text-amber-900 ring-1 ring-amber-200">
            {t.adminNotConfigured}
          </p>
        ) : (
          <form onSubmit={login} className="space-y-3">
            <label className="block space-y-1 text-sm font-semibold text-stone-700">
              <span>{t.adminPassword}</span>
              <input
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                autoComplete="current-password"
                className="w-full rounded-full border border-amber-200 bg-white px-5 py-2.5 text-base outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-200"
              />
            </label>
            {error && <p className="text-sm font-medium text-red-700">{error}</p>}
            <button
              type="submit"
              disabled={busy || password === ""}
              className="w-full rounded-full bg-amber-500 px-5 py-2.5 font-semibold text-white transition hover:bg-amber-600 disabled:opacity-40"
            >
              {t.adminLogin}
            </button>
          </form>
        )}
      </div>
    );
  }

  const allKeys = [...ownRows, ...partnerRows].map((row) => row.key);
  const counts = countByStatus(moderation, allKeys);
  const q = normalizeSearch(query);
  const matches = (row: AdminRow) =>
    (filter === "all" || statusOf(moderation, row.key) === filter) &&
    (q === "" || normalizeSearch(`${row.title} ${row.subtitle}`).includes(q));

  function rowActions(row: AdminRow) {
    const status = statusOf(moderation, row.key);
    const button =
      "rounded-full px-3 py-1.5 text-sm font-semibold ring-1 transition";
    return (
      <div className="flex flex-wrap gap-1.5">
        <Link
          href={row.href}
          className={`${button} bg-white text-stone-700 ring-stone-300 hover:bg-stone-50`}
        >
          {t.adminView}
        </Link>
        {status !== "approved" && (
          <button
            type="button"
            onClick={() => setModerationStatus(row.key, "approved")}
            className={`${button} bg-green-600 text-white ring-green-600 hover:bg-green-700`}
          >
            {status === "deleted" || status === "hidden"
              ? t.adminRestore
              : t.adminApprove}
          </button>
        )}
        {status === "approved" && (
          <button
            type="button"
            onClick={() => setModerationStatus(row.key, "pending")}
            className={`${button} bg-amber-50 text-amber-900 ring-amber-300 hover:bg-amber-100`}
          >
            {t.adminSendToPending}
          </button>
        )}
        {status !== "hidden" && status !== "deleted" && (
          <button
            type="button"
            onClick={() => setModerationStatus(row.key, "hidden")}
            className={`${button} bg-stone-100 text-stone-700 ring-stone-300 hover:bg-stone-200`}
          >
            {t.adminHide}
          </button>
        )}
        {status !== "deleted" && (
          <button
            type="button"
            onClick={() => {
              if (window.confirm(t.adminConfirmDelete)) {
                setModerationStatus(row.key, "deleted");
              }
            }}
            className={`${button} bg-red-50 text-red-800 ring-red-300 hover:bg-red-100`}
          >
            {t.adminDelete}
          </button>
        )}
      </div>
    );
  }

  function section(title: string, rows: AdminRow[]) {
    const visibleRows = rows.filter(matches);
    return (
      <section className="space-y-2">
        <h2 className="text-xl font-bold text-stone-800">
          {title}{" "}
          <span className="text-sm font-medium text-stone-500">
            ({visibleRows.length})
          </span>
        </h2>
        {visibleRows.map((row) => {
          const status = statusOf(moderation, row.key);
          return (
            <div
              key={row.key}
              className="space-y-2 rounded-2xl bg-white p-3 shadow-sm ring-1 ring-amber-100"
            >
              <div className="flex flex-wrap items-center gap-2">
                <p className="font-semibold text-stone-800">{row.title}</p>
                <span
                  className={`rounded-full px-2 py-0.5 text-xs font-semibold ring-1 ${STATUS_STYLE[status]}`}
                >
                  {t.adminStatus[status]}
                </span>
              </div>
              {row.subtitle && (
                <p className="text-sm text-stone-500">{row.subtitle}</p>
              )}
              {rowActions(row)}
            </div>
          );
        })}
      </section>
    );
  }

  return (
    <div className="space-y-6 py-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-3xl font-extrabold text-stone-800">{t.adminTitle}</h1>
        <button
          type="button"
          onClick={logout}
          className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-stone-700 ring-1 ring-stone-300 transition hover:bg-stone-50"
        >
          {t.adminLogout}
        </button>
      </div>

      <p className="rounded-2xl bg-amber-50 p-4 text-sm text-amber-900 ring-1 ring-amber-200">
        {t.adminLocalNote}
      </p>

      <div className="flex flex-wrap gap-1.5">
        <button
          type="button"
          onClick={() => setFilter("all")}
          className={`rounded-full px-3 py-1.5 text-sm font-semibold ring-1 transition ${
            filter === "all"
              ? "bg-amber-500 text-white ring-amber-500"
              : "bg-white text-stone-700 ring-stone-300"
          }`}
        >
          {t.adminAll} ({allKeys.length})
        </button>
        {MODERATION_STATUSES.map((status) => (
          <button
            key={status}
            type="button"
            onClick={() => setFilter(status)}
            className={`rounded-full px-3 py-1.5 text-sm font-semibold ring-1 transition ${
              filter === status
                ? "bg-amber-500 text-white ring-amber-500"
                : "bg-white text-stone-700 ring-stone-300"
            }`}
          >
            {t.adminStatus[status]} ({counts[status]})
          </button>
        ))}
      </div>

      <input
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder={t.adminSearchPlaceholder}
        aria-label={t.adminSearchPlaceholder}
        className="w-full max-w-md rounded-full border border-amber-200 bg-white px-5 py-2.5 text-base outline-none placeholder:text-stone-400 focus:border-amber-400 focus:ring-2 focus:ring-amber-200"
      />

      {section(t.adminOwnStories, ownRows)}
      {section(t.adminPartnerStories, partnerRows)}
    </div>
  );
}
