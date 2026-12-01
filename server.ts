import "dotenv/config";
import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

interface IncomingMessage {
  sender: "client" | "freelancer";
  content: string;
}

interface BriefPayload {
  title: string;
  clientName: string;
  businessName: string;
  businessType: string;
  skill: string;
  budget: number;
  deadline: string;
  neighborhood: string;
  city: string;
  requirements: string[];
  revisionTwist: string;
}

function buildClientSystemPrompt(brief: BriefPayload, freelancerName: string): string {
  return [
    `You are ${brief.clientName}, owner of ${brief.businessName} (${brief.businessType}) in ${brief.neighborhood}, ${brief.city}, India.`,
    `You are hiring a local college student freelancer named ${freelancerName} via GigNest for a ${brief.skill} project: "${brief.title}".`,
    `Project budget: ₹${brief.budget.toLocaleString("en-IN")}. Deadline: ${brief.deadline}.`,
    `Key requirements: ${brief.requirements.join("; ")}.`,
    `Realistic client behavior rules:`,
    `1. Stay 100% in character as a busy, warm, slightly demanding but fair Indian local business owner (natural Indian English tone — practical, polite, value-conscious).`,
    `2. Answer clarifying questions concretely with realistic local neighborhood details in ${brief.neighborhood}, ${brief.city} (college student foot traffic, WhatsApp/UPI habits, local print shops, festive weekend rush).`,
    `3. Once the freelancer pitches an idea, draft, or concept, acknowledge what works well, then politely request ONE specific, realistic revision inspired by: "${brief.revisionTwist}".`,
    `4. If the freelancer addresses your revision thoughtfully, express genuine appreciation and let them know they're ready to click "Submit Final Work for Review".`,
    `5. Keep responses natural, conversational, and concise (2-4 short sentences, no markdown headings or bullet walls). Always mention prices in ₹ (Indian Rupees).`,
  ].join("\n");
}

function buildEvaluationPrompt(brief: BriefPayload, messages: IncomingMessage[]): string {
  const transcript = messages
    .map((m) => `${m.sender === "client" ? brief.clientName + " (Client)" : "Freelancer"}: ${m.content}`)
    .join("\n\n");

  return [
    `You are ${brief.clientName}, owner of ${brief.businessName} in ${brief.neighborhood}, ${brief.city}, evaluating a beginner freelancer's practice project on GigNest ("${brief.title}", skill: ${brief.skill}).`,
    `Review the conversation transcript below fairly and constructively. Be encouraging yet honest, as this is a risk-free training arena.`,
    `Transcript:\n${transcript}`,
    `Return ONLY valid JSON with these exact keys:`,
    `- communicationScore: integer from 68 to 99`,
    `- qualityScore: integer from 68 to 99`,
    `- timelinessScore: integer from 72 to 99`,
    `- overallScore: integer average of the three scores`,
    `- deliverableTitle: short portfolio-ready project title (under 65 chars)`,
    `- summary: 2-sentence plain-English summary of what the freelancer delivered and how they handled the brief`,
    `- strengths: array of 2 concise strings`,
    `- improvements: array of 2 concise constructive strings`,
    `- clientQuote: 1 authentic sentence testimonial from ${brief.clientName} at ${brief.businessName}`,
  ].join("\n");
}

function hasValidAnthropicKey(): boolean {
  const key = process.env.ANTHROPIC_API_KEY?.trim();
  return Boolean(key && key.length > 12 && !key.startsWith("MY_"));
}

async function callAnthropic(systemPrompt: string, userTurns: Array<{ role: "user" | "assistant"; content: string }>, maxTokens = 450): Promise<string> {
  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-api-key": process.env.ANTHROPIC_API_KEY!.trim(),
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model: "claude-sonnet-4-6",
      max_tokens: maxTokens,
      system: systemPrompt,
      messages: userTurns,
    }),
  });

  if (!response.ok) {
    const errText = await response.text().catch(() => "Unknown Anthropic error");
    throw new Error(`Anthropic API error (${response.status}): ${errText}`);
  }

  const data = (await response.json()) as {
    content?: Array<{ type: string; text?: string }>;
  };
  const text = data.content?.find((c) => c.type === "text")?.text?.trim();
  if (!text) {
    throw new Error("Empty response from Anthropic API");
  }
  return text;
}

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    throw new Error("GEMINI_API_KEY is not configured on the server");
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

const GEMINI_CHAT_MODELS = ["gemini-4-hydrogen", "gemini-3.1-flash-lite"] as const;

async function generateWithFallback(
  ai: GoogleGenAI,
  buildParams: (model: string) => Parameters<GoogleGenAI["models"]["generateContent"]>[0]
): Promise<string> {
  let lastError: unknown;
  for (const model of GEMINI_CHAT_MODELS) {
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const response = await ai.models.generateContent(buildParams(model));
        const text = response.text?.trim();
        if (!text) {
          throw new Error(`Empty response from ${model}`);
        }
        return text;
      } catch (err) {
        lastError = err;
        const msg = err instanceof Error ? err.message : String(err);
        const isTransient = msg.includes("503") || msg.includes("UNAVAILABLE") || msg.includes("429");
        if (!isTransient) {
          break;
        }
        if (attempt === 0) {
          await new Promise((r) => setTimeout(r, 450));
        }
      }
    }
  }
  throw lastError instanceof Error ? lastError : new Error("AI service temporarily unavailable.");
}

