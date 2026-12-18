import { Router, type IRouter } from "express";
import {
  CreateFinancialInsightBody,
  CreateFinancialInsightResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

const MODEL = process.env.OPENROUTER_MODEL ?? "openai/gpt-4o-mini";
const COMPLETIONS_URL = "https://openrouter.ai/api/v1/chat/completions";

router.post("/openrouter/insights", async (req, res): Promise<void> => {
  const input = CreateFinancialInsightBody.safeParse(req.body);
  if (!input.success) {
    res.status(400).json({
      error: "The insight request is invalid. Check the question and try again.",
    });
    return;
  }

  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) {
    res.status(503).json({
      error:
        "AI insights are not configured. Add OPENROUTER_API_KEY in Replit Secrets to enable them.",
    });
    return;
  }

  try {
    const response = await fetch(COMPLETIONS_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "X-Title": "FinSight AI",
      },
      body: JSON.stringify({
        model: MODEL,
        max_tokens: 8192,
        temperature: 0.2,
        messages: [
          {
            role: "system",
            content:
              "You are FinSight Intelligence, a careful personal-finance analyst. Answer using only the supplied aggregated analytics summary. Do not invent transactions, values, or unavailable comparisons. Explain the relevant calculation briefly, distinguish facts from estimates, and keep suggestions practical and nonjudgmental. Do not promise financial outcomes or provide personalized investment advice. State when the summary does not contain enough information.",
          },
          {
            role: "user",
            content: `Question: ${input.data.question}\n\nAggregated analytics summary (not raw transactions):\n${JSON.stringify(input.data.summary)}`,
          },
        ],
      }),
      signal: AbortSignal.timeout(45_000),
    });

    if (!response.ok) {
      req.log.warn(
        { status: response.status },
        "OpenRouter returned an unsuccessful response",
      );
      res.status(503).json({
        error:
          response.status === 429
            ? "OpenRouter is temporarily rate-limiting requests. Please try again shortly."
            : response.status === 401
              ? "OpenRouter did not accept the configured credentials. Check the Replit Secret and try again."
              : "The AI service is temporarily unavailable. Your dashboard and analytics are unaffected.",
      });
      return;
    }

    const result: unknown = await response.json();
    const content = extractAnswer(result);
    if (!content) {
      req.log.warn("OpenRouter returned no answer content");
      res.status(503).json({
        error: "The AI service returned an empty answer. Please try again.",
      });
      return;
    }

    res.json(
      CreateFinancialInsightResponse.parse({ answer: content, model: MODEL }),
    );
  } catch (error) {
    const timedOut =
      error instanceof Error &&
      (error.name === "TimeoutError" || error.name === "AbortError");
    req.log.warn(
      { timedOut },
      "Unable to complete OpenRouter insight request",
    );
    res.status(503).json({
      error: timedOut
        ? "The AI request took too long. Please try again."
        : "The AI service could not be reached. Your dashboard and analytics are unaffected.",
    });
  }
});

function extractAnswer(result: unknown): string | null {
  if (!result || typeof result !== "object") return null;
  const choices = (result as { choices?: unknown }).choices;
  if (!Array.isArray(choices) || choices.length === 0) return null;
  const first = choices[0] as { message?: { content?: unknown } };
  return typeof first?.message?.content === "string"
    ? first.message.content.trim() || null
    : null;
}

export default router;