import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { extname, join, normalize, resolve } from "node:path";

const root = resolve(process.cwd());
const port = Number(process.env.PORT || 4173);
const MIROMIND_API_URL = "https://api.miromind.ai/v1/chat/completions";
const DEFAULT_MODEL = "mirothinker-1-7-deepresearch";

const mimeTypes = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".svg": "image/svg+xml"
};

function sendJson(response, status, payload) {
  response.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store"
  });
  response.end(JSON.stringify(payload));
}

function readRequestBody(request) {
  return new Promise((resolveBody, rejectBody) => {
    let body = "";
    request.on("data", (chunk) => {
      body += chunk;
      if (body.length > 2_000_000) {
        request.destroy();
        rejectBody(new Error("Request body too large"));
      }
    });
    request.on("end", () => {
      try {
        resolveBody(body ? JSON.parse(body) : {});
      } catch {
        resolveBody({ raw_body: body });
      }
    });
    request.on("error", rejectBody);
  });
}

async function handleMiroMind(request, response) {
  if (request.method !== "POST") {
    sendJson(response, 405, { error: "Method not allowed" });
    return;
  }

  const apiKey = process.env.MIROMIND_API_KEY;
  if (!apiKey) {
    sendJson(response, 500, { error: "Missing MIROMIND_API_KEY. Start with start-live-demo.ps1 or set the environment variable." });
    return;
  }

  const userProfile = await readRequestBody(request);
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
        Authorization: `Bearer ${apiKey}`,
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
      sendJson(response, miroResponse.status, errorPayload);
      return;
    }

    const data = await miroResponse.json();
    const content = data.choices?.[0]?.message?.content || "";
    sendJson(response, 200, { ok: true, model, content, raw: data });
  } catch (error) {
    sendJson(response, 500, { error: error.message });
  }
}

async function handleStatic(request, response) {
  const url = new URL(request.url, "http://127.0.0.1");
  const rawPath = url.pathname === "/" ? "/index.html" : decodeURIComponent(url.pathname);
  const safePath = normalize(rawPath).replace(/^([.][.][\\/])+/, "");
  const filePath = resolve(join(root, safePath));

  if (!filePath.startsWith(root) || !existsSync(filePath)) {
    response.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    response.end("Not found");
    return;
  }

  const content = await readFile(filePath);
  response.writeHead(200, {
    "Content-Type": mimeTypes[extname(filePath).toLowerCase()] || "application/octet-stream",
    "Cache-Control": "no-store"
  });
  response.end(content);
}

const server = createServer(async (request, response) => {
  try {
    if (request.url?.startsWith("/api/miromind-forecast")) {
      await handleMiroMind(request, response);
      return;
    }
    await handleStatic(request, response);
  } catch (error) {
    sendJson(response, 500, { error: error.message });
  }
});

server.listen(port, "127.0.0.1", () => {
  console.log(`AI Life Arena live demo running at http://127.0.0.1:${port}`);
  console.log("Open the URL, complete the assessment, then click Forecast > Run Live MiroMind Research.");
});
