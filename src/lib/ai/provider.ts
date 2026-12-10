/**
 * Future-ready AI provider abstraction.
 *
 * Core operation never requires a paid AI API. When a key is configured, the
 * adapters below can draft content, but every result is returned as a DRAFT
 * that a human must review and approve before it can reach the site or the
 * Google Sheet. No adapter is called during page rendering.
 */

export type DraftKind =
  | "product-description"
  | "buying-guide"
  | "seo-meta"
  | "social-post";

export interface DraftRequest {
  kind: DraftKind;
  productName?: string;
  category?: string;
  notes?: string;
  tone?: "editorial" | "practical" | "warm";
}

export interface DraftResult {
  provider: string;
  status: "draft";
  requiresHumanReview: true;
  content: string;
  createdAt: string;
}

export interface AiProvider {
  id: string;
  label: string;
  isConfigured(): boolean;
  generateDraft(request: DraftRequest): Promise<DraftResult>;
}

export class AiNotConfiguredError extends Error {
  constructor(provider: string) {
    super(
      `${provider} is not configured. Core site operation does not require AI; add an API key only when you want assisted drafting.`,
    );
    this.name = "AiNotConfiguredError";
  }
}

function buildPrompt(request: DraftRequest): string {
  return [
    "You are drafting copy for an independent Amazon affiliate product discovery site.",
    "Follow these rules: never invent prices, ratings, review counts, availability, test results, or certifications.",
    "Write original editorial copy. Do not copy Amazon listing text.",
    `Draft type: ${request.kind}.`,
    request.productName ? `Product: ${request.productName}.` : "",
    request.category ? `Category: ${request.category}.` : "",
    request.notes ? `Human notes: ${request.notes}.` : "",
    request.tone ? `Tone: ${request.tone}.` : "",
    "Return plain text only. Label uncertainty explicitly.",
  ]
    .filter(Boolean)
    .join("\n");
}

export class GeminiProvider implements AiProvider {
  id = "gemini";
  label = "Google Gemini";

  isConfigured(): boolean {
    return Boolean(process.env.GEMINI_API_KEY);
  }

  async generateDraft(request: DraftRequest): Promise<DraftResult> {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) throw new AiNotConfiguredError(this.label);
    const model = process.env.GEMINI_MODEL || "gemini-2.0-flash";
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ role: "user", parts: [{ text: buildPrompt(request) }] }],
          generationConfig: { temperature: 0.7, maxOutputTokens: 1200 },
        }),
      },
    );
    if (!response.ok) {
      throw new Error(`Gemini draft failed (${response.status})`);
    }
    const payload = (await response.json()) as {
      candidates?: { content?: { parts?: { text?: string }[] } }[];
    };
    const content =
      payload.candidates?.[0]?.content?.parts?.map((part) => part.text ?? "").join("") ?? "";
    if (!content) throw new Error("Gemini returned an empty draft");
    return {
      provider: this.id,
      status: "draft",
      requiresHumanReview: true,
      content,
      createdAt: new Date().toISOString(),
    };
  }
}

export class ClaudeProvider implements AiProvider {
  id = "claude";
  label = "Anthropic Claude";

  isConfigured(): boolean {
    return Boolean(process.env.ANTHROPIC_API_KEY);
  }

  async generateDraft(request: DraftRequest): Promise<DraftResult> {
    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey) throw new AiNotConfiguredError(this.label);
    const model = process.env.ANTHROPIC_MODEL || "claude-sonnet-4-5";
    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model,
        max_tokens: 1200,
        messages: [{ role: "user", content: buildPrompt(request) }],
      }),
    });
    if (!response.ok) {
      throw new Error(`Claude draft failed (${response.status})`);
    }
    const payload = (await response.json()) as {
      content?: { type: string; text?: string }[];
    };
    const content =
      payload.content
        ?.filter((block) => block.type === "text")
        .map((block) => block.text ?? "")
        .join("") ?? "";
    if (!content) throw new Error("Claude returned an empty draft");
    return {
      provider: this.id,
      status: "draft",
      requiresHumanReview: true,
      content,
      createdAt: new Date().toISOString(),
    };
  }
}

export function getAiProvider(): AiProvider | null {
  const gemini = new GeminiProvider();
  if (gemini.isConfigured()) return gemini;
  const claude = new ClaudeProvider();
  if (claude.isConfigured()) return claude;
  return null;
}
