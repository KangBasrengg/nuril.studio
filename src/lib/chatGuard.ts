// Pure helpers for /api/chat: input validation, output guard, rate limit.

export type ChatLang = "en" | "id";
export interface ChatMessage {
  role: "user" | "assistant";
  text: string;
}

export const MAX_USER_CHARS = 500;
const MAX_ASSISTANT_CHARS = 1500;
const MAX_MESSAGES = 40;
const HISTORY_SENT = 10;

/** Returns the recent history ending in a user message, or null if the body is invalid. */
export function parseChatBody(
  body: unknown
): { lang: ChatLang; messages: ChatMessage[] } | null {
  if (!body || typeof body !== "object") return null;
  const { lang, messages } = body as { lang?: unknown; messages?: unknown };
  if (lang !== "en" && lang !== "id") return null;
  if (!Array.isArray(messages) || messages.length < 1 || messages.length > MAX_MESSAGES) {
    return null;
  }
  const clean: ChatMessage[] = [];
  for (const m of messages) {
    if (!m || (m.role !== "user" && m.role !== "assistant")) return null;
    if (typeof m.text !== "string") return null;
    const text = m.text.trim();
    const max = m.role === "user" ? MAX_USER_CHARS : MAX_ASSISTANT_CHARS;
    if (!text || text.length > max) return null;
    clean.push({ role: m.role, text });
  }
  if (clean[clean.length - 1].role !== "user") return null;
  const recent = clean.slice(-HISTORY_SENT);
  // Gemini expects the conversation to start with the user
  while (recent[0].role !== "user") recent.shift();
  return { lang, messages: recent };
}

const NUMBER_WORD =
  "(?:\\d[\\d.,]*|satu|dua|tiga|empat|lima|enam|tujuh|delapan|sembilan|sepuluh|beberapa|one|two|three|four|five|six|seven|eight|nine|ten|a few)";
const COMMITMENTS = [
  /(?:\brp\.?|\bidr|\busd|[$€£])\s*\d/i,
  new RegExp(`\\b${NUMBER_WORD}\\s*(?:-|–|sampai|hingga|to)?\\s*(?:\\d[\\d.,]*\\s*)?(?:ribu|rb|juta|jt|miliar|rupiah|thousand|million|dollars?|usd|idr)\\b`, "i"),
  new RegExp(`\\b${NUMBER_WORD}\\s*(?:(?:-|–|sampai|hingga|to)\\s*${NUMBER_WORD}\\s*)?(?:hari|minggu|bulan|days?|weeks?|months?)\\b`, "i"),
  /\b(?:seminggu|sebulan|sehari)\b/i,
  /\d\s*(?:%|persen|percent)/i,
  /\b(?:gratis|for free|free of charge)\b/i,
];

/** True when a reply contains a price, deadline, or discount only Nuril may promise. */
export function hasCommitment(reply: string): boolean {
  return COMMITMENTS.some((pattern) => pattern.test(reply));
}

const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 12;
const MAX_TRACKED = 5000;
const hits = new Map<string, number[]>();

/**
 * Per-visitor limit kept in memory, so each server instance counts separately.
 * It slows down casual abuse; the hard cap is the spend limit in Google AI Studio.
 */
export function isRateLimited(key: string, now = Date.now()): boolean {
  const recent = (hits.get(key) ?? []).filter((t) => now - t < WINDOW_MS);
  if (recent.length >= MAX_PER_WINDOW) return true;
  recent.push(now);
  hits.delete(key);
  hits.set(key, recent);
  if (hits.size > MAX_TRACKED) hits.delete(hits.keys().next().value!);
  return false;
}
