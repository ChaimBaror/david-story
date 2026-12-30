import type { Metadata } from "next";
import { AdminClient } from "@/components/AdminClient";

export const metadata: Metadata = {
  title: "ניהול סיפורים · סיפורי דוד",
  robots: { index: false, follow: false },
};

/** Admin login + story moderation (approve / hide / delete). */
export default function AdminPage() {
  return <AdminClient />;
}
