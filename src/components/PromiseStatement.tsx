"use client";

import { useEffect, useRef } from "react";
import { useContent } from "@/i18n/LanguageProvider";

// Shared jagged edge that cuts both copies of a word: [y, x offset] in em
const EDGE = [
  [-0.3, 0.05], [0.12, 0.05], [0.22, -0.045], [0.34, 0.05], [0.46, -0.03],
  [0.56, 0.055], [0.68, -0.05], [0.8, 0.035], [0.92, -0.04], [1.6, -0.04],
];
// Splinters: [start y, move x, move y, size] in em, then rotation in degrees
const SPLINTERS = [
  [0.24, -0.1, -0.2, 0.055, 40], [0.26, 0.09, -0.25, 0.045, -60], [0.3, 0.17, -0.17, 0.035, 90],
  [1.0, -0.09, 0.17, 0.05, -40], [1.02, 0.1, 0.2, 0.055, 70], [0.98, 0.01, 0.25, 0.03, 120],
];

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const DEG = 180 / Math.PI;

/** Splits one word at a letter. `open`: 0 = whole, 1 = fully broken. */
function createCrack(root: HTMLElement, letter: number) {
  const left = root.querySelector<HTMLElement>("[data-half=left]")!;
  const right = root.querySelector<HTMLElement>("[data-half=right]")!;
  const splinters = [...root.querySelectorAll<SVGPathElement>("path")];
  let em = 0;
  let cut = 0;
  let width = 0;
  let top = 0;
  let open = 0;

  // The inner edge rises and the outer end drops, so long words still look snapped
  const half = (length: number) => {
    const angle = Math.min(6, Math.asin(Math.min(1, (0.2 * em) / length)) * DEG);
    return { angle, arm: Math.min(length, (0.1 * em) / Math.sin(angle / DEG)) };
  };

  const set = (value: number) => {
    open = value;
    const whole = Math.abs(open) < 0.002;
    const gap = 0.07 * em * open;
    const l = half(cut);
    const r = half(width - cut);
    // A whole word is one uncut copy: two clipped halves would leave a hairline
    left.style.clipPath = whole ? "none" : left.dataset.clip!;
    right.style.clipPath = right.dataset.clip!;
    right.style.visibility = whole ? "hidden" : "visible";
    left.style.transformOrigin = `${cut - l.arm}px 80%`;
    right.style.transformOrigin = `${cut + r.arm}px 80%`;
    left.style.transform = `translateX(${-gap}px) rotate(${-l.angle * open}deg)`;
    right.style.transform = `translateX(${gap}px) rotate(${r.angle * open}deg)`;
    splinters.forEach((path, i) => {
      const [y, dx, dy, size, turn] = SPLINTERS[i];
      const scale = whole ? 0 : size * em * clamp(open * 2);
      path.setAttribute(
        "transform",
        `translate(${cut + dx * em * open} ${top + (y + dy * open) * em}) rotate(${turn * open}) scale(${scale})`
      );
    });
  };

  const measure = () => {
    em = parseFloat(getComputedStyle(root).fontSize);
    left.style.transform = "none";
    const range = document.createRange();
    range.setStart(left.firstChild!, letter);
    range.setEnd(left.firstChild!, letter + 1);
    const char = range.getBoundingClientRect();
    const word = left.getBoundingClientRect();
    cut = char.left + char.width / 2 - word.left;
    width = word.width;
    top = word.height / 2 - em * 0.62;
    const edge = EDGE.map(([y, dx]) => `${cut + dx * em}px ${top + y * em}px`).join(",");
    const side = (x: number) =>
      `polygon(${x}px ${top - em}px,${edge},${x}px ${word.height + em}px)`;
    left.dataset.clip = side(-em);
    right.dataset.clip = side(width + em);
    set(open);
  };

  measure();
  return { set, measure };
}

