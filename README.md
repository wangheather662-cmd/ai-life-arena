# AI Life Arena

AI Life Arena is a MiroMind Deep Research-powered Life & Career Compass that turns a short self-assessment into AI-era career directions, market evidence, and earning potential forecasts.

## What It Does

- Captures user signals across goals, constraints, strengths, AI leverage, work style, and preferred proof.
- Scores answers into six route profiles: AI Product Builder, Automation Architect, Creator-Led Operator, Research Navigator, Human-Centered AI Coach, and Career Strategist.
- Uses a MiroMind API-ready DeepResearch layer to investigate role demand, skill trends, pricing signals, comparable offers, and business model evidence.
- Generates a personalized forecast report with readiness dimensions, recommended role lane, earning potential range, confidence score, assumptions, risks, tool stack, 7-day action quest, and validation plan.
- Runs as a static demo on GitHub Pages or as a Vercel app with a live MiroMind API route.

## Hackathon Tracks

- Application: a working interactive product experience.
- DeepResearch: MiroMind API is the core research engine for market evidence and forecast generation.

## Tech Stack

HTML5, CSS3, Vanilla JavaScript, Playwright, MiroMind API, mirothinker-1-7-deepresearch, Vercel Serverless Functions, JSON Schema, GitHub Pages-compatible static demo.

## Run Locally

Open `index.html` in a browser for the static demo. Live MiroMind calls require deployment with a serverless endpoint and `MIROMIND_API_KEY`.

## Run Live MiroMind Calls Locally

On Windows PowerShell:

1. Open the repo folder.
2. Run `./start-live-demo.ps1`.
3. Paste `MIROMIND_API_KEY` when prompted.
4. Open `http://127.0.0.1:4173`.
5. Complete the assessment, open `Forecast`, and click `Run Live MiroMind Research`.

The key is only stored in the current PowerShell process environment and is not written to source files.

## Live MiroMind API Deployment

Deploy this repo to Vercel and set environment variables:

- `MIROMIND_API_KEY` - required, stored only on the server.
- `MIROMIND_MODEL` - optional, defaults to `mirothinker-1-7-deepresearch`.

After deployment, the Forecast tab's `Run Live MiroMind Research` button posts the assessment payload to:

`/api/miromind-forecast`

That endpoint creates a MiroMind background research job and returns quickly. The browser then polls:

`/api/miromind-result?id=RESPONSE_ID`

The repo includes `vercel.json` to run the API function from Vercel `iad1` by default. If MiroMind still returns `region_not_supported`, the restriction is likely tied to the account or MiroMind service availability, not this code.

## Troubleshooting

- `Vercel Runtime Timeout`: use the current async Responses API version. DeepResearch can take longer than 60 seconds, so synchronous Chat Completions may time out.
- `region_not_supported`: the backend reached MiroMind, but the current network/account region is not supported by the service. Use a supported deployment region/account or contact MiroMind for access. The product still shows the built-in forecast fallback.
- `Missing MIROMIND_API_KEY`: set the server-side environment variable before running the live API mode.
- API keys must never be committed to the repo or pasted into browser JavaScript.

## Suggested MiroMind DeepResearch Flow

1. Collect assessment answers and optional free-text context.
2. Use the transparent scoring engine as grounding data.
3. Send structured JSON to a serverless endpoint.
4. The serverless endpoint calls MiroMind DeepResearch with research tasks for role demand, skill trends, income benchmarks, pricing signals, and comparable offers.
5. Return a personalized report with cited evidence, scenario-based earning ranges, assumptions, risks, and next experiments.
6. Follow up weekly with progress checks and forecast updates.

## Demo Assets

- `index.html` - static product demo
- `assets/ai-life-arena-logo.png` - project logo
- `project.schema.json` - sample structured output schema for a future AI workflow
- `local-server.mjs` - local live API test server
- `start-live-demo.ps1` - Windows PowerShell launcher that asks for the API key securely
- `api/miromind-forecast.js` - Vercel route that creates a MiroMind background research job
- `api/miromind-result.js` - Vercel route that polls the background research result
- `serverless/miromind-forecast.example.js` - portable backend adapter reference
