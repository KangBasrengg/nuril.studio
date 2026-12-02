"use client";

import { useState, useEffect, useRef } from "react";
import { gsap } from "gsap";
import { useContent, useLanguage, type Lang } from "@/i18n/LanguageProvider";
import { languages } from "@/content";
import { GithubIcon, InstagramIcon, LinkedInIcon } from "./icons";

export default function Navbar() {
  const { siteConfig } = useContent();
  const { lang, setLang } = useLanguage();
  const [scrolled, setScrolled] = useState(false);
  const [onDarkSection, setOnDarkSection] = useState(false);
  const [activeHref, setActiveHref] = useState("#hero");
  const [menuOpen, setMenuOpen] = useState(false);
  const navRef = useRef<HTMLElement>(null);
  const menuBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const checkSurfaceAndActive = () => {
      const y = window.scrollY;
      setScrolled(y > 24);

      const probeY = 42;
      const sectionIds = ["hero", "about", "experience", "works", "services", "contact"];
      const darkIds = new Set(["about", "experience", "contact"]);

      let currentId = "hero";
      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= probeY && rect.bottom > probeY) {
          currentId = id;
          break;
        }
      }

      setOnDarkSection(darkIds.has(currentId));
      if (currentId === "experience") {
        setActiveHref("#about");
      } else {
        setActiveHref(`#${currentId}`);
      }
    };

    checkSurfaceAndActive();
    window.addEventListener("scroll", checkSurfaceAndActive, { passive: true });
    window.addEventListener("resize", checkSurfaceAndActive, { passive: true });
    return () => {
      window.removeEventListener("scroll", checkSurfaceAndActive);
      window.removeEventListener("resize", checkSurfaceAndActive);
    };
  }, []);

  // Lock body scroll when mobile menu is open
  useEffect(() => {
    if (menuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReducedMotion || !navRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from(navRef.current, {
        y: -28,
        opacity: 0,
        duration: 0.6,
        ease: "power2.out",
        delay: 1.25,
      });
    }, navRef);

    return () => ctx.revert();
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenuOpen(false);
        menuBtnRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  const langSwitch = (variant: "desktop" | "mobile") => {
    const dark = onDarkSection || (variant === "mobile" && menuOpen);
    return (
      <div
        role="group"
        aria-label={siteConfig.languageLabel}
        className={`inline-flex items-center p-1 rounded-full border transition-colors duration-300 ${
          dark ? "border-white/40" : "border-black/50"
        } ${variant === "desktop" ? "h-11" : "h-[44px]"}`}
      >
        {languages.map((l) => {
          const active = lang === l.code;
          return (
            <button
              key={l.code}
              type="button"
              aria-pressed={active}
              onClick={() => setLang(l.code as Lang)}
              className={`h-full min-w-[36px] px-2.5 rounded-full text-[10px] font-semibold tracking-[0.16em] transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-current ${
                active
                  ? dark
                    ? "bg-white text-[#0A0A0A]"
                    : "bg-[#111111] text-[#F1F0EC]"
                  : dark
                    ? "text-neutral-300 hover:text-white"
                    : "text-[#404040] hover:text-[#111111]"
              }`}
            >
              {l.label}
            </button>
          );
        })}
      </div>
    );
  };

  const textTone = onDarkSection || menuOpen ? "text-white" : "text-[#111111]";
  const bgTone = scrolled
    ? onDarkSection
      ? "bg-[#0A0A0A]/90 border-white/10"
      : "bg-[#F1F0EC]/90 border-black/10"
    : "bg-transparent border-transparent";

  return (
    <header className="fixed top-0 left-0 w-full z-50">
      <nav
        ref={navRef}
        aria-label="Primary navigation"
        className={`w-full border-b transition-colors duration-300 backdrop-blur-sm ${bgTone} ${textTone}`}
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 md:px-12 lg:px-16 flex items-center justify-between h-14 sm:h-16 md:h-20">
          {/* Brand */}
          <a
            href="#hero"
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm md:text-base font-bold uppercase tracking-[0.14em] sm:tracking-[0.18em] py-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-current"
          >
            <span>{siteConfig.brand}</span>
            <span
              aria-hidden="true"
              className={`inline-block w-1.5 h-1.5 rounded-full ${
                onDarkSection || menuOpen ? "bg-white" : "bg-[#111111]"
              }`}
            />
          </a>

          {/* Center pill nav — desktop only */}
          <ul
            className={`hidden md:flex items-center gap-1 p-1 rounded-full border transition-colors duration-300 ${
              onDarkSection
                ? "border-white/35 bg-white/[0.04]"
                : "border-black/45 bg-white/55"
            }`}
          >
            {siteConfig.navLinks.map((link) => {
              const isActive = activeHref === link.href;
              return (
                <li key={link.href}>
                  <a
                    href={link.href}
                    className={`inline-flex items-center justify-center min-h-[40px] px-4 py-1.5 rounded-full text-[11px] font-medium uppercase tracking-[0.16em] transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-current ${
                      isActive
                        ? onDarkSection
                          ? "bg-white text-[#0A0A0A]"
                          : "bg-[#111111] text-[#F1F0EC]"
                        : onDarkSection
                          ? "text-neutral-200 hover:text-white"
                          : "text-[#404040] hover:text-[#111111]"
                    }`}
                  >
                    {link.label}
                  </a>
                </li>
              );
            })}
          </ul>

          {/* Right side — desktop only */}
          <div className="hidden md:flex items-center gap-2">
            {langSwitch("desktop")}
            <a
              href={siteConfig.instagram}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram"
              className={`w-11 h-11 rounded-full border flex items-center justify-center transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-current ${
                onDarkSection
                  ? "border-white/40 text-neutral-200 hover:border-white hover:text-white"
                  : "border-black/50 text-[#111111] hover:border-[#111111] hover:bg-[#111111] hover:text-[#F1F0EC]"
              }`}
            >
              <InstagramIcon size={15} />
            </a>

            <a
              href={siteConfig.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn"
              className={`w-11 h-11 rounded-full border flex items-center justify-center transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-current ${
                onDarkSection
                  ? "border-white/40 text-neutral-200 hover:border-white hover:text-white"
                  : "border-black/50 text-[#111111] hover:border-[#111111] hover:bg-[#111111] hover:text-[#F1F0EC]"
              }`}
            >
              <LinkedInIcon size={14} />
            </a>

            <a
              href={siteConfig.github}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={siteConfig.githubLabel}
              className={`w-11 h-11 rounded-full border flex items-center justify-center transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-current ${
                onDarkSection
                  ? "border-white/40 text-neutral-200 hover:border-white hover:text-white"
                  : "border-black/50 text-[#111111] hover:border-[#111111] hover:bg-[#111111] hover:text-[#F1F0EC]"
              }`}
            >
              <GithubIcon size={16} />
            </a>

            <a
              href={`mailto:${siteConfig.email}`}
              className={`inline-flex items-center justify-center h-11 px-5 rounded-full text-[11px] font-semibold uppercase tracking-[0.16em] transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-current ${
                onDarkSection
                  ? "bg-white text-[#0A0A0A] hover:bg-neutral-200"
                  : "bg-[#111111] text-[#F1F0EC] hover:bg-[#2a2a2a]"
              }`}
            >
              {siteConfig.ctaLabel}
            </a>
          </div>

          {/* Mobile: language switch + menu toggle */}
          <div className="md:hidden relative z-[60] flex items-center gap-2">
          {langSwitch("mobile")}
          <button
            ref={menuBtnRef}
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            className={`min-w-[44px] min-h-[44px] px-3 rounded-full border inline-flex items-center justify-center gap-2 text-[11px] font-medium uppercase tracking-[0.18em] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-current transition-colors duration-200 ${
              menuOpen
                ? "border-white/45 text-white"
                : onDarkSection
                  ? "border-white/40 text-white"
                  : "border-black/50 text-[#111111]"
            }`}
            aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={menuOpen}
          >
            <span>{menuOpen ? siteConfig.closeLabel : siteConfig.menuLabel}</span>
          </button>
          </div>
        </div>
      </nav>

      {/* Mobile Fullscreen Navigation Drawer — z-[55] between button z-[60] and content */}
      <div
        className={`md:hidden fixed inset-0 z-[55] bg-[#0A0A0A] text-white flex flex-col items-center justify-center transition-all duration-300 ease-out ${
          menuOpen
            ? "opacity-100 pointer-events-auto"
            : "opacity-0 pointer-events-none"
        }`}
        aria-hidden={!menuOpen}
      >
        <nav className="flex flex-col items-center gap-5 w-full px-8">
          {siteConfig.navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              tabIndex={menuOpen ? 0 : -1}
              onClick={() => setMenuOpen(false)}
              className="font-hero text-4xl sm:text-5xl text-white hover:text-neutral-400 transition-colors uppercase py-1 text-center"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex flex-col items-center gap-3 mt-10 w-full px-8 max-w-xs">
          <a
            href={`mailto:${siteConfig.email}`}
            tabIndex={menuOpen ? 0 : -1}
            onClick={() => setMenuOpen(false)}
            className="w-full min-h-[48px] flex items-center justify-center px-8 py-3 bg-white text-[#0A0A0A] text-xs font-semibold uppercase tracking-[0.2em] rounded-full"
          >
            {siteConfig.ctaLabel}
          </a>
          <a
            href={siteConfig.github}
            target="_blank"
            rel="noopener noreferrer"
            tabIndex={menuOpen ? 0 : -1}
            onClick={() => setMenuOpen(false)}
            className="w-full min-h-[48px] flex items-center justify-center gap-2 px-8 py-3 border border-white/30 text-white text-xs uppercase tracking-[0.2em] rounded-full"
          >
            <GithubIcon size={15} />
            {siteConfig.githubLabel}
          </a>
        </div>
      </div>
    </header>
  );
}
