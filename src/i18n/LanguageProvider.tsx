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

export type Lang = keyof typeof dictionaries;

export interface Project {
  id: number;
  title: string;
  year: string;
  image: string;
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

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  // English is the default; a saved choice is restored after hydration
  const [lang, setLangState] = useState<Lang>("en");

  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved === "id" || saved === "en") setLangState(saved);
    });
    return () => cancelAnimationFrame(raf);
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const setLang = useCallback((next: Lang) => {
    setLangState(next);
    window.localStorage.setItem(STORAGE_KEY, next);
  }, []);

  const value = useMemo(() => ({ lang, setLang }), [lang, setLang]);

  return (
    <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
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
      contactSection: d.contactSection,
      chat: d.chat,
    };
  }, [lang]);
}
