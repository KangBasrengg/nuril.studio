"use client";

import { useRef, useEffect, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useContent } from "@/i18n/LanguageProvider";

gsap.registerPlugin(ScrollTrigger);

export default function Services() {
  const { services, servicesSection, siteConfig } = useContent();
  const sectionRef = useRef<HTMLElement>(null);
  const [openIndex, setOpenIndex] = useState<number>(services.length - 1);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (prefersReducedMotion || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from("[data-services-reveal]", {
        y: 32,
        opacity: 0,
        duration: 0.6,
        stagger: 0.08,
        ease: "power2.out",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 84%",
          toggleActions: "play none none none",
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="services"
      className="py-24 md:py-36 px-5 sm:px-8 md:px-12 lg:px-16 bg-[#F1F0EC] text-[#111111] border-t border-black/10"
    >
      <div className="max-w-5xl mx-auto">
        {/* Centered Header Matching Video ("THE SERVICES WE PROVIDE") */}
        <div data-services-reveal className="text-center mb-12 md:mb-16">
          <h2 className="font-hero text-[14vw] sm:text-6xl md:text-7xl leading-[0.86] text-[#111111] uppercase mb-3">
            {servicesSection.title}
          </h2>
          <p className="text-xs sm:text-sm uppercase tracking-[0.26em] text-[#525252]">
            {servicesSection.label}
          </p>
        </div>

        {/* Stacked Pill Accordion Rows (Matching video 00:25-00:26.8) */}
        <div data-services-reveal className="space-y-3.5">
          {services.map((service, i) => {
            const isOpen = openIndex === i;
            const panelId = `service-panel-${i}`;
            const headerId = `service-header-${i}`;

            return (
              <div
                key={i}
                className={`rounded-[24px] border transition-colors duration-300 overflow-hidden ${
                  isOpen
                    ? "bg-[#111111] text-white border-[#111111]"
                    : "bg-[#E7E5DF]/75 hover:bg-[#DFDDD6] text-[#111111] border-black/45"
                }`}
              >
                <button
                  id={headerId}
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => setOpenIndex(isOpen ? -1 : i)}
                  className="w-full min-h-[64px] px-5 sm:px-8 py-4 flex items-center justify-between gap-4 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-current"
                >
                  <span
                    className={`w-8 h-8 rounded-full border text-[11px] font-medium tabular-nums flex items-center justify-center shrink-0 transition-colors duration-200 ${
                      isOpen
                        ? "border-white/40 text-neutral-300"
                        : "border-black/50 text-[#404040]"
                    }`}
                  >
                    {i + 1}
                  </span>

                  <span className="text-sm sm:text-base md:text-lg font-semibold uppercase tracking-[0.14em] text-center flex-1">
                    {service.title}
                  </span>

                  <span
                    aria-hidden="true"
                    className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 transition-transform duration-300 ${
                      isOpen ? "rotate-180 text-white" : "text-[#404040]"
                    }`}
                  >
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                    >
                      <path d="M6 9l6 6 6-6" />
                    </svg>
                  </span>
                </button>

                <div
                  id={panelId}
                  role="region"
                  aria-labelledby={headerId}
                  className="accordion-body"
                  data-open={isOpen}
                >
                  <div className="accordion-inner" inert={!isOpen}>
                    <div className="px-6 sm:px-10 pb-7 pt-2">
                      <p className="text-sm sm:text-base text-neutral-200 leading-[1.8] max-w-2xl mb-6">
                        {service.desc}
                      </p>

                      <ul className="grid sm:grid-cols-2 gap-x-8 gap-y-2.5 mb-6 text-sm text-white">
                        {service.items.map((item) => (
                          <li key={item} className="flex gap-3 leading-relaxed">
                            <span aria-hidden="true" className="mt-[0.6em] h-1 w-1 shrink-0 rounded-full bg-white/60" />
                            {item}
                          </li>
                        ))}
                      </ul>

                      {service.note && (
                        <p className="text-[13px] text-neutral-400 leading-relaxed max-w-2xl mb-6">
                          {service.note}
                        </p>
                      )}

                      <p className="text-[13px] text-neutral-300 leading-relaxed mb-6">
                        {servicesSection.exampleLabel}: {service.example}
                        <span className="text-neutral-400"> · {service.stack.join(", ")}</span>
                      </p>

                      <div className="pt-4 border-t border-white/15 flex flex-wrap items-center justify-between gap-4">
                        <span className="text-[11px] uppercase tracking-[0.24em] text-neutral-300">
                          {String(i + 1).padStart(2, "0")} /{" "}
                          {String(services.length).padStart(2, "0")} ·{" "}
                          {service.title}
                        </span>

                        <a
                          href={`mailto:${siteConfig.email}`}
                          data-cursor-hover
                          className="min-h-[44px] inline-flex items-center px-5 py-2 rounded-full border border-white/45 text-white text-[11px] uppercase tracking-[0.2em] hover:bg-white hover:text-[#111111] transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                        >
                          {siteConfig.ctaLabel}
                        </a>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
