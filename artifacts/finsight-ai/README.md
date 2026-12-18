# FinSight AI

FinSight AI turns transaction CSV files into spending analytics, charts, and reports. CSV parsing and calculations run in the browser; this MVP does not upload transaction rows or use a server-side database.

## Run in Replit

Open the FinSight AI preview and use the managed `artifacts/finsight-ai: web` workflow. The AI endpoint is served by the shared `artifacts/api-server: API Server` workflow.

## Optional AI insights

Add `OPENROUTER_API_KEY` through Replit Secrets to enable the AI assistant. The key is read only by the API server and is never sent to the browser. `OPENROUTER_MODEL` is optional; when omitted, the server uses `openai/gpt-4o-mini`.

Before making an AI request, the app asks for consent and sends an aggregated analytics summary—not the raw transaction list—to OpenRouter. If AI is not configured or unavailable, CSV analysis and other dashboard features remain available.

## Local data and privacy

Imported transactions, budgets, goals, and preferences are stored in this browser's local storage. They are not synced between browsers or backed up on a server. Avoid using shared devices for sensitive financial data, and use Settings to clear local data.

The included demo dataset is fictional and is labeled as sample data.