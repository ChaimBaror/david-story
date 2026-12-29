"use client";

import {
  createContext,
  useContext,
  useEffect,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { DICT, type Dict } from "@/lib/i18n/dict";
import { LANGS, SPEECH_LANG, isRtl, type Lang } from "@/lib/types";

const STORAGE_KEY = "sipurei-dod:ui-lang";
const EVENT = "sipurei-dod:ui-lang";

function isLang(value: string | null | undefined): value is Lang {
  return value != null && (LANGS as readonly string[]).includes(value);
}

/** Stored choice, else browser language if supported, else Hebrew. */
function detectUiLang(): Lang {
  const stored = window.localStorage.getItem(STORAGE_KEY);
  if (isLang(stored)) return stored;
  const browser = window.navigator.language?.slice(0, 2).toLowerCase();
  return isLang(browser) ? browser : "he";
}

function subscribe(onChange: () => void): () => void {
  window.addEventListener("storage", onChange);
  window.addEventListener(EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(EVENT, onChange);
  };
}

interface UiLangValue {
  uiLang: Lang;
  setUiLang: (lang: Lang) => void;
  t: Dict;
}

const UiLangContext = createContext<UiLangValue>({
  uiLang: "he",
  setUiLang: () => {},
  t: DICT.he,
});

export function UiLangProvider({ children }: { children: ReactNode }) {
  // Server snapshot is Hebrew (matches the static HTML); on the client the
  // stored/browser language takes over right after hydration.
  const uiLang = useSyncExternalStore(subscribe, detectUiLang, () => "he" as Lang);
  const t = DICT[uiLang];

  useEffect(() => {
    document.documentElement.lang = SPEECH_LANG[uiLang];
    document.documentElement.dir = isRtl(uiLang) ? "rtl" : "ltr";
    document.title = `${t.siteName} — ${t.tagline}`;
  }, [uiLang, t]);

  function setUiLang(lang: Lang) {
    window.localStorage.setItem(STORAGE_KEY, lang);
    window.dispatchEvent(new Event(EVENT));
  }

  return (
    <UiLangContext.Provider value={{ uiLang, setUiLang, t }}>
      {children}
    </UiLangContext.Provider>
  );
}

export function useUiLang(): UiLangValue {
  return useContext(UiLangContext);
}
