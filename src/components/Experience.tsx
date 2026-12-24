"use client";

import { useRef, useEffect, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useContent } from "@/i18n/LanguageProvider";

gsap.registerPlugin(ScrollTrigger);

export default function Experience() {
  const { about } = useContent();
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const watermarkRef = useRef<HTMLDivElement>(null);
  const stRef = useRef<ScrollTrigger | null>(null);
  const [activeSlide, setActiveSlide] = useState(0);
  const [progress, setProgress] = useState(0);

  const slides = [
    {
      kind: "intro" as const,
      tab: about.timelineTitle,
      eyebrow: about.sectionLabel,
      title: about.timelineTitle,
      desc: about.tagline,
      meta: about.role,
    },
    ...about.timeline.map((item, idx) => ({
      kind: "item" as const,
      tab: item.tab,
      eyebrow: item.year,
      title: item.title,
      desc: item.desc,
      meta: `${String(idx + 1).padStart(2, "0")} / ${String(
        about.timeline.length
      ).padStart(2, "0")}`,
    })),
  ];

  const totalSlides = slides.length;

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (
      prefersReducedMotion ||
      !sectionRef.current ||
      !trackRef.current ||
      !watermarkRef.current
    ) {
      return;
    }

    const mm = gsap.matchMedia();

    mm.add("(min-width: 768px)", () => {
      const ctx = gsap.context(() => {
        const trackEl = trackRef.current!;
        const watermarkEl = watermarkRef.current!;

        const getScrollDistance = () =>
          Math.max(1, trackEl.scrollWidth - window.innerWidth);

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top top",
            end: () => `+=${getScrollDistance()}`,
            pin: true,
            scrub: 0.65,
            invalidateOnRefresh: true,
            anticipatePin: 1,
            onUpdate: (self) => {
              setProgress(self.progress);
              const idx = Math.min(
                totalSlides - 1,
                Math.round(self.progress * (totalSlides - 1))
              );
              setActiveSlide(idx);
            },
          },
        });

        stRef.current = tl.scrollTrigger || null;

        tl.to(
          trackEl,
          {
            x: () => -getScrollDistance(),
            ease: "none",
          },
          0
        ).to(
          watermarkEl,
          {
            x: () => -(getScrollDistance() * 0.45),
            ease: "none",
          },
          0
        );
      }, sectionRef);

      return () => {
        stRef.current = null;
        ctx.revert();
      };
    });

    return () => mm.revert();
  }, [totalSlides]);

  const jumpToSlide = (idx: number) => {
    const st = stRef.current;
    if (!st || totalSlides <= 1) return;
    const targetProgress = idx / (totalSlides - 1);
    const targetScroll = st.start + (st.end - st.start) * targetProgress;
    window.scrollTo({ top: targetScroll, behavior: "smooth" });
  };

  const activeTitle = slides[activeSlide]?.title ?? about.timelineTitle;

  return (
    <section
      ref={sectionRef}
      id="experience"
      className="relative bg-[#0A0A0A] text-white border-t border-white/10 overflow-hidden"
    >
      {/* DESKTOP: Pinned Horizontal Parallax Experience Stage (Matches video 00:08-00:11) */}
      <div className="hidden md:flex md:motion-reduce:hidden flex-col justify-between h-[100dvh] w-full relative overflow-hidden">
        {/* Top HUD Bar: Active slide indicator left + Progress track right */}
        <div className="relative z-20 max-w-[1440px] w-full mx-auto px-10 lg:px-16 pt-24 pb-4 flex items-center justify-between border-b border-white/10">
          <div className="flex items-center gap-3">
            <span className="text-[11px] uppercase tracking-[0.26em] text-neutral-300 font-medium">
              {activeTitle}
            </span>
          </div>

          <div className="flex items-center gap-4">
            <span className="text-[11px] tabular-nums uppercase tracking-[0.24em] text-neutral-400">
              {String(activeSlide + 1).padStart(2, "0")} /{" "}
              {String(totalSlides).padStart(2, "0")}
            </span>
            <div
              className="w-36 h-[2px] bg-white/15 overflow-hidden"
              aria-hidden="true"
            >
              <div
                className="h-full bg-white transition-[width] duration-75"
                style={{ width: `${Math.max(8, progress * 100)}%` }}
              />
            </div>
          </div>
        </div>

        {/* Parallax Giant Semi-Transparent Ghost Watermark Background Text */}
        <div
          aria-hidden="true"
          className="pointer-events-none select-none absolute inset-0 flex items-center overflow-hidden z-0"
        >
          <div
            ref={watermarkRef}
            className="flex items-center gap-24 whitespace-nowrap pl-16 will-change-transform"
          >
            <span className="font-hero text-[18vw] leading-none uppercase text-white/[0.05]">
              {about.role}
            </span>
            {about.timeline.map((item, i) => (
              <span
                key={i}
                className="font-hero text-[18vw] leading-none uppercase text-white/[0.05]"
              >
                {item.year} • {item.title}
              </span>
            ))}
          </div>
        </div>

        {/* Foreground Horizontal Slides */}
        <div className="relative z-10 flex-1 flex items-center overflow-hidden">
          <div
            ref={trackRef}
            className="flex items-center will-change-transform"
            style={{ width: `${totalSlides * 82}vw` }}
          >
            {slides.map((slide, idx) => {
              const Heading = slide.kind === "intro" ? "h2" : "h3";
              return (
              <div
                key={idx}
                className="w-[82vw] shrink-0 px-12 lg:px-20 flex flex-col justify-center"
              >
                <div className="max-w-4xl">
                  <div className="flex items-center gap-4 mb-5">
                    <span className="inline-flex items-center px-3.5 py-1 rounded-full border border-white/25 text-[11px] uppercase tracking-[0.24em] text-neutral-200">
                      {slide.eyebrow}
                    </span>
                    <span className="text-[11px] uppercase tracking-[0.24em] text-neutral-400">
                      {slide.meta}
                    </span>
                  </div>

                  <Heading className="font-hero text-[7vw] lg:text-[5.5vw] leading-[1.02] uppercase text-white mb-6">
                    {slide.title}
                  </Heading>

                  <p className="text-base lg:text-xl text-neutral-300 leading-relaxed max-w-2xl mb-8">
                    {slide.desc}
                  </p>

                  <div className="h-[1px] w-full max-w-2xl bg-white/15" />
                </div>
              </div>
              );
            })}
          </div>
        </div>

        {/* Bottom Pill Filter Switcher (Interactive jump per milestone, matching video 00:09-00:11) */}
        <div className="relative z-20 max-w-[1440px] w-full mx-auto px-10 lg:px-16 pb-9 flex items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label={about.timelineTitle}>
            {slides.map((slide, idx) => {
              const isSelected = activeSlide === idx;
              return (
                <button
                  key={idx}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => jumpToSlide(idx)}
                  className={`min-h-[44px] px-4 py-2 rounded-full text-[11px] uppercase tracking-[0.2em] border transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${
                    isSelected
                      ? "bg-white text-[#0A0A0A] border-white font-semibold"
                      : "border-white/40 text-neutral-300 hover:border-white hover:text-white"
                  }`}
                >
                  {slide.tab}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* MOBILE (< md) and reduced motion: Clean Reflowed Vertical Timeline (No cramped horizontal pinning) */}
      <div className="md:hidden md:motion-reduce:block max-w-5xl mx-auto py-20 px-5 sm:px-8">
        <p className="text-[11px] uppercase tracking-[0.28em] text-neutral-400 mb-3">
          {about.sectionLabel}
        </p>
        <h2 className="font-hero text-[13vw] md:text-7xl leading-[1.02] text-white uppercase mb-10">
          {about.timelineTitle}
        </h2>

        <div className="border-l border-white/20 pl-6 space-y-10">
          {about.timeline.map((item, i) => (
            <div key={i} className="relative">
              <span
                aria-hidden="true"
                className="absolute -left-[29px] top-1.5 w-2.5 h-2.5 rounded-full bg-white"
              />
              <span className="inline-block text-[11px] uppercase tracking-[0.24em] text-neutral-400 mb-2">
                {item.year}
              </span>
              <h3 className="font-hero text-3xl text-white uppercase mb-2">
                {item.title}
              </h3>
              <p className="text-sm text-neutral-300 leading-relaxed">
                {item.desc}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
