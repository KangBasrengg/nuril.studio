"use client";

import { useRef, useEffect } from "react";
import Image from "next/image";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useContent } from "@/i18n/LanguageProvider";

gsap.registerPlugin(ScrollTrigger);

export default function About() {
  const { about, siteConfig, services, servicesSection } = useContent();
  const sectionRef = useRef<HTMLElement>(null);
  const triggerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  const labelWords = about.sectionLabel.split(" ");
  const leftWord = labelWords[0] || about.sectionLabel;
  const rightWord = labelWords.slice(1).join(" ") || "";

  // Lazy play/pause background video only when #about enters viewport (saves CPU & bandwidth)
  useEffect(() => {
    const videoEl = videoRef.current;
    const sectionEl = sectionRef.current;
    if (!videoEl || !sectionEl) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReducedMotion) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          videoEl.play().catch(() => {
            // Autoplay blocked by browser policy; poster remains visible
          });
        } else {
          videoEl.pause();
        }
      },
      { rootMargin: "300px 0px" }
    );

    observer.observe(sectionEl);
    return () => observer.disconnect();
  }, []);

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

    // Phones: the same opening, tied to normal scrolling instead of a pinned screen.
    // It ends before the section reaches the top, so "#about" links land on it fully open.
    mm.add("(max-width: 767.98px)", () => {
      const ctx = gsap.context(() => {
        gsap
          .timeline({
            defaults: { ease: "none" },
            scrollTrigger: {
              trigger: triggerRef.current,
              start: "top 65%",
              end: "top 5%",
              scrub: 0.4,
            },
          })
          .fromTo(
            "[data-about-card]",
            { clipPath: "inset(10% 26% 48% 26% round 20px)" },
            { clipPath: "inset(0% 0% 0% 0% round 20px)", duration: 0.7 },
            0
          )
          .to(
            "[data-about-split-left]",
            { xPercent: -80, opacity: 0, duration: 0.5 },
            0
          )
          .to(
            "[data-about-split-right]",
            { xPercent: 80, opacity: 0, duration: 0.5 },
            0
          )
          .fromTo(
            "[data-about-inner-fade]",
            { y: 18, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              stagger: 0.1,
              duration: 0.35,
              ease: "power2.out",
            },
            0.4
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
        {/* Full-bleed Monochrome Starry Night background */}
        <div className="absolute inset-0 z-0 pointer-events-none select-none">
          <Image
            src={about.backgroundImage}
            alt={about.backgroundAlt}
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

        {/* Split title overlay ("ABOUT" | "ME"): beside the expanding box on desktop, stacked over it on phones */}
        <div
          aria-hidden="true"
          className="flex motion-reduce:hidden flex-col md:flex-row items-center justify-start md:justify-center gap-1 md:gap-16 pt-[24dvh] md:pt-0 px-8 pointer-events-none select-none absolute inset-0 z-20"
        >
          <span
            data-about-split-left
            className="font-hero text-[17vw] md:text-[9vw] lg:text-[8vw] leading-[0.86] text-white uppercase drop-shadow-[0_4px_24px_rgba(0,0,0,0.9)] md:-translate-y-10"
          >
            {leftWord}
          </span>
          {rightWord && (
            <span
              data-about-split-right
              className="font-hero text-[17vw] md:text-[9vw] lg:text-[8vw] leading-[0.86] text-white uppercase drop-shadow-[0_4px_24px_rgba(0,0,0,0.9)] md:translate-y-12"
            >
              {rightWord}
            </span>
          )}
        </div>

        {/* Expanding Central Video Container */}
        <div className="relative z-10 w-[min(92vw,1220px)] mx-auto px-2 sm:px-4">
          <div
            data-about-card
            className="relative min-h-[540px] md:min-h-[78vh] w-full rounded-[20px] border border-white/15 bg-[#0A0A0A] overflow-hidden flex flex-col justify-between p-6 sm:p-10 md:p-12 lg:p-14"
          >
            {/* Background Video inside the expanding box. The near-1 opacity on phones stops
                Chrome drawing white slivers where the moving clip edge cuts the video. */}
            <video
              ref={videoRef}
              width={960}
              height={542}
              poster="/about-video-poster.jpg"
              preload="none"
              muted
              loop
              playsInline
              aria-hidden="true"
              className="pointer-events-none select-none absolute inset-0 w-full h-full object-cover object-center brightness-90 max-md:opacity-[0.999]"
            >
              <source src="/about-video.mp4" type="video/mp4" />
            </video>

            {/* Dark contrast gradient overlay so text always passes WCAG AA over video */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#0A0A0A]/80 via-[#0A0A0A]/40 to-[#0A0A0A]/92"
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
              <h2 className="font-hero text-[10vw] sm:text-5xl md:text-6xl lg:text-[4.5vw] leading-[1.02] text-white uppercase max-w-4xl">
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
