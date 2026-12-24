"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { dictionaries, siteConfig as baseSiteConfig } from "@/content";
import { langPath } from "@/lib/seo";

export type Lang = keyof typeof dictionaries;

export interface Project {
  id: number;
  title: string;
  year: string;
  image: string;
  imageAlt: string;
  link: string;
  repo: string;
  tags: string[];
  category: string;
  desc: string;
  linkNote: string;
}

const STORAGE_KEY = "nuril-lang";

interface LanguageContextValue {
  lang: Lang;
  setLang: (lang: Lang) => void;
}

const LanguageContext = createContext<LanguageContextValue>({
  lang: "en",
  setLang: () => {},
});

/** Swaps the URL without a page load, so a reload or shared link keeps the language. */
function syncUrl(lang: Lang) {
  if (window.location.pathname === langPath[lang]) return;
  window.history.replaceState(
    null,
    "",
    langPath[lang] + window.location.search + window.location.hash
  );
}

export function LanguageProvider({
  initialLang,
  children,
}: {
  initialLang: Lang;
  children: React.ReactNode;
}) {
  // The URL decides the language; on "/" a saved Indonesian choice is restored after hydration
  const [lang, setLangState] = useState<Lang>(initialLang);

  useEffect(() => {
    if (initialLang !== "en") return;
    const raf = requestAnimationFrame(() => {
      if (window.localStorage.getItem(STORAGE_KEY) !== "id") return;
      setLangState("id");
      syncUrl("id");
    });
    return () => cancelAnimationFrame(raf);
  }, [initialLang]);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = dictionaries[lang].seo.title;
  }, [lang]);

  const setLang = useCallback((next: Lang) => {
    setLangState(next);
    window.localStorage.setItem(STORAGE_KEY, next);
    syncUrl(next);
  }, []);

  const value = useMemo(() => ({ lang, setLang }), [lang, setLang]);

  return (
    <LanguageContext.Provider value={value}>
      {/* The root <html> is English for every route, so mark the content itself */}
      <div lang={lang}>{children}</div>
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}

/** Returns all site copy for the active language. */
export function useContent() {
  const { lang } = useContext(LanguageContext);
  return useMemo(() => {
    const d = dictionaries[lang];
    return {
      lang,
      siteConfig: { ...baseSiteConfig, ...d.nav },
      hero: d.hero,
      about: d.about,
      worksSection: d.worksSection,
      projects: d.projects as Project[],
      services: d.services,
      servicesSection: d.servicesSection,
      process: d.process,
      promise: d.promise,
      contactSection: d.contactSection,
      chat: d.chat,
    };
  }, [lang]);
}
