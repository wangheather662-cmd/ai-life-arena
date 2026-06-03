// Vercel-compatible MiroMind DeepResearch endpoint for AI Life Arena.
// Keep MIROMIND_API_KEY on the server. Never expose it in browser JavaScript.

const MIROMIND_RESPONSES_URL = "https://api.miromind.ai/v1/responses";
const DEFAULT_MODEL = "mirothinker-1-7-deepresearch";

function normalizeBody(body) {
  if (!body) return {};
  if (typeof body === "string") {
    try {
      return JSON.parse(body);
    } catch {
      return { raw_body: body };
    }
  }
  return body;
}

function extractResponseText(data) {
  if (!data) return "";
  if (typeof data.output_text === "string" && data.output_text.trim()) return data.output_text;
  if (Array.isArray(data.output)) {
    const chunks = [];
    for (const item of data.output) {
      if (typeof item.content === "string") chunks.push(item.content);
      if (Array.isArray(item.content)) {
        for (const part of item.content) {
          if (typeof part.text === "string") chunks.push(part.text);
          if (typeof part.content === "string") chunks.push(part.content);
        }
      }
    }
    if (chunks.length) return chunks.join("\n\n");
  }
  return "";
}

export default async function handler(request, response) {
  if (request.method !== "POST") {
    response.status(405).json({ error: "Method not allowed" });
    return;
  }

  const apiKey = process.env.MIROMIND_API_KEY;
  if (!apiKey) {
    response.status(500).json({ error: "Missing MIROMIND_API_KEY" });
    return;
  }

  const userProfile = normalizeBody(request.body);
  const model = process.env.MIROMIND_MODEL || DEFAULT_MODEL;
  const prompt = [
    "You are the Deep Research engine for AI Life Arena.",
    "Use the user's assessment context to research a realistic AI-era career direction and earning potential.",
    "Return a concise English report with: primary_profile, market_evidence_summary, 90_day_direction, earning_potential_ranges, confidence_score, assumptions, risks, recommended_route, seven_day_quest, tool_stack, evidence_to_collect, and source_notes.",
    "Separate evidence from inference. Earning potential must be scenario-based ranges, not guaranteed income.",
    "",
    "User context:",
    JSON.stringify(userProfile, null, 2)
  ].join("\n");

  try {
    const miroResponse = await fetch(MIROMIND_RESPONSES_URL, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model,
        input: [
          "System: You are a careful career market researcher. Cite assumptions, separate evidence from inference, and avoid guaranteed income claims.",
          "",
          prompt
        ].join("\n"),
        background: true
      })
    });

    if (!miroResponse.ok) {
      const errorText = await miroResponse.text();
      let errorPayload = { error: errorText };
      try {
        errorPayload = JSON.parse(errorText);
      } catch {}
      response.status(miroResponse.status).json(errorPayload);
      return;
    }

    const data = await miroResponse.json();
    response.status(200).json({ ok: true, id: data.id, status: data.status || "queued", model, raw: data });
  } catch (error) {
    response.status(500).json({ error: error.message });
  }
}
