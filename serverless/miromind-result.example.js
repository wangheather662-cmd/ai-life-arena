// Vercel-compatible MiroMind DeepResearch result polling endpoint.
// Keep MIROMIND_API_KEY on the server. Never expose it in browser JavaScript.

const MIROMIND_RESPONSES_URL = "https://api.miromind.ai/v1/responses";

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
  if (request.method !== "GET") {
    response.status(405).json({ error: "Method not allowed" });
    return;
  }

  const apiKey = process.env.MIROMIND_API_KEY;
  if (!apiKey) {
    response.status(500).json({ error: "Missing MIROMIND_API_KEY" });
    return;
  }

  const id = request.query?.id;
  if (!id) {
    response.status(400).json({ error: "Missing response id" });
    return;
  }

  try {
    const miroResponse = await fetch(`${MIROMIND_RESPONSES_URL}/${encodeURIComponent(id)}`, {
      method: "GET",
      headers: {
        "Authorization": `Bearer ${apiKey}`
      }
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
    response.status(200).json({
      ok: true,
      id,
      status: data.status || "unknown",
      content: extractResponseText(data),
      raw: data
    });
  } catch (error) {
    response.status(500).json({ error: error.message });
  }
}
