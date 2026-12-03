"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { siteConfig } from "@/content";

// Generate a smooth closed harmonic wave circle path centered at (cx, cy)
function buildWaveCirclePath(
  cx: number,
  cy: number,
  baseRadius: number,
  amp1: number,
  amp2: number,
  samples = 180
): string {
  const points: string[] = [];
  for (let i = 0; i < samples; i++) {
    const theta = (i / samples) * Math.PI * 2;
    const r =
      baseRadius +
      amp1 * Math.sin(8 * theta) +
      amp2 * Math.cos(5 * theta - 0.6);
    const x = cx + r * Math.cos(theta - Math.PI / 2);
    const y = cy + r * Math.sin(theta - Math.PI / 2);
    points.push(`${i === 0 ? "M" : "L"}${x.toFixed(2)},${y.toFixed(2)}`);
  }
  points.push("Z");
  return points.join(" ");
}

const WAVE_PATH = buildWaveCirclePath(160, 160, 108, 7.5, 4.5);

export default function Preloader({ onComplete }: { onComplete: () => void }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const leadDotRef = useRef<SVGCircleElement>(null);
  const trailDotRef = useRef<SVGCircleElement>(null);
  const [percent, setPercent] = useState(0);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (prefersReducedMotion) {
      onComplete();
      return;
    }

    const ctx = gsap.context(() => {
      const pathEl = pathRef.current;
      const leadDot = leadDotRef.current;
      const trailDot = trailDotRef.current;
      const progress = { p: 0 };

      if (pathEl) {
        const totalLength = pathEl.getTotalLength();
        gsap.set(pathEl, {
          strokeDasharray: totalLength,
          strokeDashoffset: totalLength,
        });
      }

      const tl = gsap.timeline({
        onComplete: () => onComplete(),
      });

      tl.from("[data-preloader-brand]", {
        opacity: 0,
        scale: 0.96,
        duration: 0.35,
        ease: "power2.out",
      })
        .to(
          progress,
          {
            p: 1,
            duration: 0.78,
            ease: "power2.inOut",
            onUpdate: () => {
              setPercent(Math.round(progress.p * 100));
              if (!pathEl) return;
              const len = pathEl.getTotalLength();
              gsap.set(pathEl, {
                strokeDashoffset: len * (1 - progress.p),
              });
              const pt = pathEl.getPointAtLength(progress.p * len);
              const trailPt = pathEl.getPointAtLength(
                Math.max(0, progress.p - 0.04) * len
              );
              if (leadDot) {
                leadDot.setAttribute("cx", pt.x.toFixed(2));
                leadDot.setAttribute("cy", pt.y.toFixed(2));
                leadDot.style.opacity = progress.p > 0.01 ? "1" : "0";
              }
              if (trailDot) {
                trailDot.setAttribute("cx", trailPt.x.toFixed(2));
                trailDot.setAttribute("cy", trailPt.y.toFixed(2));
                trailDot.style.opacity = progress.p > 0.04 ? "0.6" : "0";
              }
            },
          },
          "-=0.15"
        )
        .to(
          "[data-preloader-ring]",
          {
            opacity: 0,
            scale: 1.06,
            duration: 0.22,
            ease: "power2.out",
          },
          "+=0.04"
        )
        // Small "pop" on the logo once the ring finishes
        .to(
          "[data-preloader-brand]",
          { scale: 1.05, duration: 0.16, ease: "power2.out", yoyo: true, repeat: 1 },
          "-=0.16"
        )
        .to({}, { duration: 0.12 })
        .to(containerRef.current, {
          yPercent: -100,
          duration: 0.48,
          ease: "power2.out",
        });
    }, containerRef);

    return () => ctx.revert();
  }, [onComplete]);

  return (
    <div
      ref={containerRef}
      className="preloader bg-[#0A0A0A]"
      role="status"
      aria-label={`${siteConfig.brand} loading`}
    >
      <div className="relative flex items-center justify-center w-[280px] h-[280px] sm:w-[320px] sm:h-[320px]">
        <svg
          data-preloader-ring
          viewBox="0 0 320 320"
          className="absolute inset-0 w-full h-full overflow-visible"
          aria-hidden="true"
        >
          <path
            ref={pathRef}
            d={WAVE_PATH}
            fill="none"
            stroke="rgba(255,255,255,0.85)"
            strokeWidth="1.25"
          />
          <circle
            ref={trailDotRef}
            cx="160"
            cy="52"
            r="2.2"
            fill="#ffffff"
            style={{ opacity: 0 }}
          />
          <circle
            ref={leadDotRef}
            cx="160"
            cy="52"
            r="3.5"
            fill="#ffffff"
            style={{
              opacity: 0,
              filter: "drop-shadow(0 0 8px rgba(255,255,255,0.9))",
            }}
          />
        </svg>

        <div className="relative z-10 flex items-center justify-center">
          {/* Logo PNG used as a white mask (same asset as the navbar) */}
          <span
            data-preloader-brand
            aria-hidden="true"
            className="block w-[150px] sm:w-[176px] aspect-[358/128] bg-white"
            style={{
              WebkitMaskImage: "url(/logo.png)",
              maskImage: "url(/logo.png)",
              WebkitMaskSize: "contain",
              maskSize: "contain",
              WebkitMaskRepeat: "no-repeat",
              maskRepeat: "no-repeat",
              WebkitMaskPosition: "center",
              maskPosition: "center",
              filter: "drop-shadow(0 0 14px rgba(255,255,255,0.35))",
            }}
          />
        </div>

        <span className="sr-only">{percent}%</span>
      </div>
    </div>
  );
}
