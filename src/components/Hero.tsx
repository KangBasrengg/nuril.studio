"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { hero, siteConfig, about, services } from "@/content";

gsap.registerPlugin(ScrollTrigger);

export default function Hero() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (prefersReducedMotion || !sectionRef.current) return;

    const section = sectionRef.current;
    const headlineEl = section.querySelector(
      "[data-hero-headline]"
    ) as HTMLElement | null;
    const headlineParallaxEl = section.querySelector(
      "[data-hero-headline-parallax]"
    ) as HTMLElement | null;
    const photoEl = section.querySelector(
      "[data-hero-photo]"
    ) as HTMLElement | null;
    const photoParallaxEl = section.querySelector(
      "[data-hero-photo-parallax]"
    ) as HTMLElement | null;
    const metaEls = section.querySelectorAll("[data-hero-meta]");

    const ctx = gsap.context(() => {
      // 1. One-shot initial entrance on INNER wrappers
      const tl = gsap.timeline({
        defaults: { ease: "power2.out" },
        delay: 1.05,
        onComplete() {
          // After entrance finishes, force the final state as inline styles
          // so ScrollTrigger scrub on OUTER wrappers can never override these
          if (headlineEl) {
            gsap.set(headlineEl, {
              y: 0,
              scale: 1,
              opacity: 1,
              clearProps: "filter",
            });
          }
          if (photoEl) {
            gsap.set(photoEl, { y: 0, opacity: 1 });
          }
          metaEls.forEach((el) => {
            gsap.set(el, { y: 0, opacity: 1 });
          });
        },
      });

      tl.fromTo(
        headlineEl,
        {
          y: 22,
          scale: 1.04,
          opacity: 0,
          filter: "blur(10px)",
        },
        {
          y: 0,
          scale: 1,
          opacity: 1,
          filter: "blur(0px)",
          duration: 0.75,
          clearProps: "filter",
        }
      )
        .fromTo(
          photoEl,
          {
            y: 40,
            opacity: 0,
          },
          {
            y: 0,
            opacity: 1,
            duration: 0.7,
          },
          "-=0.45"
        )
        .fromTo(
          metaEls,
          {
            y: 16,
            opacity: 0,
          },
          {
            y: 0,
            opacity: 1,
            stagger: 0.08,
            duration: 0.55,
          },
          "-=0.4"
        );

      // 2. Scroll parallax on OUTER wrappers only — these never touch inner element opacity
      gsap.fromTo(
        photoParallaxEl,
        { yPercent: 0 },
        {
          yPercent: 10,
          ease: "none",
          immediateRender: false,
          scrollTrigger: {
            trigger: section,
            start: "top top",
            end: "bottom top",
            scrub: true,
          },
        }
      );

      gsap.fromTo(
        headlineParallaxEl,
        { yPercent: 0 },
        {
          yPercent: -10,
          ease: "none",
          immediateRender: false,
          scrollTrigger: {
            trigger: section,
            start: "10% top",
            end: "bottom top",
            scrub: true,
          },
        }
      );
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="hero"
      className="relative isolate min-h-[100dvh] bg-[#F1F0EC] text-[#111111] overflow-hidden flex flex-col justify-between pt-20 md:pt-24"
    >
      {/* Upper Display Headline: outer parallax wrapper + inner reveal target */}
      <div
        data-hero-headline-parallax
        className="relative max-w-[1440px] w-full mx-auto px-4 sm:px-8 md:px-12 pt-4 sm:pt-8 md:pt-10 text-center"
      >
        <h1
          data-hero-headline
          className="font-hero font-Anton text-[16.5vw] sm:text-[14vw] md:text-[13vw] lg:text-[12vw] leading-[0.84] tracking-[-0.02em] uppercase select-none"
        >
          <span className="block text-[#111111]">{hero.titleLine1}</span>
          <span className="block hero-fade-word mt-1">{hero.titleLine2}</span>
        </h1>
      </div>

      {/* Backlit Silhouette Portrait: mix-blend-multiply sits directly on the z-10 stacking node so pure white blends 100% into #F1F0EC & behind text */}
      <div
        data-hero-photo-parallax
        className="pointer-events-none select-none absolute bottom-0 left-1/2 -translate-x-1/2 z-10 mix-blend-multiply w-[85vw] max-w-[540px] sm:max-w-[580px] md:max-w-[620px] flex justify-center"
      >
        <div
          data-hero-photo
          className="relative w-full aspect-[1024/820]"
          style={{
            WebkitMaskImage:
              "linear-gradient(to bottom, black 78%, transparent 100%)",
            maskImage: "linear-gradient(to bottom, black 78%, transparent 100%)",
          }}
        >
          <Image
            src={hero.photo}
            alt={siteConfig.ownerName}
            width={1024}
            height={820}
            loading="eager"
            fetchPriority="high"
            className="w-full h-full object-contain object-bottom grayscale"
            sizes="(max-width: 640px) 85vw, 620px"
          />
        </div>
      </div>

      {/* Bottom Corner Metadata + Scroll Indicator matching reference video */}
      <div className="relative z-20 max-w-[1440px] w-full mx-auto px-5 sm:px-8 md:px-12 lg:px-16 pb-7 md:pb-10 flex items-end justify-between gap-4 mt-auto">
        {/* Bottom Left: Owner badge + circular scroll arrow */}
        <div data-hero-meta className="flex flex-col items-start gap-4">
          <p className="text-[10px] sm:text-[11px] uppercase tracking-[0.24em] text-[#525252] max-w-[160px] sm:max-w-none">
            {siteConfig.ownerName}
          </p>
          <a
            href="#about"
            data-cursor-hover
            aria-label={about.sectionLabel}
            className="w-11 h-11 rounded-full border border-black/50 text-[#111111] flex items-center justify-center hover:bg-[#111111] hover:text-[#F1F0EC] hover:border-[#111111] transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111111]"
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              aria-hidden="true"
            >
              <path d="M7 7l10 10" />
              <path d="M17 7v10H7" />
            </svg>
          </a>
        </div>

        {/* Bottom Right: Tagline + vertical discipline list */}
        <div data-hero-meta className="text-right flex flex-col items-end gap-3">
          <p className="text-[10px] sm:text-xs uppercase tracking-[0.2em] text-[#111111] font-medium max-w-[200px] sm:max-w-[260px] leading-relaxed">
            {hero.subtitle}
          </p>
          <ul className="hidden sm:flex flex-col items-end gap-0.5 text-[10px] uppercase tracking-[0.22em] text-[#525252]">
            {services.map((service, i) => (
              <li key={i}>{service.title}</li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
