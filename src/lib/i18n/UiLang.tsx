"use client";

import {
  createContext,
  useContext,
  useEffect,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { DICT, type Dict } from "@/lib/i18n/dict";
import {
  DEFAULT_UI_LANG,
  UI_LANG_STORAGE_KEY,
  resolveUiLang,
} from "@/lib/language-preference";
import { SPEECH_LANG, isRtl, type Lang } from "@/lib/types";

const STORAGE_KEY = UI_LANG_STORAGE_KEY;
const EVENT = "sipurei-dod:ui-lang";

/**
 * A stored manual choice wins; a first visit opens in the browser's
 * configured language (interface + native), no banner.
 */
function detectUiLang(): Lang {
  return resolveUiLang(
    window.localStorage.getItem(STORAGE_KEY),
    window.navigator.languages ?? [window.navigator.language],
  );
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
  uiLang: DEFAULT_UI_LANG,
  setUiLang: () => {},
  t: DICT[DEFAULT_UI_LANG],
});

export function UiLangProvider({ children }: { children: ReactNode }) {
  // Server snapshot is English (matches the static HTML); on the client
  // the stored choice, or the browser language, takes over after hydration.
  const uiLang = useSyncExternalStore(
    subscribe,
    detectUiLang,
    () => DEFAULT_UI_LANG,
  );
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
