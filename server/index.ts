import express from "express";
import { GoogleGenAI, Type } from "@google/genai";
import { config } from "dotenv";

config({ path: ".env.local" });
config();

const app = express();
const port = Number(process.env.PORT ?? 8787);
const model = "gemini-3-flash-preview";

app.use(express.json({ limit: "1mb" }));

type LearningStyle = "beginner" | "intermediate" | "advanced" | "visual-learner" | "story-teller";

function getClientFromRequest(req: express.Request) {
  const apiKey = String(req.header("x-gemini-api-key") ?? "").trim();
  if (!apiKey) {
    return null;
  }
  return new GoogleGenAI({ apiKey });
}

app.get("/api/health", (_req, res) => {
  res.json({ ok: true });
});

app.post("/api/tutor", async (req, res) => {
  const ai = getClientFromRequest(req);
  if (!ai) return res.status(401).json({ error: "Set API key from the API Key tab first." });
  const concept = String(req.body?.concept ?? "").trim();
  const style = String(req.body?.style ?? "intermediate") as LearningStyle;

  if (!concept) return res.status(400).json({ error: "Concept is required." });

  const prompt = `Explain the following concept: "${concept}".
Target learning style: ${style}.
Make it engaging, clear, and use analogies where appropriate.
Use Markdown for formatting.`;

  try {
    const response = await ai.models.generateContent({ model, contents: prompt });
    res.json({ text: response.text ?? "No explanation generated." });
  } catch {
    res.status(502).json({ error: "Failed to generate tutor response." });
  }
});

app.post("/api/quiz", async (req, res) => {
  const ai = getClientFromRequest(req);
  if (!ai) return res.status(401).json({ error: "Set API key from the API Key tab first." });
  const topic = String(req.body?.topic ?? "").trim();
  const count = Math.min(10, Math.max(1, Number(req.body?.count ?? 5)));

  if (!topic) return res.status(400).json({ error: "Topic is required." });

  try {
    const response = await ai.models.generateContent({
      model,
      contents: `Generate a quiz with ${count} multiple choice questions about "${topic}".`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              question: { type: Type.STRING },
              options: { type: Type.ARRAY, items: { type: Type.STRING } },
              correctAnswer: { type: Type.INTEGER },
              explanation: { type: Type.STRING },
            },
            required: ["question", "options", "correctAnswer", "explanation"],
          },
        },
      },
    });
    res.json({ data: JSON.parse(response.text ?? "[]") });
  } catch {
    res.status(502).json({ error: "Failed to generate quiz." });
  }
});

app.post("/api/planner", async (req, res) => {
  const ai = getClientFromRequest(req);
  if (!ai) return res.status(401).json({ error: "Set API key from the API Key tab first." });
  const topic = String(req.body?.topic ?? "").trim();
  const durationDays = Math.min(60, Math.max(1, Number(req.body?.durationDays ?? 7)));

  if (!topic) return res.status(400).json({ error: "Topic is required." });

  try {
    const response = await ai.models.generateContent({
      model,
      contents: `Create a ${durationDays}-day study plan for "${topic}".`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              day: { type: Type.STRING },
              topic: { type: Type.STRING },
              activities: { type: Type.ARRAY, items: { type: Type.STRING } },
            },
            required: ["day", "topic", "activities"],
          },
        },
      },
    });
    res.json({ data: JSON.parse(response.text ?? "[]") });
  } catch {
    res.status(502).json({ error: "Failed to generate study plan." });
  }
});

app.post("/api/doubt", async (req, res) => {
  const ai = getClientFromRequest(req);
  if (!ai) return res.status(401).json({ error: "Set API key from the API Key tab first." });
  const doubt = String(req.body?.doubt ?? "").trim();
  const context = String(req.body?.context ?? "").trim();
  if (!doubt) return res.status(400).json({ error: "Doubt is required." });

  const prompt = `Solve the following doubt: "${doubt}".
${context ? `Context: ${context}` : ""}
Provide a step-by-step explanation if it's a problem, or a clear concise answer if it's a question.
Use Markdown.`;

  try {
    const response = await ai.models.generateContent({ model, contents: prompt });
    res.json({ text: response.text ?? "No solution generated." });
  } catch {
    res.status(502).json({ error: "Failed to solve doubt." });
  }
});

app.post("/api/flashcards", async (req, res) => {
  const ai = getClientFromRequest(req);
  if (!ai) return res.status(401).json({ error: "Set API key from the API Key tab first." });
  const topic = String(req.body?.topic ?? "").trim();
  const count = Math.min(30, Math.max(1, Number(req.body?.count ?? 10)));
  if (!topic) return res.status(400).json({ error: "Topic is required." });

  try {
    const response = await ai.models.generateContent({
      model,
      contents: `Generate ${count} flashcards for the topic: "${topic}". Each flashcard should have a 'front' and 'back'.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              front: { type: Type.STRING },
              back: { type: Type.STRING },
            },
            required: ["front", "back"],
          },
        },
      },
    });
    res.json({ data: JSON.parse(response.text ?? "[]") });
  } catch {
    res.status(502).json({ error: "Failed to generate flashcards." });
  }
});

app.post("/api/code/review", async (req, res) => {
  const ai = getClientFromRequest(req);
  if (!ai) return res.status(401).json({ error: "Set API key from the API Key tab first." });
  const code = String(req.body?.code ?? "");
  const language = String(req.body?.language ?? "javascript");
  if (!code.trim()) return res.status(400).json({ error: "Code is required." });

  const prompt = `Review the following ${language} code and provide feedback on correctness, efficiency, and readability.
Code:
\`\`\`${language}
${code.slice(0, 12000)}
\`\`\`
Provide a clear, constructive review with suggestions for improvement. Use Markdown.`;

  try {
    const response = await ai.models.generateContent({ model, contents: prompt });
    res.json({ text: response.text ?? "No feedback generated." });
  } catch {
    res.status(502).json({ error: "Failed to review code." });
  }
});

async function isCompatibleApiRunning() {
  try {
    const response = await fetch(`http://localhost:${port}/api/health`);
    if (!response.ok) return false;
    const body = (await response.json()) as { ok?: boolean };
    return body.ok === true;
  } catch {
    return false;
  }
}

const server = app.listen(port, () => {
  console.log(`API server running on http://localhost:${port}`);
});

server.on("error", async (error: NodeJS.ErrnoException) => {
  if (error.code !== "EADDRINUSE") {
    console.error(error);
    process.exit(1);
  }

  const healthyServerExists = await isCompatibleApiRunning();
  if (healthyServerExists) {
    console.log(`Port ${port} is already in use by an existing API server. Reusing it.`);
    process.exit(0);
  }

  console.error(
    `Port ${port} is in use by another process that is not this API. Set a different PORT in .env.local and restart.`,
  );
  process.exit(1);
});
