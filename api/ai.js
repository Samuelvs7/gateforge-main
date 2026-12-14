// GATEForge: Claude for visitors (no sign-in), limited per visitor and per site per day. Needs ANTHROPIC_API_KEY in the Vercel project's environment variables.
import Anthropic from "@anthropic-ai/sdk";

const SUPABASE_URL = process.env.SUPABASE_URL || "https://vtgqdntvsittosumkded.supabase.co";
const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY || "sb_publishable_0NqX-yK_IbYdT1ARhqY9yQ_Z2Jik8tU";
const DAILY_LIMIT = Number(process.env.AI_DAILY_LIMIT || 40);
const SITE_LIMIT = Number(process.env.AI_SITE_DAILY_LIMIT || 600);
const SYSTEM = "You help a student prepare for GATE CSE 2027 (organised by IIT Madras). Be precise and concise. Use $...$ for inline maths. Never present invented questions as real past-year questions.";

const send = (res, code, body) => res.status(code).json(body);

function toMessages(input, images) {
  let msgs = typeof input === "string" ? [{ role: "user", content: input }]
    : Array.isArray(input) ? input.filter(m => m && (m.role === "user" || m.role === "assistant") && typeof m.content === "string").map(m => ({ role: m.role, content: m.content }))
    : [];
  while (msgs.length && msgs[0].role !== "user") msgs.shift();
  if (!msgs.length || msgs[msgs.length - 1].role !== "user") return null;
  if (Array.isArray(images) && images.length) {
    const last = msgs[msgs.length - 1];
    const imgs = images.slice(0, 6).filter(i => i && typeof i.data === "string" && /^image\/(png|jpeg|gif|webp)$/.test(i.media_type))
      .map(i => ({ type: "image", source: { type: "base64", media_type: i.media_type, data: i.data } }));
    last.content = [...imgs, { type: "text", text: last.content }];
  }
  return msgs;
}

function parseJson(text) {
  const t = text.trim().replace(/^```(?:json)?\s*/i, "").replace(/```\s*$/, "");
  try { return JSON.parse(t); } catch {}
  const s = t.search(/[\[{]/); const e = Math.max(t.lastIndexOf("]"), t.lastIndexOf("}"));
  if (s >= 0 && e > s) return JSON.parse(t.slice(s, e + 1));
  throw new Error("Claude did not return JSON");
}

export default async function handler(req, res) {
  if (req.method !== "POST") return send(res, 405, { error: "POST only" });
  const ip = String(req.headers["x-forwarded-for"] || req.headers["x-real-ip"] || "unknown").split(",")[0].trim().slice(0, 64);
  if (!process.env.ANTHROPIC_API_KEY) return send(res, 503, { error: "Claude is not set up on this site yet (missing ANTHROPIC_API_KEY).", code: "setup" });
  const used = await fetch(SUPABASE_URL + "/rest/v1/rpc/bump_ai_usage_ip", { method: "POST", headers: { apikey: SUPABASE_ANON_KEY, authorization: "Bearer " + SUPABASE_ANON_KEY, "content-type": "application/json" }, body: JSON.stringify({ p_ip: ip }) }).catch(() => null);
  if (used && used.ok) {
    const r = await used.json();
    if (r && r.mine > DAILY_LIMIT) return send(res, 429, { error: `Daily Claude limit reached (${DAILY_LIMIT}). It resets tomorrow.`, code: "rate_limited" });
    if (r && r.total > SITE_LIMIT) return send(res, 429, { error: "The site's Claude limit for today is used up. Try again tomorrow.", code: "rate_limited" });
  }

  const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : (req.body || {});
  const messages = toMessages(body.input, body.images);
  if (!messages) return send(res, 400, { error: "Nothing to ask" });
  const json = !!body.json;

  const client = new Anthropic();
  try {
    const msg = await client.beta.messages.create({
      model: "claude-opus-5-5",
      max_tokens: 16000,
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      output_config: { effort: body.tier === "complex" ? "high" : "medium" },
      system: json ? SYSTEM + " Reply with only valid JSON, no prose and no code fences." : SYSTEM,
      messages,
    });
    if (msg.stop_reason === "refusal") return send(res, 422, { error: "Claude declined this request.", code: "refusal" });
    const text = msg.content.filter(b => b.type === "text").map(b => b.text).join("");
    if (json) return send(res, 200, { data: parseJson(text) });
    return send(res, 200, { text });
  } catch (e) {
    if (e instanceof Anthropic.RateLimitError) return send(res, 429, { error: "Claude is busy right now. Try again in a minute.", code: "rate_limited" });
    if (e instanceof Anthropic.AuthenticationError) return send(res, 503, { error: "The site's Anthropic API key is invalid.", code: "setup" });
    if (e instanceof Anthropic.APIError) return send(res, 502, { error: "Claude request failed (" + e.status + ").", code: "api" });
    return send(res, 500, { error: e.message || "Server error" });
  }
}
