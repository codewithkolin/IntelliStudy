export type LearningStyle = "beginner" | "intermediate" | "advanced" | "visual-learner" | "story-teller";
import { getStoredApiKey } from "./apiKey";

export interface QuizQuestion {
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
}

export interface StudyPlanItem {
  day: string;
  topic: string;
  activities: string[];
}

export interface Flashcard {
  front: string;
  back: string;
}

const MAX_INPUT_CHARS = 2000;

function truncate(input: string) {
  return input.slice(0, MAX_INPUT_CHARS).trim();
}

async function request<T>(path: string, payload: Record<string, unknown>): Promise<T> {
  const apiKey = getStoredApiKey();
  if (!apiKey) {
    throw new Error("Please add an API key from the API Key tab.");
  }

  const response = await fetch(path, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-gemini-api-key": apiKey,
    },
    body: JSON.stringify(payload),
  });

  const body = (await response.json()) as { data?: unknown; text?: unknown; error?: string };
  if (!response.ok) {
    throw new Error(body.error || "Request failed");
  }
  return body as T;
}

function isQuizQuestion(value: unknown): value is QuizQuestion {
  const v = value as QuizQuestion;
  return Boolean(
    v &&
      typeof v.question === "string" &&
      Array.isArray(v.options) &&
      v.options.length > 0 &&
      v.options.every((o) => typeof o === "string") &&
      Number.isInteger(v.correctAnswer) &&
      v.correctAnswer >= 0 &&
      v.correctAnswer < v.options.length &&
      typeof v.explanation === "string",
  );
}

function isStudyPlanItem(value: unknown): value is StudyPlanItem {
  const v = value as StudyPlanItem;
  return Boolean(
    v &&
      typeof v.day === "string" &&
      typeof v.topic === "string" &&
      Array.isArray(v.activities) &&
      v.activities.every((a) => typeof a === "string"),
  );
}

function isFlashcard(value: unknown): value is Flashcard {
  const v = value as Flashcard;
  return Boolean(v && typeof v.front === "string" && typeof v.back === "string");
}

export const tutorAgent = {
  async explainConcept(concept: string, style: LearningStyle) {
    const response = await request<{ text?: unknown }>("/api/tutor", {
      concept: truncate(concept),
      style,
    });
    return typeof response.text === "string" ? response.text : "No explanation generated.";
  },
};

export const quizAgent = {
  async generateQuiz(topic: string, count: number = 5): Promise<QuizQuestion[]> {
    const response = await request<{ data?: unknown }>("/api/quiz", {
      topic: truncate(topic),
      count,
    });
    return Array.isArray(response.data) ? response.data.filter(isQuizQuestion) : [];
  },
};

export const plannerAgent = {
  async generatePlan(topic: string, durationDays: number = 7): Promise<StudyPlanItem[]> {
    const response = await request<{ data?: unknown }>("/api/planner", {
      topic: truncate(topic),
      durationDays,
    });
    return Array.isArray(response.data) ? response.data.filter(isStudyPlanItem) : [];
  },
};

export const doubtSolverAgent = {
  async solve(doubt: string, context?: string) {
    const response = await request<{ text?: unknown }>("/api/doubt", {
      doubt: truncate(doubt),
      context: context ? truncate(context) : "",
    });
    return typeof response.text === "string" ? response.text : "No solution generated.";
  },
};

export const flashcardAgent = {
  async generateFlashcards(topic: string, count: number = 10): Promise<Flashcard[]> {
    const response = await request<{ data?: unknown }>("/api/flashcards", {
      topic: truncate(topic),
      count,
    });
    return Array.isArray(response.data) ? response.data.filter(isFlashcard) : [];
  },
};

export const codeMentorAgent = {
  async reviewCode(code: string, language: string) {
    const response = await request<{ text?: unknown }>("/api/code/review", {
      code: code.slice(0, 12000),
      language,
    });
    return typeof response.text === "string" ? response.text : "No feedback generated.";
  },
  async explainError(error: string, code: string, language: string) {
    const response = await request<{ text?: unknown }>("/api/code/review", {
      code: `Error:\n${error}\n\nCode:\n${code}`.slice(0, 12000),
      language,
    });
    return typeof response.text === "string" ? response.text : "No explanation generated.";
  },
};
