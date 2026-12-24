"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useContent } from "@/i18n/LanguageProvider";
import HeroParticles from "./HeroParticles";
import HeroOrbit from "./HeroOrbit";

gsap.registerPlugin(ScrollTrigger);

export default function Hero() {
  const { hero, siteConfig, about, services } = useContent();
  const sectionRef = useRef<HTMLElement>(null);
  const photoRef = useRef<HTMLDivElement>(null);
  const [particles, setParticles] = useState(false);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (prefersReducedMotion || !sectionRef.current) return;

    // Particle portrait only on desktop with a precise pointer
    const useParticles = window.matchMedia(
      "(min-width: 768px) and (pointer: fine)"
    ).matches;
    const particlesRaf = useParticles
      ? requestAnimationFrame(() => setParticles(true))
      : 0;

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
      const tl = gsap.timeline({
        defaults: { ease: "power2.out" },
        delay: 1.05,
        onComplete() {
          if (headlineEl) {
            gsap.set(headlineEl, {
              y: 0,
              scale: 1,
              opacity: 1,
              clearProps: "filter",
            });
          }
          if (photoEl && !useParticles) {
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
        // With particles on, the portrait's entrance is handled by HeroParticles
        .fromTo(
          useParticles ? {} : photoEl,
          {
            y: 40,
            opacity: useParticles ? 1 : 0,
          },
          {
            y: 0,
            opacity: 1,
            duration: useParticles ? 0 : 0.7,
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

    return () => {
      cancelAnimationFrame(particlesRaf);
      ctx.revert();
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      id="hero"
      className="relative isolate h-[100dvh] bg-[#F1F0EC] text-[#111111] overflow-hidden flex flex-col justify-between pt-20 md:pt-24"
    >
      {/* Upper Display Headline */}
      <div
        data-hero-headline-parallax
        className="relative z-20 max-w-[1440px] w-full mx-auto px-4 sm:px-8 md:px-12 pt-4 sm:pt-8 md:pt-10 text-center"
      >
        <h1
          data-hero-headline
          className="font-hero font-Anton text-[16.5vw] sm:text-[14vw] md:text-[13vw] lg:text-[12vw] leading-[0.84] tracking-[-0.02em] uppercase select-none"
        >
          <span className="block text-[#111111]">{hero.titleLine1}</span>{" "}
          <span className="block hero-fade-word mt-1">{hero.titleLine2}</span>
        </h1>
      </div>

      {/* Portrait Photo — PNG with transparent background, exact 981:1100 aspect ratio */}
      <div
        data-hero-photo-parallax
        className="pointer-events-none select-none absolute bottom-14 sm:bottom-0 left-1/2 -translate-x-1/2 z-10 w-[78vw] max-w-[330px] sm:w-[54vw] sm:max-w-[420px] md:max-w-[460px] lg:max-w-[490px] flex justify-center"
      >
        {particles && (
          <HeroParticles
            // Small optimised copy: particles only sample ~140px of detail
            src="/_next/image?url=%2Fhero-photo.png&w=384&q=75"
            photoRef={photoRef}
            sectionRef={sectionRef}
          />
        )}
        <div
          ref={photoRef}
          data-hero-photo
          className="relative w-full aspect-[981/1100]"
          style={{
            WebkitMaskImage:
              "linear-gradient(to bottom, black 78%, transparent 100%)",
            maskImage: "linear-gradient(to bottom, black 78%, transparent 100%)",
          }}
        >
          <Image
            src="/hero-photo.png"
            alt={siteConfig.ownerName}
            width={981}
            height={1100}
            loading="eager"
            fetchPriority="high"
            className="w-full h-full object-contain object-bottom grayscale"
            sizes="(max-width: 640px) 78vw, 490px"
          />
        </div>
      </div>

      {/* Tech stack icons orbiting the portrait */}
      <HeroOrbit photoRef={photoRef} sectionRef={sectionRef} />

      {/* Bottom Corner Metadata */}
      <div className="relative z-20 max-w-[1440px] w-full mx-auto px-4 sm:px-8 md:px-12 lg:px-16 pb-5 sm:pb-7 md:pb-10 mt-auto">
        {/* Mobile: stack vertically, centered */}
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 sm:gap-4">
          {/* Left: Owner name + scroll arrow */}
          <div data-hero-meta className="flex items-center sm:items-start sm:flex-col gap-3 sm:gap-4">
            <a
              href="#about"
              data-cursor-hover
              aria-label={about.sectionLabel}
              className="w-10 h-10 sm:w-11 sm:h-11 rounded-full border border-black/50 text-[#111111] flex items-center justify-center shrink-0 hover:bg-[#111111] hover:text-[#F1F0EC] hover:border-[#111111] transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111111]"
            >
              <svg
                width="14"
                height="14"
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
            <p className="text-[9px] sm:text-[11px] uppercase tracking-[0.2em] sm:tracking-[0.24em] text-[#525252]">
              {siteConfig.ownerName}
            </p>
          </div>

          {/* Right: Tagline + disciplines */}
          <div data-hero-meta className="text-left sm:text-right flex flex-col items-start sm:items-end gap-1.5 sm:gap-3">
            <p className="text-[9px] sm:text-xs uppercase tracking-[0.16em] sm:tracking-[0.2em] text-[#111111] font-medium max-w-[260px] leading-relaxed">
              {hero.subtitle}
            </p>
            <ul className="hidden sm:flex flex-col items-end gap-0.5 text-[10px] uppercase tracking-[0.22em] text-[#525252]">
              {services.map((service, i) => (
                <li key={i}>{service.title}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
