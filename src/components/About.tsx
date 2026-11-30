"use client";

import { useRef, useEffect } from "react";
import Image from "next/image";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { about, siteConfig, services, servicesSection } from "@/content";

gsap.registerPlugin(ScrollTrigger);

export default function About() {
  const sectionRef = useRef<HTMLElement>(null);
  const triggerRef = useRef<HTMLDivElement>(null);

  const labelWords = about.sectionLabel.split(" ");
  const leftWord = labelWords[0] || about.sectionLabel;
  const rightWord = labelWords.slice(1).join(" ") || "";

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (prefersReducedMotion || !sectionRef.current || !triggerRef.current) {
      return;
    }

    const mm = gsap.matchMedia();

    mm.add("(min-width: 768px)", () => {
      const ctx = gsap.context(() => {
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: triggerRef.current,
            start: "top top",
            end: "+=115%",
            pin: true,
            scrub: 0.7,
            anticipatePin: 1,
          },
        });

        // Stage 1: Split ABOUT / ME apart while dark spotlight frame expands open
        tl.fromTo(
          "[data-about-card]",
          {
            clipPath: "inset(10% 35% 10% 35% round 20px)",
          },
          {
            clipPath: "inset(0% 0% 0% 0% round 22px)",
            ease: "none",
            duration: 0.65,
          },
          0
        )
          .to(
            "[data-about-split-left]",
            {
              xPercent: -95,
              opacity: 0,
              ease: "none",
              duration: 0.5,
            },
            0
          )
          .to(
            "[data-about-split-right]",
            {
              xPercent: 95,
              opacity: 0,
              ease: "none",
              duration: 0.5,
            },
            0
          )
          // Stage 2: Reveal editorial header, role statement & bottom bar inside spotlight box
          .fromTo(
            "[data-about-inner-fade]",
            {
              y: 22,
              opacity: 0,
            },
            {
              y: 0,
              opacity: 1,
              stagger: 0.08,
              duration: 0.35,
              ease: "power2.out",
            },
            0.35
          );
      }, sectionRef);

      return () => ctx.revert();
    });

    return () => mm.revert();
  }, []);

  return (
    <section ref={sectionRef} id="about" className="relative bg-[#0A0A0A] text-white">
      <div
        ref={triggerRef}
        className="relative min-h-[100dvh] w-full overflow-hidden flex items-center justify-center py-16 md:py-0"
      >
        {/* Full-bleed Monochrome Starry Night background matching video */}
        <div className="absolute inset-0 z-0 pointer-events-none select-none">
          <Image
            src="/about-photo.jpg"
            alt="About background portrait"
            fill
            loading="lazy"
            className="object-cover grayscale contrast-125 opacity-60 md:opacity-75"
            sizes="100vw"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-b from-[#0A0A0A]/55 via-[#0A0A0A]/25 to-[#0A0A0A]/75"
          />
        </div>

        {/* Desktop Split Title Overlay ("ABOUT" | "ME") flanking expanding dark box */}
        <div
          aria-hidden="true"
          className="hidden md:flex pointer-events-none select-none absolute inset-0 z-20 items-center justify-center gap-16 px-8"
        >
          <span
            data-about-split-left
            className="font-hero text-[9vw] lg:text-[8vw] leading-[0.86] text-white uppercase drop-shadow-[0_4px_24px_rgba(0,0,0,0.9)] -translate-y-10"
          >
            {leftWord}
          </span>
          {rightWord && (
            <span
              data-about-split-right
              className="font-hero text-[9vw] lg:text-[8vw] leading-[0.86] text-white uppercase drop-shadow-[0_4px_24px_rgba(0,0,0,0.9)] translate-y-12"
            >
              {rightWord}
            </span>
          )}
        </div>

        {/* Expanding Central Dark Spotlight Container */}
        <div className="relative z-10 w-[min(92vw,1220px)] mx-auto px-2 sm:px-4">
          <div
            data-about-card
            className="relative min-h-[540px] md:min-h-[78vh] w-full rounded-[20px] border border-white/15 bg-[#0A0A0A]/92 overflow-hidden flex flex-col justify-between p-6 sm:p-10 md:p-12 lg:p-14"
          >
            {/* Volumetric Spotlight Cone & Silhouette SVG (Matches video 00:05-00:07) */}
            <svg
              aria-hidden="true"
              viewBox="0 0 1200 700"
              className="pointer-events-none select-none absolute inset-0 w-full h-full object-cover opacity-80"
              preserveAspectRatio="xMidYMid slice"
            >
              <defs>
                <linearGradient id="spotlight-beam" x1="0.72" y1="0" x2="0.44" y2="0.92">
                  <stop offset="0%" stopColor="#ffffff" stopOpacity="0.42" />
                  <stop offset="45%" stopColor="#ffffff" stopOpacity="0.18" />
                  <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
                </linearGradient>
                <radialGradient id="spotlight-floor" cx="0.48" cy="0.52" r="0.35">
                  <stop offset="0%" stopColor="#ffffff" stopOpacity="0.22" />
                  <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
                </radialGradient>
                <filter id="soft-blur" x="-30%" y="-30%" width="160%" height="160%">
                  <feGaussianBlur stdDeviation="24" />
                </filter>
              </defs>
              {/* Diagonal cone from upper-right */}
              <polygon
                points="690,0 850,0 590,620 270,560"
                fill="url(#spotlight-beam)"
                filter="url(#soft-blur)"
              />
              <ellipse cx="530" cy="400" rx="220" ry="180" fill="url(#spotlight-floor)" />
              {/* Minimal luminous silhouette emblem suspended in light */}
              <g
                transform="translate(565, 290) rotate(-18)"
                fill="#ffffff"
                opacity="0.92"
              >
                <circle cx="0" cy="-34" r="14" />
                <path d="M-12,-14 C-14,-22 14,-22 12,-14 L18,28 L6,30 L3,4 L-3,4 L-6,30 L-18,28 Z" />
                <path d="M10,-8 L30,-22 L36,-15 L14,4 Z" />
                <path d="M-10,-8 L-28,8 L-22,15 L-6,0 Z" />
                <path d="M-11,26 L-15,64 L-3,64 L0,32 L5,64 L16,64 L12,26 Z" />
              </g>
            </svg>

            {/* Dark contrast gradient overlay so text always passes WCAG AA over spotlight */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#0A0A0A]/80 via-[#0A0A0A]/30 to-[#0A0A0A]/92"
            />

            {/* Top Bar Inside Spotlight Box */}
            <div
              data-about-inner-fade
              className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-6 border-b border-white/10"
            >
              <p className="text-xs sm:text-sm font-medium uppercase tracking-[0.14em] text-neutral-100 max-w-md">
                {about.tagline}
              </p>
              <span className="text-[11px] uppercase tracking-[0.26em] text-neutral-300">
                {about.sectionLabel} / {siteConfig.brand}
              </span>
            </div>

            {/* Center Role Headline */}
            <div data-about-inner-fade className="relative z-10 my-10 md:my-auto py-4">
              <h2 className="font-hero text-[10vw] sm:text-5xl md:text-6xl lg:text-[4.5vw] leading-[0.88] text-white uppercase max-w-4xl">
                {about.role}
              </h2>
            </div>

            {/* Bottom Content Bar: Description Left + Action Pills Right (Matches video 00:07) */}
            <div
              data-about-inner-fade
              className="relative z-10 pt-6 border-t border-white/15 flex flex-col lg:flex-row lg:items-end justify-between gap-6"
            >
              <div className="max-w-2xl">
                <p className="text-[11px] uppercase tracking-[0.24em] text-neutral-400 mb-3">
                  {services.map((s) => s.title).join("  •  ")}
                </p>
                <p className="text-sm sm:text-base text-neutral-200 leading-[1.75]">
                  {about.description}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <a
                  href={`mailto:${siteConfig.email}`}
                  data-cursor-hover
                  className="min-h-[44px] inline-flex items-center justify-center px-6 py-2.5 rounded-full bg-white text-[#0A0A0A] text-xs font-semibold uppercase tracking-[0.18em] hover:bg-neutral-200 transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#0A0A0A]"
                >
                  {siteConfig.ctaLabel}
                </a>
                <a
                  href="#services"
                  data-cursor-hover
                  className="min-h-[44px] inline-flex items-center justify-center px-6 py-2.5 rounded-full border border-white/45 text-white text-xs font-medium uppercase tracking-[0.18em] hover:border-white hover:bg-white hover:text-[#0A0A0A] transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                  {servicesSection.title}
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
