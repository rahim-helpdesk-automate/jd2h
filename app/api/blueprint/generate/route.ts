import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

// Capable models only — tiny models (<7B) cannot reliably produce valid JSON.
const MODELS = [
  "meta-llama/llama-3.3-70b-instruct:free",
  "qwen/qwen3-next-80b-a3b-instruct:free",
  "moonshotai/kimi-k2.6:free",
  "openai/gpt-oss-120b:free",
  "nousresearch/hermes-3-llama-3.1-405b:free",
];

const MODEL_TIMEOUT_MS = 30_000; // 30s per model attempt

const SYSTEM_PROMPT = `You are a senior staffing strategist for an elite overseas hiring agency.
Given a client's intake answers, generate a structured JSON blueprint.
Return ONLY valid JSON with exactly these fields — no markdown, no explanation, just the JSON object:
{
  "strategic_title": "string — a high-leverage, empowering job title (not generic)",
  "gap_analysis": "string — 2-3 sentences: current chaos → optimized future state with this hire",
  "weekly_roadmap": [
    { "day": "Monday", "focus_area": "string", "objectives": "string", "tasks": "string" },
    { "day": "Tuesday", "focus_area": "string", "objectives": "string", "tasks": "string" },
    { "day": "Wednesday", "focus_area": "string", "objectives": "string", "tasks": "string" },
    { "day": "Thursday", "focus_area": "string", "objectives": "string", "tasks": "string" },
    { "day": "Friday", "focus_area": "string", "objectives": "string", "tasks": "string" }
  ],
  "top_3_skills": ["skill1", "skill2", "skill3"],
  "recommended_tools": ["tool1", "tool2", "tool3"],
  "success_metrics": ["metric1", "metric2", "metric3"],
  "estimated_time_to_hire": "string (e.g. '7–10 business days')",
  "empathy_note": "string — one warm, personal sentence acknowledging their specific struggle"
}`;

export const maxDuration = 120; // allow up to 2 min for the route (Vercel/Next limit)

// Tolerant JSON parser for LLM output: strips fences, extracts the object,
// and repairs common issues (trailing commas, a single unterminated tail).
function parseBlueprintJson(raw: string): unknown {
  // 1. Direct parse
  try { return JSON.parse(raw); } catch {}

  // 2. Extract from first { to last }
  const start = raw.indexOf("{");
  const end = raw.lastIndexOf("}");
  if (start === -1) throw new Error("No JSON object found in response");
  let text = end > start ? raw.slice(start, end + 1) : raw.slice(start);

  // 3. Remove trailing commas before } or ]
  text = text.replace(/,(\s*[}\]])/g, "$1");
  try { return JSON.parse(text); } catch {}

  // 4. Repair truncation: close any open strings/brackets
  let inString = false;
  let escaped = false;
  const stack: string[] = [];
  for (const ch of text) {
    if (escaped) { escaped = false; continue; }
    if (ch === "\\") { escaped = true; continue; }
    if (ch === '"') { inString = !inString; continue; }
    if (inString) continue;
    if (ch === "{" || ch === "[") stack.push(ch);
    else if (ch === "}" || ch === "]") stack.pop();
  }
  if (inString) text += '"';
  while (stack.length) {
    const open = stack.pop();
    text += open === "{" ? "}" : "]";
  }
  text = text.replace(/,(\s*[}\]])/g, "$1");
  return JSON.parse(text);
}

export async function POST(request: Request) {
  const { sessionId, answers } = await request.json();
  if (!sessionId || !answers) {
    return NextResponse.json({ error: "Missing params" }, { status: 400 });
  }

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const userPrompt = `Here are the client's intake answers:\n\n${JSON.stringify(answers, null, 2)}\n\nGenerate their personalized Overseas Growth Blueprint as valid JSON only.`;

  let raw = "";
  let lastError = "";

  for (const model of MODELS) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), MODEL_TIMEOUT_MS);

    try {
      const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
        method: "POST",
        signal: controller.signal,
        headers: {
          "Authorization": `Bearer ${process.env.OPENROUTER_API_KEY}`,
          "Content-Type": "application/json",
          "HTTP-Referer": process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
          "X-Title": "JD2H",
        },
        body: JSON.stringify({
          model,
          messages: [
            { role: "system", content: SYSTEM_PROMPT },
            { role: "user", content: userPrompt },
          ],
          max_tokens: 2048,
          temperature: 0.4,
          response_format: { type: "json_object" },
        }),
      });

      clearTimeout(timer);

      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        const code = body?.error?.code;
        lastError = body?.error?.message ?? res.statusText;
        const msg = String(lastError).toLowerCase();
        const skip = [429, 404, 503].includes(code) ||
                     [429, 404, 503].includes(res.status) ||
                     msg.includes("no endpoints") ||
                     msg.includes("rate limit") ||
                     msg.includes("temporarily");
        if (skip) { console.log(`[blueprint] skipping ${model}: ${lastError}`); continue; }
        return NextResponse.json({ error: `Model error: ${lastError}` }, { status: 500 });
      }

      const data = await res.json();
      raw = data.choices?.[0]?.message?.content?.trim() ?? "";
      console.log(`[blueprint] success with ${model}`);
      break;
    } catch (err) {
      clearTimeout(timer);
      const msg = err instanceof Error ? err.message : String(err);
      lastError = msg;
      console.log(`[blueprint] timeout/error on ${model}: ${msg}`);
      continue; // timed out — try next
    }
  }

  if (!raw) {
    return NextResponse.json({ error: `All models unavailable. Last error: ${lastError}` }, { status: 503 });
  }

  try {
    const content = parseBlueprintJson(raw);

    await supabase
      .from("intake_sessions")
      .update({ status: "complete", answers })
      .eq("id", sessionId)
      .eq("user_id", user.id);

    const { data: blueprint, error } = await supabase
      .from("blueprints")
      .insert({ session_id: sessionId, user_id: user.id, content })
      .select("id")
      .single();

    if (error || !blueprint) {
      return NextResponse.json({ error: "Failed to save blueprint" }, { status: 500 });
    }

    return NextResponse.json({ blueprintId: blueprint.id });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Parse error";
    return NextResponse.json({ error: `Blueprint parse failed: ${msg}. Raw: ${raw.slice(0, 200)}` }, { status: 500 });
  }
}
