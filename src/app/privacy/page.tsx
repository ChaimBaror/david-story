import type { Metadata } from "next";
import { PrivacyClient } from "./PrivacyClient";

export const metadata: Metadata = {
  title: "Privacy — Uncle David's Stories",
  description:
    "What Uncle David's Stories collects (almost nothing), what stays on your device, and how children's privacy is protected.",
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  return <PrivacyClient />;
}
