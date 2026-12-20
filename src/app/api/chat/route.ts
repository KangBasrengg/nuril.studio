import { hasCommitment, isRateLimited, parseChatBody, type ChatMessage } from "@/lib/chatGuard";
import { buildSystemPrompt, SAFE_REPLY } from "@/lib/chatPrompt";

const API = "https://generativelanguage.googleapis.com/v1beta/models";
const DEFAULT_MODEL = "gemini-3.5-flash-lite";
// Used when the main model is overloaded, slow, or retired
const BACKUP_MODEL = "gemini-3.1-flash-lite";
// Google keeps this alias on its current Flash model. Slower, so only for a retired main model
const LAST_RESORT_MODEL = "gemini-flash-latest";
const TIMEOUT_MS = 10_000;
const LAST_RESORT_TIMEOUT_MS = 30_000;
const MAX_BODY_CHARS = 40_000;

const fail = (status: number, error: string) => Response.json({ error }, { status });

async function callGemini(model: string, key: string, system: string, messages: ChatMessage[]) {
  const timeout = model === LAST_RESORT_MODEL ? LAST_RESORT_TIMEOUT_MS : TIMEOUT_MS;
  return fetch(`${API}/${encodeURIComponent(model)}:generateContent`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": key },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: system }] },
      contents: messages.map((m) => ({
        role: m.role === "user" ? "user" : "model",
        parts: [{ text: m.text }],
      })),
      generationConfig: { maxOutputTokens: 1000 },
    }),
    signal: AbortSignal.timeout(timeout),
  });
}

export async function POST(request: Request) {
  // Browsers always send Origin on POST; refuse other websites using this endpoint
  const origin = request.headers.get("origin");
  const host = request.headers.get("host");
  if (!origin || !URL.canParse(origin) || new URL(origin).host !== host) {
    return fail(403, "forbidden");
  }

  const raw = await request.text();
  if (raw.length > MAX_BODY_CHARS) return fail(413, "too_large");
  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return fail(400, "invalid");
  }
  const chat = parseChatBody(body);
  if (!chat) return fail(400, "invalid");

  const visitor = request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "local";
  if (isRateLimited(visitor)) return fail(429, "rate_limited");

  const key = process.env.GEMINI_API_KEY?.trim();
  if (!key) {
    console.error("[chat] GEMINI_API_KEY is not set");
    return fail(503, "unavailable");
  }

  const system = buildSystemPrompt(chat.lang);
  const mainModel = process.env.GEMINI_MODEL?.trim() || DEFAULT_MODEL;
  let mainRetired = false;
  for (const model of new Set([mainModel, BACKUP_MODEL, LAST_RESORT_MODEL])) {
    if (model === LAST_RESORT_MODEL && model !== mainModel && !mainRetired) break;
    try {
      const res = await callGemini(model, key, system, chat.messages);
      if (res.ok) {
        const data = await res.json();
        const candidate = data?.candidates?.[0];
        const parts: { text?: string; thought?: boolean }[] = candidate?.content?.parts ?? [];
        const reply = parts
          .filter((p) => !p.thought)
          .map((p) => p.text ?? "")
          .join("")
          .trim();
        if (reply && candidate.finishReason === "STOP") {
          return Response.json({ reply: hasCommitment(reply) ? SAFE_REPLY[chat.lang] : reply });
        }
        console.error(`[chat] ${model}: no usable reply (${candidate?.finishReason ?? "blocked"})`);
        return fail(502, "unavailable");
      }
      // Status only: never log the key, the visitor's message, or the response body
      console.error(`[chat] ${model}: HTTP ${res.status}`);
      if (model === mainModel && res.status === 404) mainRetired = true;
      // Another model only helps when this one is gone or down, not for key or quota errors
      if (res.status !== 404 && res.status < 500) return fail(503, "unavailable");
    } catch (error) {
      console.error(`[chat] ${model}: ${error instanceof Error ? error.name : "request failed"}`);
    }
  }
  return fail(503, "unavailable");
}