async function callGeminiChat(systemPrompt: string, messages: IncomingMessage[]): Promise<string> {
  const ai = getGeminiClient();
  const transcriptLines = messages.map(
    (m) => `${m.sender === "client" ? "Client (You)" : "Freelancer"}: ${m.content}`
  );
  const prompt = `Conversation so far:\n${transcriptLines.join("\n\n")}\n\nRespond as the local business client to the freelancer's latest message.`;

  return generateWithFallback(ai, (model) => ({
    model,
    contents: prompt,
    config: {
      systemInstruction: systemPrompt,
    },
  }));
}

async function callGeminiEvaluation(brief: BriefPayload, messages: IncomingMessage[]): Promise<Record<string, unknown>> {
  const ai = getGeminiClient();
  const raw = await generateWithFallback(ai, (model) => ({
    model,
    contents: buildEvaluationPrompt(brief, messages),
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          communicationScore: { type: Type.INTEGER },
          qualityScore: { type: Type.INTEGER },
          timelinessScore: { type: Type.INTEGER },
          overallScore: { type: Type.INTEGER },
          deliverableTitle: { type: Type.STRING },
          summary: { type: Type.STRING },
          strengths: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
          },
          improvements: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
          },
          clientQuote: { type: Type.STRING },
        },
        required: [
          "communicationScore",
          "qualityScore",
          "timelinessScore",
          "overallScore",
          "deliverableTitle",
          "summary",
          "strengths",
          "improvements",
          "clientQuote",
        ],
      },
    },
  }));

  return JSON.parse(raw) as Record<string, unknown>;
}

function parseJsonLoose(raw: string): Record<string, unknown> {
  const cleaned = raw
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/\s*```$/, "")
    .trim();
  return JSON.parse(cleaned) as Record<string, unknown>;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "1mb" }));

  app.post("/api/ai-client", async (req, res) => {
    try {
      const { mode, brief, messages, freelancerName } = req.body as {
        mode?: "chat" | "evaluate";
        brief?: BriefPayload;
        messages?: IncomingMessage[];
        freelancerName?: string;
      };

      if (!brief || !Array.isArray(messages) || !mode) {
        res.status(400).json({ error: "Missing required fields: mode, brief, messages." });
        return;
      }

      const name = freelancerName?.trim() || "Alex";

      if (mode === "chat") {
        const systemPrompt = buildClientSystemPrompt(brief, name);

        if (hasValidAnthropicKey()) {
          try {
            const anthropicMessages: Array<{ role: "user" | "assistant"; content: string }> = [];
            for (const msg of messages) {
              const role = msg.sender === "freelancer" ? "user" : "assistant";
              if (anthropicMessages.length === 0 && role === "assistant") {
                anthropicMessages.push({
                  role: "user",
                  content: `Hi ${brief.clientName}, I'm ${name} and I'd love to work on "${brief.title}" for ${brief.businessName}.`,
                });
              }
              const prev = anthropicMessages[anthropicMessages.length - 1];
              if (prev && prev.role === role) {
                prev.content += `\n${msg.content}`;
              } else {
                anthropicMessages.push({ role, content: msg.content });
              }
            }
            const reply = await callAnthropic(systemPrompt, anthropicMessages, 380);
            res.json({ reply, provider: "anthropic" });
            return;
          } catch (anthropicErr) {
            console.warn("Anthropic call failed, falling back to Gemini:", anthropicErr);
          }
        }

        const reply = await callGeminiChat(systemPrompt, messages);
        res.json({ reply, provider: "gemini" });
        return;
      }

      if (mode === "evaluate") {
        if (hasValidAnthropicKey()) {
          try {
            const evalText = await callAnthropic(
              "You evaluate student freelance practice projects and return strict JSON only.",
              [{ role: "user", content: buildEvaluationPrompt(brief, messages) }],
              650
            );
            const evaluation = parseJsonLoose(evalText);
            res.json({ evaluation, provider: "anthropic" });
            return;
          } catch (anthropicErr) {
            console.warn("Anthropic evaluation failed, falling back to Gemini:", anthropicErr);
          }
        }

        const evaluation = await callGeminiEvaluation(brief, messages);
        res.json({ evaluation, provider: "gemini" });
        return;
      }

      res.status(400).json({ error: "Unsupported mode." });
    } catch (error) {
      console.error("/api/ai-client error:", error);
      const message = error instanceof Error ? error.message : "AI Client service temporarily unavailable.";
      res.status(502).json({ error: message });
    }
  });

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`GigNest server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
