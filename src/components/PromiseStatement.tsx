"use client";

import { useEffect, useRef } from "react";
import { useContent } from "@/i18n/LanguageProvider";

// Jagged edge that runs across a word: y offsets in em, one point every STEP em
const EDGE = [0.025, -0.04, 0.035, -0.025, 0.045, -0.035, 0.02, -0.045, 0.04, -0.02];
const STEP = 0.15;
// Splinters: [end of the crack (-1 left, 1 right), move x, move y, size] in em, then rotation in degrees
const SPLINTERS = [
  [-1, -0.05, -0.07, 0.05, 40], [-1, -0.09, 0.02, 0.035, -60], [-1, -0.03, 0.09, 0.045, 90],
  [1, 0.05, -0.16, 0.045, -40], [1, 0.08, -0.07, 0.035, 70], [1, 0.03, -0.01, 0.04, 120],
];

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const DEG = 180 / Math.PI;

/** Splits one word into an upper and a lower half. `open`: 0 = whole, 1 = fully broken. */
function createCrack(root: HTMLElement) {
  const upper = root.querySelector<HTMLElement>("[data-half=upper]")!;
  const lower = root.querySelector<HTMLElement>("[data-half=lower]")!;
  const splinters = [...root.querySelectorAll<SVGPathElement>("path")];
  let em = 0;
  let width = 0;
  let crack = 0;
  let open = 0;

  const set = (value: number) => {
    open = value;
    const whole = Math.abs(open) < 0.002;
    const gap = 0.075 * em * open;
    // Limit the drop at the ends, so long words do not tilt into the lines around them
    const angle = Math.min(3, Math.atan((0.09 * em) / width) * DEG) * open;
    // A whole word is one uncut copy: two clipped halves would leave a hairline
    upper.style.clipPath = whole ? "none" : upper.dataset.clip!;
    lower.style.clipPath = lower.dataset.clip!;
    lower.style.visibility = whole ? "hidden" : "visible";
    upper.style.transform = `translate(${-0.025 * em * open}px, ${-gap}px) rotate(${-angle}deg)`;
    lower.style.transform = `translate(${0.025 * em * open}px, ${gap}px) rotate(${angle * 0.6}deg)`;
    splinters.forEach((path, i) => {
      const [end, dx, dy, size, turn] = SPLINTERS[i];
      const scale = whole ? 0 : size * em * clamp(open * 2);
      const x = (end < 0 ? 0 : width) + dx * em * open;
      path.setAttribute(
        "transform",
        `translate(${x} ${crack + dy * em * open}) rotate(${turn * open}) scale(${scale})`
      );
    });
  };

  const measure = () => {
    em = parseFloat(getComputedStyle(root).fontSize);
    width = upper.offsetWidth;
    // Just below the middle: words stay readable while the top of each letter is intact
    crack = upper.offsetHeight / 2 + 0.09 * em;
    upper.style.transformOrigin = lower.style.transformOrigin = `50% ${crack}px`;
    const points = Math.ceil(width / (STEP * em)) + 2;
    const edge = Array.from({ length: points }, (_, i) => {
      const y = crack + EDGE[i % EDGE.length] * em;
      return `${(i - 0.5) * STEP * em}px ${y}px`;
    }).join(",");
    const right = (points - 1.5) * STEP * em;
    const side = (y: number) => `polygon(${edge},${right}px ${y}px,${-0.5 * STEP * em}px ${y}px)`;
    upper.dataset.clip = side(-em);
    lower.dataset.clip = side(crack * 2 + em);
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
          <span data-half="upper" className="inline-block">
            {word}
          </span>
          <span data-half="lower" aria-hidden="true" className="absolute left-0 top-0 invisible">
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
    const hard = createCrack(hardEl);
    const easy = createCrack(easyEl);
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
          className="font-hero text-[clamp(36px,7.4vw,104px)] leading-[1.36] max-w-[16em] mx-auto text-center text-balance"
        >
          {promise.before}
          <CrackWord word={promise.hard} next={promise.between} />
          <CrackWord word={promise.easy} next={promise.after} underline />
        </p>
      </div>
    </section>
  );
}
