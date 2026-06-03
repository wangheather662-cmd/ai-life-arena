// Vercel-compatible MiroMind DeepResearch endpoint for AI Life Arena.
// Keep MIROMIND_API_KEY on the server. Never expose it in browser JavaScript.

const MIROMIND_API_URL = "https://api.miromind.ai/v1/chat/completions";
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
    const miroResponse = await fetch(MIROMIND_API_URL, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model,
        messages: [
          {
            role: "system",
            content: "You are a careful career market researcher. Cite assumptions, separate evidence from inference, and avoid guaranteed income claims."
          },
          {
            role: "user",
            content: prompt
          }
        ],
        temperature: 0.2,
        stream: false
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
    const content = data.choices?.[0]?.message?.content || "";
    response.status(200).json({ ok: true, model, content, raw: data });
  } catch (error) {
    response.status(500).json({ error: error.message });
  }
}
