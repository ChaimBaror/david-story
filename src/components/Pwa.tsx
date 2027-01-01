"use client";

import { useEffect, useState } from "react";
import { useUiLang } from "@/lib/i18n/UiLang";
import { detectInstallBrowser, isStandaloneDisplay } from "@/lib/pwa";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

/** Registers the service worker (production only, so dev stays fresh). */
export function PwaRegister() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production") return;
    if (!("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/sw.js").catch(() => {
      // Offline support is a bonus; never break the site over it.
    });
  }, []);
  return null;
}

/**
 * Install entry, always shown in the one settings sheet — even when the
 * browser never fires beforeinstallprompt (Firefox, iOS, criteria pending).
 * With a native prompt the button installs directly; without one it reveals
 * the manual steps for the detected browser. Already installed: quiet note.
 */
export function InstallApp() {
  const { t } = useUiLang();
  const [promptEvent, setPromptEvent] = useState<BeforeInstallPromptEvent | null>(null);
  const [showSteps, setShowSteps] = useState(false);
  const [installed, setInstalled] = useState(
    () =>
      typeof window !== "undefined" &&
      isStandaloneDisplay(
        window.matchMedia("(display-mode: standalone)").matches,
        (window.navigator as Navigator & { standalone?: boolean }).standalone,
      ),
  );
  const [browser] = useState(() =>
    typeof window === "undefined"
      ? "other"
      : detectInstallBrowser(window.navigator.userAgent, window.navigator.maxTouchPoints),
  );

  useEffect(() => {
    function onPrompt(event: Event) {
      event.preventDefault();
      setPromptEvent(event as BeforeInstallPromptEvent);
    }
    function onInstalled() {
      setInstalled(true);
      setPromptEvent(null);
    }
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  if (installed) {
    return <p className="text-sm font-semibold text-emerald-700">{t.installedApp}</p>;
  }

  const steps =
    browser === "ios"
      ? t.installIosHint
      : browser === "firefox"
        ? t.installFirefoxHint
        : browser === "chrome"
          ? t.installChromeHint
          : t.installOtherHint;

  return (
    <div className="space-y-1">
      <button
        type="button"
        aria-expanded={promptEvent ? undefined : showSteps}
        onClick={async () => {
          if (!promptEvent) {
            setShowSteps((v) => !v);
            return;
          }
          await promptEvent.prompt();
          const choice = await promptEvent.userChoice;
          if (choice.outcome === "accepted") setInstalled(true);
          else setShowSteps(true);
          setPromptEvent(null);
        }}
        className="rounded-full bg-amber-500 px-4 py-2 text-sm font-bold text-white transition hover:bg-amber-600"
      >
        📲 {t.installApp}
      </button>
      <p className="text-sm text-stone-500">{t.installHint}</p>
      {(showSteps || !promptEvent) && <p className="text-sm text-stone-500">{steps}</p>}
    </div>
  );
}
