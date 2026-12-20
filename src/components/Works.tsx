"use client";

import { useRef, useEffect, useState, useCallback } from "react";
import Image from "next/image";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useContent } from "@/i18n/LanguageProvider";
import CurvedStripCanvas from "./CurvedStripCanvas";
import { GithubIcon } from "./icons";

gsap.registerPlugin(ScrollTrigger);

export default function Works() {
  const { projects, worksSection } = useContent();
  const sectionRef = useRef<HTMLElement>(null);
  const count = projects.length;

  const [viewMode, setViewMode] = useState<"strip" | "orbit">("strip");
  const [activeIndex, setActiveIndex] = useState(0);
  const [virtualPos, setVirtualPos] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [webglFailed, setWebglFailed] = useState(false);
  const handleWebglUnavailable = useCallback(() => setWebglFailed(true), []);

  const posObjRef = useRef({ pos: 0 });
  const tweenRef = useRef<gsap.core.Tween | null>(null);
  const isDraggingRef = useRef(false);
  const hasDraggedRef = useRef(false);
  const dragStartXRef = useRef(0);
  const dragStartPosRef = useRef(0);
  const dragPxPerCardRef = useRef(260);
  const wheelSnapTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(mq.matches);
    const raf = requestAnimationFrame(update);
    mq.addEventListener("change", update);
    return () => {
      cancelAnimationFrame(raf);
      mq.removeEventListener("change", update);
    };
  }, []);

  const normalizeIndex = useCallback(
    (idx: number) => {
      if (count === 0) return 0;
      return ((Math.round(idx) % count) + count) % count;
    },
    [count]
  );

  // ScrollReveal header
  useEffect(() => {
    if (reducedMotion || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from("[data-works-reveal]", {
        y: 36,
        opacity: 0,
        duration: 0.6,
        stagger: 0.1,
        ease: "power2.out",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 82%",
          toggleActions: "play none none none",
        },
      });
    }, sectionRef);

    return () => {
      tweenRef.current?.kill();
      if (wheelSnapTimerRef.current) clearTimeout(wheelSnapTimerRef.current);
      ctx.revert();
    };
  }, [reducedMotion]);

  const animateToPos = useCallback(
    (targetPos: number) => {
      if (count === 0) return;

      tweenRef.current?.kill();

      if (reducedMotion) {
        const wrapped = normalizeIndex(targetPos);
        posObjRef.current.pos = wrapped;
        setVirtualPos(wrapped);
        setActiveIndex(wrapped);
        return;
      }

      setActiveIndex(normalizeIndex(targetPos));

      tweenRef.current = gsap.to(posObjRef.current, {
        pos: targetPos,
        duration: 0.6,
        ease: "power2.out",
        onUpdate: () => {
          setVirtualPos(posObjRef.current.pos);
        },
        onComplete: () => {
          const wrapped = normalizeIndex(targetPos);
          posObjRef.current.pos = wrapped;
          setVirtualPos(wrapped);
        },
      });
    },
    [count, normalizeIndex, reducedMotion]
  );

  const stepBy = useCallback(
    (delta: number) => {
      const currentSnap = Math.round(posObjRef.current.pos);
      animateToPos(currentSnap + delta);
    },
    [animateToPos]
  );

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    tweenRef.current?.kill();
    isDraggingRef.current = true;
    hasDraggedRef.current = false;
    dragStartXRef.current = e.clientX;
    dragStartPosRef.current = posObjRef.current.pos;
    // Larger stages need a longer drag per project, so cards track the pointer
    dragPxPerCardRef.current = Math.max(260, e.currentTarget.clientWidth * 0.35);
  };

  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      if (!isDraggingRef.current) return;
      const dx = e.clientX - dragStartXRef.current;
      if (Math.abs(dx) > 6) {
        hasDraggedRef.current = true;
      }
      const nextPos = dragStartPosRef.current - dx / dragPxPerCardRef.current;
      posObjRef.current.pos = nextPos;
      setVirtualPos(nextPos);
      setActiveIndex(normalizeIndex(nextPos));
    };

    const onPointerUp = () => {
      if (!isDraggingRef.current) return;
      isDraggingRef.current = false;
      animateToPos(Math.round(posObjRef.current.pos));
      setTimeout(() => {
        hasDraggedRef.current = false;
      }, 60);
    };

    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
    window.addEventListener("pointercancel", onPointerUp);

    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointercancel", onPointerUp);
    };
  }, [animateToPos, normalizeIndex]);

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    const isHorizontalIntent =
      Math.abs(e.deltaX) > Math.abs(e.deltaY) ||
      (e.shiftKey && Math.abs(e.deltaY) > 0);
    if (!isHorizontalIntent) return;
    e.preventDefault();

    tweenRef.current?.kill();
    const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    const nextPos = posObjRef.current.pos + delta / 280;
    posObjRef.current.pos = nextPos;
    setVirtualPos(nextPos);
    setActiveIndex(normalizeIndex(nextPos));

    if (wheelSnapTimerRef.current) clearTimeout(wheelSnapTimerRef.current);
    wheelSnapTimerRef.current = setTimeout(() => {
      animateToPos(Math.round(posObjRef.current.pos));
    }, 140);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      stepBy(1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      stepBy(-1);
    }
  };

  const activeProject = projects[activeIndex] ?? projects[0];
  const hasExternalLink =
    activeProject && activeProject.link && activeProject.link !== "#";

  // All project captions are stacked in one grid cell so the block always
  // takes the height of the longest one: switching never shifts the layout.
  const renderMeta = (align: "center" | "left") => (
    <div className="grid mb-5">
      {projects.map((proj, i) => {
        const isActive = i === activeIndex;
        return (
          <div
            key={proj.id}
            aria-hidden={!isActive}
            inert={!isActive}
            className={`[grid-area:1/1] transition-[opacity,transform,filter] duration-500 ease-out ${
              isActive
                ? "opacity-100 translate-y-0 blur-0"
                : "opacity-0 translate-y-3 blur-[2px] pointer-events-none"
            }`}
          >
            <p className="text-[11px] uppercase tracking-[0.26em] text-[#525252] mb-1.5">
              {proj.category} · {proj.year}
            </p>
            <h3
              className={`font-hero text-[#111111] uppercase tracking-tight mb-2 ${
                align === "center" ? "text-3xl sm:text-4xl" : "text-4xl sm:text-5xl"
              }`}
            >
              {proj.title}
            </h3>
            <p className="text-sm text-[#525252] leading-relaxed mb-4">
              {proj.desc}
            </p>
            <div
              className={`flex flex-wrap items-center gap-1.5 ${
                align === "center" ? "justify-center" : "justify-start"
              }`}
            >
              {proj.tags.map((tag) => (
                <span
                  key={tag}
                  className="text-[10px] uppercase tracking-[0.16em] px-2.5 py-0.5 rounded-full border border-black/45 text-[#404040]"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );

  const renderActions = () => (
    <>
      {hasExternalLink ? (
        <a
          href={activeProject.link}
          target="_blank"
          rel="noopener noreferrer"
          data-cursor-hover
          className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2 rounded-full bg-[#111111] text-[#F1F0EC] text-[11px] font-medium uppercase tracking-[0.18em] hover:bg-[#2a2a2a] transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111111]"
        >
          {activeProject.link.includes("github.com") && <GithubIcon size={14} />}
          <span>{worksSection.ctaLabel}</span>
        </a>
      ) : (
        <span className="min-h-[44px] inline-flex items-center px-4 py-2 rounded-full border border-black/45 text-[#525252] text-[11px] uppercase tracking-[0.16em]">
          {activeProject.linkNote || worksSection.soonLabel}
        </span>
      )}
      {activeProject.repo && (
        <a
          href={activeProject.repo}
          target="_blank"
          rel="noopener noreferrer"
          data-cursor-hover
          aria-label={worksSection.repoLabel}
          title={worksSection.repoLabel}
          className="min-w-[44px] min-h-[44px] rounded-full border border-black/50 text-[#111111] flex items-center justify-center hover:bg-[#111111] hover:text-[#F1F0EC] transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111111]"
        >
          <GithubIcon size={16} />
        </a>
      )}
    </>
  );

  const getOffset = (index: number) => {
    let offset = index - virtualPos;
    if (count >= 2) {
      while (offset > count / 2) offset -= count;
      while (offset < -count / 2) offset += count;
    }
    return offset;
  };

  if (count === 0) {
    return (
      <section id="works" className="py-24 bg-[#F1F0EC] text-[#111111]">
        <div className="max-w-[1440px] mx-auto px-6 md:px-12 lg:px-16">
          <h2 className="font-hero text-5xl uppercase">{worksSection.title}</h2>
        </div>
      </section>
    );
  }

  return (
    <section
      ref={sectionRef}
      id="works"
      className="py-24 md:pb-32 bg-[#F1F0EC] text-[#111111] overflow-hidden"
    >
      {/* Top Bar: Eyebrow label + View Toggle (Panoramic Strip / Orbital Drum matching video) */}
      <div
        data-works-reveal
        className="max-w-[1440px] mx-auto px-5 sm:px-8 md:px-12 lg:px-16 flex flex-wrap items-center justify-between gap-4 mb-6"
      >
        <div>
          <p className="text-[11px] uppercase tracking-[0.28em] text-[#525252] mb-1">
            {worksSection.label}
          </p>
          <p className="text-xs text-[#525252]">{worksSection.dragHint}</p>
        </div>

        {/* Interactive Mode Switcher (Panoramic Curved Strip vs Orbital Showcase) */}
        <div
          role="tablist"
          aria-label="Project view layout"
          className="inline-flex items-center p-1 rounded-full border border-black/50 bg-white/60"
        >
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === "strip"}
            onClick={() => setViewMode("strip")}
            className={`min-h-[44px] px-4 py-1.5 rounded-full text-[11px] uppercase tracking-[0.18em] transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111111] ${
              viewMode === "strip"
                ? "bg-[#111111] text-[#F1F0EC] font-medium"
                : "text-[#404040] hover:text-[#111111]"
            }`}
          >
            Panoramic
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === "orbit"}
            onClick={() => setViewMode("orbit")}
            className={`min-h-[44px] px-4 py-1.5 rounded-full text-[11px] uppercase tracking-[0.18em] transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111111] ${
              viewMode === "orbit"
                ? "bg-[#111111] text-[#F1F0EC] font-medium"
                : "text-[#404040] hover:text-[#111111]"
            }`}
          >
            Orbit
          </button>
        </div>
      </div>

      {/* Main Showcase Stage */}
      {viewMode === "strip" ? (
        <div data-works-reveal>
          {/* Interactive Drag/Wheel/Keyboard Stage. Its height (100svh - 480px) leaves room
              for the top bar, caption and buttons, so everything fits on one screen */}
          <div
            tabIndex={0}
            role="region"
            aria-roledescription="carousel"
            aria-label={worksSection.title}
            onPointerDown={handlePointerDown}
            onWheel={handleWheel}
            onKeyDown={handleKeyDown}
            onClickCapture={(e) => {
              if (hasDraggedRef.current) {
                e.preventDefault();
                e.stopPropagation();
              }
            }}
            className="relative w-full overflow-hidden bg-[#2A2A28] cursor-grab active:cursor-grabbing select-none touch-pan-y focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#F1F0EC]"
          >
            {!reducedMotion && !webglFailed ? (
              <CurvedStripCanvas
                projects={projects}
                virtualPos={virtualPos}
                onUnavailable={handleWebglUnavailable}
                onCardClick={(delta) => {
                  if (hasDraggedRef.current) return;
                  if (delta !== 0) {
                    stepBy(delta);
                  } else if (hasExternalLink) {
                    window.open(
                      activeProject.link,
                      "_blank",
                      "noopener,noreferrer"
                    );
                  }
                }}
              />
            ) : (
              /* Plain image stage: reduced motion, or WebGL unavailable */
              <div className="works-perspective relative w-full h-[54vw] sm:h-[min(44vw,max(320px,100svh-480px))] overflow-hidden flex items-center justify-center">
                {projects.map((proj, i) => {
                  const offset = getOffset(i);
                  const abs = Math.abs(offset);
                  // Only the centre card is large (same layout as the WebGL strip)
                  const near = Math.min(1, abs);
                  const scale = 1 - near * 0.7;
                  const shift =
                    Math.sign(offset) * (near * 67 + (abs - near) * 32);
                  const opacity = abs < 0.35 ? 1 : 0.6;
                  return (
                    <div
                      key={proj.id}
                      onClick={() => stepBy(offset)}
                      style={{
                        transform: `translateX(${shift}%) scale(${scale})`,
                        opacity,
                        zIndex: Math.round(30 - abs * 10),
                      }}
                      className="absolute h-[88%] aspect-video bg-[#111111] border border-white/15 rounded-lg overflow-hidden"
                    >
                      <Image
                        src={proj.image}
                        alt={proj.title}
                        fill
                        className="object-cover grayscale"
                        sizes="(min-width: 640px) 68vw, 84vw"
                      />
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Centered Active Metadata Below Curved Carousel (Matches video 00:13-00:17) */}
          <div className="max-w-[1440px] mx-auto px-5 sm:px-8 md:px-12 lg:px-16 mt-6 md:mt-8">
            <div className="max-w-xl mx-auto text-center">
              {renderMeta("center")}

              <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4">
                <button
                  type="button"
                  onClick={() => stepBy(-1)}
                  aria-label={worksSection.prevLabel}
                  className="min-w-[44px] min-h-[44px] rounded-full border border-black/50 text-[#111111] flex items-center justify-center hover:bg-[#111111] hover:text-[#F1F0EC] transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111111]"
                >
                  ←
                </button>

                <span className="text-xs font-medium tabular-nums tracking-[0.24em] text-[#525252] min-w-[64px]">
                  {String(activeIndex + 1).padStart(2, "0")} /{" "}
                  {String(count).padStart(2, "0")}
                </span>

                <button
                  type="button"
                  onClick={() => stepBy(1)}
                  aria-label={worksSection.nextLabel}
                  className="min-w-[44px] min-h-[44px] rounded-full border border-black/50 text-[#111111] flex items-center justify-center hover:bg-[#111111] hover:text-[#F1F0EC] transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111111]"
                >
                  →
                </button>

                {renderActions()}
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* ORBITAL SHOWCASE MODE (Inspired by video 00:18-00:25 WORKS '26 Orbital Ring + Index) */
        <div
          data-works-reveal
          className="max-w-[1440px] mx-auto px-5 sm:px-8 md:px-12 lg:px-16 py-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
        >
          {/* Left: Centerpiece Title & Active Info */}
          <div className="lg:col-span-4 order-2 lg:order-1">
            {renderMeta("left")}
            <div className="flex flex-wrap items-center gap-3">
              {renderActions()}
            </div>
          </div>

          {/* Center: 3D Tilted Stack */}
          <div
            tabIndex={0}
            role="region"
            aria-roledescription="carousel"
            aria-label={worksSection.title}
            onPointerDown={handlePointerDown}
            onKeyDown={handleKeyDown}
            onClickCapture={(e) => {
              if (hasDraggedRef.current) {
                e.preventDefault();
                e.stopPropagation();
              }
            }}
            className="lg:col-span-5 order-1 lg:order-2 relative h-[340px] sm:h-[540px] flex items-center justify-center works-perspective cursor-grab active:cursor-grabbing select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-[#111111]"
          >
            {projects.map((proj, i) => {
              const offset = getOffset(i);
              const abs = Math.abs(offset);
              const isSelected = abs < 0.35;
              const rotateX = offset * -18;
              // Only the selected card is large; the rest shrink behind it
              const near = Math.min(1, abs);
              const scale = 1 - near * 0.4 - (abs - near) * 0.15;
              const ty = Math.sign(offset) * (near * 46 + (abs - near) * 22);
              return (
                <button
                  key={proj.id}
                  type="button"
                  onClick={() => stepBy(offset)}
                  aria-label={`Select ${proj.title}`}
                  style={{
                    transform: `translateY(${ty}%) rotateX(${rotateX}deg) scale(${scale})`,
                    opacity: isSelected ? 1 : 0.5,
                    zIndex: Math.round(30 - abs * 10),
                  }}
                  className={`group absolute w-[min(100%,300px)] sm:w-[min(100%,500px)] aspect-video rounded-lg overflow-hidden border transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111111] ${
                    isSelected ? "border-[#111111]" : "border-black/50"
                  }`}
                >
                  <Image
                    src={proj.image}
                    alt={proj.title}
                    fill
                    loading="lazy"
                    className="object-cover grayscale group-hover:grayscale-0 transition-all duration-300"
                    sizes="(min-width: 640px) 500px, 300px"
                  />
                </button>
              );
            })}
          </div>

          {/* Right: Index Selector List (Matches video right sidebar index) */}
          <div className="lg:col-span-3 order-3 flex flex-row lg:flex-col justify-start lg:items-end gap-2">
            {projects.map((proj, idx) => {
              const selected = idx === activeIndex;
              return (
                <button
                  key={proj.id}
                  type="button"
                  onClick={() => animateToPos(idx)}
                  className={`min-h-[44px] px-3 py-2 text-right rounded-lg transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111111] ${
                    selected
                      ? "text-[#111111] font-semibold underline underline-offset-4"
                      : "text-[#666660] hover:text-[#111111]"
                  }`}
                >
                  <span className="text-xs uppercase tracking-[0.16em]">
                    {proj.title}
                  </span>
                  <span className="ml-2 text-[10px] tabular-nums tracking-[0.16em] text-[#666660]">
                    &apos;{proj.year.slice(-2)}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Bottom Corner Section Title ("Projects" matching video's bottom-left LANDING PAGES) */}
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 md:px-12 lg:px-16 mt-10 md:mt-14 pt-6 border-t border-black/10 flex items-baseline justify-between gap-4">
        <h2 className="font-hero text-[12vw] sm:text-5xl md:text-6xl leading-[0.86] text-[#111111] uppercase">
          {worksSection.title}
        </h2>
        <span className="text-[11px] uppercase tracking-[0.26em] text-[#525252] tabular-nums">
          {String(count).padStart(2, "0")} {worksSection.label}
        </span>
      </div>
    </section>
  );
}
