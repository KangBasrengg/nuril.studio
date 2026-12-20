"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useContent } from "@/i18n/LanguageProvider";
import { MAX_USER_CHARS, type ChatMessage } from "@/lib/chatGuard";
import { buildInquiryMailto } from "@/lib/inquiryEmail";

const MAX_HISTORY = 20;

export default function ChatWidget() {
  const { chat, lang, siteConfig } = useContent();
  const [pastHero, setPastHero] = useState(false);
  const [open, setOpen] = useState(false);
  const [opened, setOpened] = useState(false); // Stops the blink and waves once the chat was found
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<"error" | "rateLimited" | null>(null);
  const [country, setCountry] = useState<string | null>(null);
  const launcherRef = useRef<HTMLButtonElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const logRef = useRef<HTMLDivElement>(null);

  // Stay out of the hero, where the button would cover the corner text
  useEffect(() => {
    const onScroll = () => setPastHero(window.scrollY > window.innerHeight * 0.5);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (open) inputRef.current?.focus({ preventScroll: true });
  }, [open]);

  // Only looked up once the visitor opens the chat; the draft works without it
  useEffect(() => {
    if (!open) return;
    const controller = new AbortController();
    fetch("/api/country", { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { country: string | null } | null) => setCountry(data?.country ?? null))
      .catch(() => {});
    return () => controller.abort();
  }, [open]);

  useEffect(() => {
    logRef.current?.scrollTo({ top: logRef.current.scrollHeight });
  }, [messages, pending, error, open]);

  const close = useCallback(() => {
    setOpen(false);
    // The launcher is rendered again on the next frame
    requestAnimationFrame(() => launcherRef.current?.focus({ preventScroll: true }));
  }, []);

  const send = async () => {
    const text = draft.trim();
    if (!text || pending) return;
    const next: ChatMessage[] = [...messages, { role: "user", text }];
    setMessages(next);
    setDraft("");
    setError(null);
    setPending(true);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lang, messages: next.slice(-MAX_HISTORY) }),
      });
      if (!res.ok) {
        setError(res.status === 429 ? "rateLimited" : "error");
        return;
      }
      const { reply } = (await res.json()) as { reply: string };
      setMessages((prev) => [...prev, { role: "assistant", text: reply }]);
    } catch {
      setError("error");
    } finally {
      setPending(false);
    }
  };

  // Fixed answers: instant, free, and always accurate
  const askFaq = (faq: { q: string; a: string }) => {
    setError(null);
    setMessages((prev) => [
      ...prev,
      { role: "user", text: faq.q },
      { role: "assistant", text: faq.a },
    ]);
  };

  const questions = messages.filter((m) => m.role === "user").map((m) => m.text);
  const mailto = buildInquiryMailto(siteConfig.email, chat, lang, questions, country);
  const faqsLeft = chat.faqs.filter((f) => !questions.includes(f.q));

  if (!open) {
    if (!pastHero) return null;
    return (
      <button
        ref={launcherRef}
        type="button"
        onClick={() => {
          setOpen(true);
          setOpened(true);
        }}
        aria-label={chat.open}
        title={chat.open}
        className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40 w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-[#0B2957] text-[#F1F0EC] border border-white/40 flex items-center justify-center hover:bg-[#1B3A6C] transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111111] focus-visible:ring-offset-2"
      >
        {!opened && (
          <>
            <span aria-hidden="true" className="chat-wave" />
            <span aria-hidden="true" className="chat-wave chat-wave-late" />
          </>
        )}
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" aria-hidden="true" className={opened ? undefined : "chat-blink"}>
          <path d="M4 5h16v11H10l-5 4v-4H4z" />
        </svg>
      </button>
    );
  }

  return (
    <section
      role="dialog"
      aria-label={chat.title}
      onKeyDown={(e) => {
        if (e.key === "Escape") close();
      }}
      className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40 flex flex-col w-[calc(100vw-2rem)] sm:w-[380px] h-[min(560px,calc(100dvh-7rem))] rounded-2xl overflow-hidden border border-black/25 bg-[#F1F0EC] text-[#111111] shadow-[0_16px_48px_rgba(0,0,0,0.25)]"
    >
      <header className="flex items-center justify-between gap-3 bg-[#111111] text-[#F1F0EC] pl-5 pr-2 py-1.5 shrink-0">
        <h2 className="text-sm font-semibold">{chat.title}</h2>
        <button
          type="button"
          onClick={close}
          aria-label={chat.close}
          className="w-11 h-11 rounded-full flex items-center justify-center hover:bg-white/15 transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
            <path d="M5 5l14 14M19 5L5 19" />
          </svg>
        </button>
      </header>

      <div
        ref={logRef}
        data-lenis-prevent
        className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-4 py-4 text-sm leading-relaxed"
      >
        <div role="log" aria-live="polite" className="flex flex-col gap-3">
          <p className="max-w-[88%] rounded-2xl bg-white px-4 py-2.5">{chat.greeting}</p>
          {messages.map((m, i) => (
            <p
              key={i}
              className={`max-w-[88%] rounded-2xl px-4 py-2.5 whitespace-pre-wrap [overflow-wrap:anywhere] ${
                m.role === "user" ? "self-end bg-[#111111] text-[#F1F0EC]" : "bg-white"
              }`}
            >
              {m.text}
            </p>
          ))}
          {pending && <p className="text-[#525252]">{chat.typing}</p>}
          {error && <p className="rounded-2xl border border-black/40 px-4 py-2.5">{chat[error]}</p>}
        </div>

        {!pending && (
          <div className="mt-4 flex flex-wrap gap-2">
            {faqsLeft.map((faq) => (
              <button
                key={faq.q}
                type="button"
                onClick={() => askFaq(faq)}
                className="min-h-[40px] rounded-full border border-black/45 px-3.5 py-1.5 text-left text-[13px] hover:bg-[#111111] hover:text-[#F1F0EC] transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111111]"
              >
                {faq.q}
              </button>
            ))}
            {(questions.length >= 1 || error) && (
              <a
                href={mailto}
                className="min-h-[40px] inline-flex items-center rounded-full bg-[#111111] px-4 py-1.5 text-[13px] font-medium text-[#F1F0EC] hover:bg-[#2A2A28] transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111111] focus-visible:ring-offset-2"
              >
                {chat.email}
              </a>
            )}
          </div>
        )}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          void send();
        }}
        className="shrink-0 border-t border-black/15 px-3 pt-3 pb-2.5"
      >
        <div className="flex items-end gap-2">
          <textarea
            ref={inputRef}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                e.preventDefault();
                void send();
              }
            }}
            rows={1}
            maxLength={MAX_USER_CHARS}
            aria-label={chat.placeholder}
            placeholder={chat.placeholder}
            className="flex-1 min-w-0 resize-none field-sizing-content min-h-[44px] max-h-28 rounded-2xl border border-black/40 bg-white px-4 py-2.5 text-base sm:text-sm placeholder:text-[#666660] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#111111]"
          />
          <button
            type="submit"
            disabled={pending || !draft.trim()}
            className="min-h-[44px] rounded-full bg-[#111111] px-4 text-[13px] font-medium text-[#F1F0EC] hover:bg-[#2A2A28] disabled:opacity-40 transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111111] focus-visible:ring-offset-2"
          >
            {chat.send}
          </button>
        </div>
        <p className="mt-2 px-1 text-[11px] leading-snug text-[#525252]">{chat.notice}</p>
      </form>
    </section>
  );
}
