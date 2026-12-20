"use client";

import { useRef, useEffect, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useContent } from "@/i18n/LanguageProvider";
import { GithubIcon, InstagramIcon, LinkedInIcon } from "./icons";

gsap.registerPlugin(ScrollTrigger);

export default function Footer() {
  const { siteConfig, contactSection } = useContent();
  const sectionRef = useRef<HTMLElement>(null);
  const [year, setYear] = useState(2026);

  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      setYear(new Date().getFullYear());
    });
    return () => cancelAnimationFrame(raf);
  }, []);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (prefersReducedMotion || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from("[data-footer-reveal]", {
        y: 36,
        opacity: 0,
        duration: 0.6,
        stagger: 0.08,
        ease: "power2.out",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 85%",
          toggleActions: "play none none none",
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const socials = [
    { label: "Instagram", href: siteConfig.instagram, Icon: InstagramIcon },
    { label: "LinkedIn", href: siteConfig.linkedin, Icon: LinkedInIcon },
    { label: siteConfig.githubLabel, href: siteConfig.github, Icon: GithubIcon },
  ];

  return (
    <footer
      ref={sectionRef}
      id="contact"
      className="relative bg-[#0A0A0A] text-white min-h-[76vh] flex flex-col justify-between px-5 sm:px-8 md:px-12 lg:px-16 pt-20 md:pt-28 pb-10 overflow-hidden"
    >
      {/* Centered Main Editorial CTA Block (Matches video 00:27-00:29 LET'S TALK) */}
      <div className="max-w-[1440px] w-full mx-auto my-auto flex flex-col items-center text-center py-10">
        <p
          data-footer-reveal
          className="text-[11px] uppercase tracking-[0.3em] text-neutral-400 mb-5"
        >
          {contactSection.label}
        </p>

        <h2
          data-footer-reveal
          className="font-hero text-[15vw] sm:text-[11vw] md:text-[8.5vw] lg:text-[7vw] leading-[1.02] text-white uppercase mb-6"
        >
          {contactSection.titleLine1} {contactSection.titleLine2}
        </h2>

        <p
          data-footer-reveal
          className="text-sm sm:text-base text-neutral-300 max-w-md leading-relaxed mb-9"
        >
          {contactSection.description}
        </p>

        {/* Pill Social Buttons + Solid White Pill Email CTA */}
        <div
          data-footer-reveal
          className="flex flex-wrap items-center justify-center gap-3 mb-6"
        >
          {socials.map((social) => (
            <a
              key={social.label}
              href={social.href}
              target="_blank"
              rel="noopener noreferrer"
              data-cursor-hover
              className="min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full border border-white/40 text-white text-xs font-medium uppercase tracking-[0.18em] hover:border-white hover:bg-white hover:text-[#0A0A0A] transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <social.Icon size={15} />
              {social.label}
            </a>
          ))}

          <a
            href={`mailto:${siteConfig.email}`}
            data-cursor-hover
            className="min-h-[44px] inline-flex items-center justify-center px-7 py-2.5 rounded-full bg-white text-[#0A0A0A] text-xs font-semibold uppercase tracking-[0.18em] hover:bg-neutral-200 transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#0A0A0A]"
          >
            {siteConfig.ctaLabel}
          </a>
        </div>

        <a
          data-footer-reveal
          href={`mailto:${siteConfig.email}`}
          className="text-xs text-neutral-400 hover:text-white tracking-[0.12em] transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white py-1"
        >
          {siteConfig.email}
        </a>
      </div>

      {/* Bottom Legal & Identity Strip */}
      <div className="max-w-[1440px] w-full mx-auto pt-6 sm:pr-16 min-[1600px]:pr-0 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] uppercase tracking-[0.2em] text-neutral-400">
        <p>
          © {year} {siteConfig.brand}
        </p>
        <p>{siteConfig.ownerName}</p>
      </div>
    </footer>
  );
}
