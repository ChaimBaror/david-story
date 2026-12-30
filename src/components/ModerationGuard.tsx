"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { useAdminSession, useModeration } from "@/components/useModeration";
import { useUiLang } from "@/lib/i18n/UiLang";
import { isVisible, statusOf } from "@/lib/moderation";

/**
 * Blocks a story page when moderation says so: pending/hidden stories
 * open only for a signed-in admin (preview before approving), deleted
 * stories open for nobody until restored in /admin.
 */
export function ModerationGuard({
  moderationKey,
  children,
}: {
  moderationKey: string;
  children: ReactNode;
}) {
  const { t } = useUiLang();
  const moderation = useModeration();
  const session = useAdminSession();
  const status = statusOf(moderation, moderationKey);

  if (status === "approved") return <>{children}</>;
  if (status !== "deleted" && !session.ready) {
    return <p className="py-10 text-center text-stone-500">{t.loading}</p>;
  }
  if (isVisible(moderation, moderationKey, session.admin)) {
    return <>{children}</>;
  }
  return (
    <div className="space-y-4 py-10 text-center">
      <p className="text-lg text-stone-600">{t.storyUnavailable}</p>
      <Link
        href="/"
        className="inline-block rounded-full bg-amber-500 px-5 py-2.5 font-semibold text-white transition hover:bg-amber-600"
      >
        {t.backToLibrary}
      </Link>
    </div>
  );
}
