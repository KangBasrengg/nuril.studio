"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";

export default function CustomCursor() {
  const cursorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const isTouchDevice = window.matchMedia("(hover: none)").matches;

    if (prefersReducedMotion || isTouchDevice || !cursorRef.current) return;

    const cursor = cursorRef.current;
    const pos = { x: -100, y: -100 };

    const onMouseMove = (e: MouseEvent) => {
      pos.x = e.clientX;
      pos.y = e.clientY;
    };

    const onTick = () => {
      // Percent offsets go through GSAP: it owns `transform` and drops the CSS centering
      gsap.set(cursor, {
        xPercent: -50,
        yPercent: -50,
        x: pos.x,
        y: pos.y,
      });
    };

    const interactiveSelector = "a, button, [data-cursor-hover]";

    const onPointerOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (target?.closest(interactiveSelector)) {
        cursor.classList.add("custom-cursor-hover");
      }
    };

    const onPointerOut = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (target?.closest(interactiveSelector)) {
        cursor.classList.remove("custom-cursor-hover");
      }
    };

    const ctx = gsap.context(() => {
      document.addEventListener("mousemove", onMouseMove);
      document.addEventListener("mouseover", onPointerOver);
      document.addEventListener("mouseout", onPointerOut);
      gsap.ticker.add(onTick);
    }, cursorRef);

    return () => {
      document.removeEventListener("mousemove", onMouseMove);
      document.removeEventListener("mouseover", onPointerOver);
      document.removeEventListener("mouseout", onPointerOut);
      gsap.ticker.remove(onTick);
      ctx.revert();
    };
  }, []);

  return <div ref={cursorRef} className="custom-cursor" aria-hidden="true" />;
}