/** `next` is the copy after the word: its punctuation must not wrap onto a line of its own. */
function CrackWord({
  word,
  next,
  underline = false,
}: {
  word: string;
  next: string;
  underline?: boolean;
}) {
  const punctuation = /^\S*/.exec(next)?.[0] ?? "";
  return (
    <>
      <span className="whitespace-nowrap">
        <span data-crack className="relative inline-block mx-[0.06em]">
          <span data-half="left" className="inline-block">
            {word}
          </span>
          <span data-half="right" aria-hidden="true" className="absolute left-0 top-0 invisible">
            {word}
          </span>
          <svg aria-hidden="true" className="absolute inset-0 w-full h-full overflow-visible pointer-events-none">
            {SPLINTERS.map((_, i) => (
              <path key={i} d="M-1 .7L.1 -1L1 .5L.2 .9Z" fill="currentColor" transform="scale(0)" />
            ))}
          </svg>
          {underline && (
            <span
              data-underline
              aria-hidden="true"
              className="absolute inset-x-0 bottom-[0.02em] h-[0.05em] bg-current origin-left"
            />
          )}
        </span>
        {punctuation}
      </span>
      {next.slice(punctuation.length)}
    </>
  );
}

/** Closing line: the first word cracks, then the second one mends. */
export default function PromiseStatement() {
  const { promise } = useContent();
  const textRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const text = textRef.current;
    if (!text) return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const [hardEl, easyEl] = text.querySelectorAll<HTMLElement>("[data-crack]");
    const underline = text.querySelector<HTMLElement>("[data-underline]")!;
    const hard = createCrack(hardEl, promise.crackAt[0]);
    const easy = createCrack(easyEl, promise.crackAt[1]);
    let raf = 0;

    const show = (cracked: number, broken: number, line: number) => {
      hard.set(cracked);
      easy.set(broken);
      underline.style.transform = `scaleX(${line})`;
    };
    const reset = () => {
      cancelAnimationFrame(raf);
      show(0, 1, 0);
    };
    const play = () => {
      if (calm) return;
      reset();
      const start = performance.now();
      const part = (t: number, from: number, length: number) => clamp((t - from) / length);
      const frame = (now: number) => {
        const t = now - start;
        // A small crack, a short pause, then the snap with a slight overshoot
        const s = part(t, 700, 420);
        const snap = s ? 1 + 2.2 * Math.pow(s - 1, 3) + 1.2 * Math.pow(s - 1, 2) : 0;
        const m = part(t, 1500, 650);
        show(
          0.16 * part(t, 350, 70) + 0.84 * snap,
          1 - m * m * (3 - 2 * m),
          1 - Math.pow(1 - part(t, 2150, 450), 3)
        );
        if (t < 2650) raf = requestAnimationFrame(frame);
      };
      raf = requestAnimationFrame(frame);
    };
    const measure = () => {
      hard.measure();
      easy.measure();
    };

    if (calm) show(1, 0, 1);
    else reset();

    const visible = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) play();
        else if (!calm) reset();
      },
      { threshold: 0.9 }
    );
    visible.observe(easyEl);
    const resized = new ResizeObserver(measure);
    resized.observe(text);
    hardEl.addEventListener("click", play);
    easyEl.addEventListener("click", play);
    let mounted = true;
    void document.fonts.ready.then(() => {
      if (mounted) measure();
    });

    return () => {
      mounted = false;
      cancelAnimationFrame(raf);
      visible.disconnect();
      resized.disconnect();
      hardEl.removeEventListener("click", play);
      easyEl.removeEventListener("click", play);
    };
  }, [promise]);

  return (
    <section
      id="promise"
      className="bg-[#F1F0EC] text-[#0A0A0A] py-[clamp(80px,18vh,190px)] overflow-hidden"
    >
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 md:px-12 lg:px-16">
        <p
          ref={textRef}
          className="font-hero text-[clamp(36px,7.4vw,104px)] leading-[1.36] max-w-[16em] text-balance"
        >
          {promise.before}
          <CrackWord word={promise.hard} next={promise.between} />
          <CrackWord word={promise.easy} next={promise.after} underline />
        </p>
      </div>
    </section>
  );
}
