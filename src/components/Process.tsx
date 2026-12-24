"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useContent } from "@/i18n/LanguageProvider";

const clamp = (v: number) => Math.min(1, Math.max(0, v));

/**
 * Work process as one line: tangled at the first chat, straight by the release.
 * Scroll moves the dot along it; the steps can also be clicked.
 */
export default function Process() {
  const { process, siteConfig } = useContent();
  const { steps } = process;
  const last = steps.length - 1;
  const [active, setActive] = useState(0);
  const [live, setLive] = useState(false);
  const trackRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<SVGPathElement>(null);
  const lineRef = useRef<SVGPathElement>(null);
  const markerRef = useRef<SVGGElement>(null);
  const goRef = useRef<(step: number) => void>(() => {});

  useEffect(() => {
    const track = trackRef.current;
    const stage = stageRef.current;
    const map = mapRef.current;
    if (!track || !stage || !map) return;

    const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
    const nodes = [...map.querySelectorAll<HTMLButtonElement>("[role=tab]")];
    let width = 0;
    let height = 0;
    let pad = 0;
    let target = 0;
    let current = 0;
    let raf = 0;

    const x = (t: number) => pad + t * (width - pad * 2);
    const y = (t: number) => {
      const area = height - (width > 700 ? 34 : 0); // Room for the step names
      const amp = area * 0.44 * Math.pow(1 - t, 1.25);
      return area / 2 + amp * (0.62 * Math.sin(t * 46 + 0.6) + 0.38 * Math.sin(t * 83 + 1.9));
    };
    const curve = (to: number) => {
      const n = Math.max(2, Math.ceil(420 * to));
      let d = "";
      for (let i = 0; i <= n; i++) {
        const t = (to * i) / n;
        d += `${i ? "L" : "M"}${x(t).toFixed(1)} ${y(t).toFixed(1)}`;
      }
      return d;
    };

    const draw = () => {
      lineRef.current?.setAttribute("d", curve(current));
      markerRef.current?.setAttribute("transform", `translate(${x(current)} ${y(current)})`);
      nodes.forEach((node, i) => {
        node.dataset.done = String(current >= i / last - 0.004);
      });
      setLive(current > 0.985);
    };

    const tick = () => {
      current += (target - current) * 0.14;
      if (calm.matches || Math.abs(target - current) < 0.0006) current = target;
      draw();
      raf = current === target ? 0 : requestAnimationFrame(tick);
    };

    const moveTo = (t: number, step: number) => {
      target = t;
      setActive(step);
      if (!raf) raf = requestAnimationFrame(tick);
    };

    const pinned = () => getComputedStyle(stage).position === "sticky";
    const range = () => track.offsetHeight - stage.offsetHeight;

    const onScroll = () => {
      if (!pinned()) return;
      const p = clamp(-track.getBoundingClientRect().top / range()) * last;
      const from = Math.min(last - 1, Math.floor(p));
      // The dot rests for a moment at every step
      const f = clamp((p - from - 0.22) / 0.56);
      moveTo((from + f * f * (3 - 2 * f)) / last, Math.round(p));
    };

    goRef.current = (step) => {
      if (pinned()) {
        const top = track.getBoundingClientRect().top + window.scrollY;
        window.scrollTo({ top: top + (range() * step) / last, behavior: "smooth" });
      } else {
        moveTo(step / last, step);
      }
    };

    const measure = () => {
      width = map.clientWidth;
      height = map.clientHeight;
      pad = width > 700 ? 62 : 20;
      ghostRef.current?.setAttribute("d", curve(1));
      const column = Math.min(150, Math.max(44, ((width - pad * 2) / last) * 0.9));
      nodes.forEach((node, i) => {
        node.style.left = `${x(i / last)}px`;
        node.style.width = `${column}px`;
        node.style.setProperty("--y", `${y(i / last)}px`);
      });
      draw();
      onScroll();
    };

    const observer = new ResizeObserver(measure);
    observer.observe(map);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, [last]);

  // The navbar reads the section colour on scroll; the switch can land after scrolling ends
  useEffect(() => {
    window.dispatchEvent(new Event("surfacechange"));
  }, [live]);

  const go = useCallback((step: number) => goRef.current(step), []);

  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const to = { ArrowRight: active + 1, ArrowLeft: active - 1, Home: 0, End: last }[e.key];
    if (to === undefined || to < 0 || to > last) return;
    e.preventDefault();
    e.currentTarget
      .querySelectorAll<HTMLButtonElement>("[role=tab]")
      [to]?.focus({ preventScroll: true });
    go(to);
  };

  const arrow =
    "w-11 h-11 shrink-0 rounded-full border border-current flex items-center justify-center disabled:opacity-30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-current";

  return (
    <section
      ref={trackRef}
      id="process"
      data-surface={live ? "light" : "dark"}
      aria-labelledby="process-title"
      className="process-track relative"
    >
      <div ref={stageRef} data-live={live} className="process-stage overflow-hidden">
        <div className="max-w-[1440px] h-full min-h-[inherit] mx-auto px-5 sm:px-8 md:px-12 lg:px-16 pt-[72px] md:pt-28 pb-4 sm:pb-6 md:pb-9 flex flex-col gap-3 md:gap-5">
          <div className="flex items-end justify-between gap-5">
            <h2
              id="process-title"
              className="font-hero text-[clamp(22px,6.6vw,36px)] md:text-6xl leading-[1.02]"
            >
              {process.title}
            </h2>
            <span
              aria-hidden="true"
              className="text-[11px] tabular-nums tracking-[0.24em] whitespace-nowrap pb-1"
            >
              {String(active + 1).padStart(2, "0")} / {String(steps.length).padStart(2, "0")}
            </span>
          </div>

          <div
            ref={mapRef}
            role="tablist"
            aria-label={process.listLabel}
            onKeyDown={onKeyDown}
            className="relative flex-1 min-h-[96px]"
          >
            <svg aria-hidden="true" className="absolute inset-0 w-full h-full overflow-visible">
              <g fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
                <path ref={ghostRef} strokeWidth="1" opacity="0.28" />
                <path ref={lineRef} strokeWidth="2.5" />
              </g>
              <g ref={markerRef} fill="currentColor">
                <circle className="process-ring" r="9" fill="none" stroke="currentColor" opacity="0" />
                <circle r="18" opacity="0.16" />
                <circle r="8" />
              </g>
            </svg>
            {steps.map((step, i) => (
              <button
                key={i}
                type="button"
                role="tab"
                id={`process-tab-${i}`}
                aria-controls={`process-panel-${i}`}
                aria-selected={active === i}
                aria-label={step.title}
                tabIndex={active === i ? 0 : -1}
                onClick={() => go(i)}
                style={{ left: `${(i / last) * 100}%` }}
                className="group absolute inset-y-0 w-11 -translate-x-1/2 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-current"
              >
                <span className="process-dot" />
                <span
                  className={`hidden md:block absolute bottom-0 left-1/2 -translate-x-1/2 whitespace-nowrap text-sm transition-opacity duration-200 group-hover:opacity-100 ${
                    active === i ? "font-semibold" : "opacity-65"
                  }`}
                >
                  {step.title}
                </span>
              </button>
            ))}
          </div>

          {/* Stacked in one grid cell, so switching steps never shifts the layout */}
          <div className="grid">
            {steps.map((step, i) => {
              const isActive = active === i;
              const details = [
                [process.mineLabel, step.mine],
                [process.yoursLabel, step.yours],
                [process.resultLabel, step.result],
              ];
              return (
                <div
                  key={i}
                  role="tabpanel"
                  id={`process-panel-${i}`}
                  aria-labelledby={`process-tab-${i}`}
                  aria-hidden={!isActive}
                  inert={!isActive}
                  className={`[grid-area:1/1] border-t border-current pt-3 md:pt-6 grid md:grid-cols-[5fr_7fr] content-start gap-x-[5vw] gap-y-3 transition-[opacity,transform] ease-out ${
                    isActive
                      ? "opacity-100 translate-y-0 duration-500 delay-100"
                      : "opacity-0 translate-y-3 duration-200 pointer-events-none"
                  }`}
                >
                  <div>
                    <h3 className="font-hero text-3xl md:text-5xl leading-[1.05] mb-1.5 md:mb-3">
                      {step.title}
                    </h3>
                    <p className="text-sm md:text-base leading-normal">{step.desc}</p>
                    <div className="flex flex-wrap gap-1.5 mt-2 md:mt-3 text-[13px]">
                      <span className="rounded-full border border-current px-3 py-0.5 md:py-1">
                        {process.turnLabel}: {step.turn}
                      </span>
                      {step.badge && (
                        <span className="process-solid rounded-full border border-transparent px-3 py-0.5 md:py-1 font-semibold">
                          {step.badge}
                        </span>
                      )}
                    </div>
                  </div>
                  <dl className="grid md:grid-cols-3 content-start gap-x-6 gap-y-1.5 text-sm leading-normal">
                    {details.map(([label, text]) => (
                      <div key={label} className="grid grid-cols-[104px_1fr] md:block gap-2.5">
                        <dt className="opacity-70 md:mb-1">{label}</dt>
                        <dd>{text}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              );
            })}
          </div>

          {/* Right padding keeps the button clear of the chat launcher */}
          <div className="flex items-center gap-2.5 pr-14 sm:pr-16 min-[1600px]:pr-0">
            <button type="button" disabled={active === 0} onClick={() => go(active - 1)} aria-label={process.prevLabel} className={arrow}>
              ←
            </button>
            <button type="button" disabled={active === last} onClick={() => go(active + 1)} aria-label={process.nextLabel} className={arrow}>
              →
            </button>
            <a
              href={`mailto:${siteConfig.email}?subject=${encodeURIComponent(process.ctaSubject)}`}
              className="process-solid ml-auto min-h-[44px] inline-flex items-center px-5 rounded-full text-[11px] font-semibold uppercase tracking-[0.16em] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-current focus-visible:ring-offset-2"
            >
              {process.ctaLabel}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
