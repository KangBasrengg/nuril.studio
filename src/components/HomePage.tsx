"use client";

import { useState, useCallback } from "react";
import { useLenis } from "@/hooks/useLenis";
import Preloader from "@/components/Preloader";
import CustomCursor from "@/components/CustomCursor";
import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import About from "@/components/About";
import Experience from "@/components/Experience";
import Works from "@/components/Works";
import Services from "@/components/Services";
import Process from "@/components/Process";
import PromiseStatement from "@/components/PromiseStatement";
import Footer from "@/components/Footer";
import ChatWidget from "@/components/ChatWidget";
import { LanguageProvider, type Lang } from "@/i18n/LanguageProvider";

export default function HomePage({ lang }: { lang: Lang }) {
  const [preloaderDone, setPreloaderDone] = useState(false);

  // Initialize Lenis once at root page level
  useLenis();

  const handlePreloaderComplete = useCallback(() => {
    setPreloaderDone(true);
  }, []);

  return (
    <LanguageProvider initialLang={lang}>
    <div className="min-h-screen bg-[#F1F0EC] text-[#111111]">
      {!preloaderDone && <Preloader onComplete={handlePreloaderComplete} />}
      <CustomCursor />
      <Navbar />
      <main>
        <Hero />
        <About />
        <Experience />
        <Works />
        <Services />
        <Process />
        <PromiseStatement />
      </main>
      <Footer />
      <ChatWidget />
    </div>
    </LanguageProvider>
  );
}
