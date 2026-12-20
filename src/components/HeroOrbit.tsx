"use client";

import { useEffect, useRef, type CSSProperties, type RefObject } from "react";
import { techIcons } from "./techIcons";

const SECONDS_PER_TURN = 40;
const TILT = (-8 * Math.PI) / 180;
const MOBILE_COUNT = 7;
// Wait for the portrait's entrance before the icons fade in
const FADE_DELAY = 1.9;
const FADE_DURATION = 0.8;

const ARC_STEPS = 360;

/**
 * Returns a function from path position (0 to 1) to ellipse angle, so icons keep
 * even gaps along the path. Equal angles would bunch them up at the two ends.
 */
function createArcLookup(radiusX: number, radiusY: number) {
  const lengths = [0];
  for (let i = 1; i <= ARC_STEPS; i++) {
    const a = ((i - 0.5) / ARC_STEPS) * Math.PI * 2;
    lengths.push(
      lengths[i - 1] + Math.hypot(radiusX * Math.sin(a), radiusY * Math.cos(a))
    );
  }
  const total = lengths[ARC_STEPS];

  return (position: number) => {
    const target = (position % 1) * total;
    let low = 0;
    let high = ARC_STEPS;
    while (high - low > 1) {
      const mid = (low + high) >> 1;
      if (lengths[mid] <= target) low = mid;
      else high = mid;
    }
    const part = (target - lengths[low]) / (lengths[high] - lengths[low] || 1);
    return ((low + part) / ARC_STEPS) * Math.PI * 2;
  };
}

interface HeroOrbitProps {
  photoRef: RefObject<HTMLDivElement | null>;
  sectionRef: RefObject<HTMLElement | null>;
}

/**
 * Tech stack icons circling the portrait on a tilted ellipse.
 * The list itself must not create a stacking context (no z-index, transform or
 * opacity): each icon's z-index is compared with the photo's z-10, which is
 * what lets icons pass behind it and then in front of it.
 */
export default function HeroOrbit({ photoRef, sectionRef }: HeroOrbitProps) {
  const listRef = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const list = listRef.current;
    const section = sectionRef.current;
    if (!list || !section) return;

    const items = Array.from(list.children) as HTMLElement[];
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let turn = 0; // 0 to 1, one full orbit
    let arcKey = "";
    let angleAt = createArcLookup(1, 1);
    let speed = 1;
    let elapsed = 0;
    let last = 0;
    let rafId = 0;
    let visible = true;
    let hovered = false;

    const place = (fade: number) => {
      const photo = photoRef.current;
      if (!photo) return;
      const s = section.getBoundingClientRect();
      const p = photo.getBoundingClientRect();
      const count = s.width < 640 ? MOBILE_COUNT : items.length;
      const centerX = p.left - s.left + p.width / 2;
      // Chest height, so the icons never cross the face
      const centerY = p.top - s.top + p.height * 0.6;
      const radiusX = Math.min(p.width * 0.95, s.width / 2 - 30);
      const radiusY = p.height * 0.13;
      const key = `${radiusX}|${radiusY}`;
      if (key !== arcKey) {
        // The photo has no size until it is laid out
        if (!radiusX || !radiusY) return;
        arcKey = key;
        angleAt = createArcLookup(radiusX, radiusY);
      }

      items.forEach((item, i) => {
        item.style.visibility = i < count ? "visible" : "hidden";
        if (i >= count) return;
        const a = angleAt(turn + i / count);
        const ex = Math.cos(a) * radiusX;
        const ey = Math.sin(a) * radiusY;
        const x = centerX + ex * Math.cos(TILT) - ey * Math.sin(TILT);
        const y = centerY + ex * Math.sin(TILT) + ey * Math.cos(TILT);
        const depth = (Math.sin(a) + 1) / 2; // 0 = far side, 1 = near side
        item.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%) scale(${0.72 + depth * 0.33})`;
        item.style.opacity = String(fade * (0.5 + depth * 0.5));
        item.style.zIndex = depth > 0.5 ? "15" : "5";
      });
    };

    const frame = (now: number) => {
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
      last = now;
      elapsed += dt;
      // Ease to a stop while an icon is hovered, so its label can be read
      speed += ((hovered ? 0 : 1) - speed) * Math.min(1, dt * 6);
      turn = (turn + (dt * speed) / SECONDS_PER_TURN) % 1;
      place(Math.max(0, Math.min(1, (elapsed - FADE_DELAY) / FADE_DURATION)));
      rafId = requestAnimationFrame(frame);
    };

    const update = () => {
      cancelAnimationFrame(rafId);
      last = 0;
      if (motionQuery.matches) place(1);
      else if (visible) rafId = requestAnimationFrame(frame);
    };

    const onOver = () => {
      hovered = true;
    };
    const onOut = () => {
      hovered = false;
    };
    list.addEventListener("pointerover", onOver);
    list.addEventListener("pointerout", onOut);
    motionQuery.addEventListener("change", update);

    const resizeObserver = new ResizeObserver(() => {
      if (motionQuery.matches) place(1);
    });
    resizeObserver.observe(section);
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    });
    io.observe(section);

    return () => {
      cancelAnimationFrame(rafId);
      io.disconnect();
      resizeObserver.disconnect();
      motionQuery.removeEventListener("change", update);
      list.removeEventListener("pointerover", onOver);
      list.removeEventListener("pointerout", onOut);
    };
  }, [photoRef, sectionRef]);

  return (
    <ul
      ref={listRef}
      aria-label="Tech stack"
      className="pointer-events-none select-none absolute inset-0"
    >
      {techIcons.map((icon) => (
        <li
          key={icon.name}
          style={{ opacity: 0, "--brand": icon.color } as CSSProperties}
          className="group pointer-events-auto absolute left-0 top-0 w-10 h-10 sm:w-14 sm:h-14 rounded-full border border-black/20 bg-[#F1F0EC] text-[#111111] flex items-center justify-center will-change-transform"
        >
          <svg
            viewBox="0 0 24 24"
            fill="currentColor"
            aria-hidden="true"
            className="w-[18px] h-[18px] sm:w-6 sm:h-6 transition-colors duration-200 group-hover:text-[var(--brand)]"
          >
            <path d={icon.path} />
          </svg>
          <span className="absolute top-full mt-1.5 whitespace-nowrap rounded-full bg-[#111111] px-2.5 py-1 text-[10px] uppercase tracking-[0.14em] text-[#F1F0EC] opacity-0 transition-opacity duration-200 group-hover:opacity-100">
            {icon.name}
          </span>
        </li>
      ))}
    </ul>
  );
}
