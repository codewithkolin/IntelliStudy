import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });
const model = "gemini-3-flash-preview";

export type LearningStyle = "beginner" | "intermediate" | "advanced" | "visual-learner" | "story-teller";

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

export const tutorAgent = {
  async explainConcept(concept: string, style: LearningStyle) {
    const prompt = `Explain the following concept: "${concept}". 
    Target learning style: ${style}. 
    Make it engaging, clear, and use analogies where appropriate. 
    Use Markdown for formatting.`;
    
    const response = await ai.models.generateContent({
      model,
      contents: prompt,
    });
    return response.text;
  }
};

export const quizAgent = {
  async generateQuiz(topic: string, count: number = 5): Promise<QuizQuestion[]> {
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
              options: { 
                type: Type.ARRAY, 
                items: { type: Type.STRING },
                description: "Exactly 4 options"
              },
              correctAnswer: { type: Type.INTEGER, description: "Index of the correct option (0-3)" },
              explanation: { type: Type.STRING }
            },
            required: ["question", "options", "correctAnswer", "explanation"]
          }
        }
      }
    });
    return JSON.parse(response.text);
  }
};

export const plannerAgent = {
  async generatePlan(topic: string, durationDays: number = 7): Promise<StudyPlanItem[]> {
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
              day: { type: Type.STRING, description: "e.g. Day 1" },
              topic: { type: Type.STRING },
              activities: { type: Type.ARRAY, items: { type: Type.STRING } }
            },
            required: ["day", "topic", "activities"]
          }
        }
      }
    });
    return JSON.parse(response.text);
  }
};

export const doubtSolverAgent = {
  async solve(doubt: string, context?: string) {
    const prompt = `Solve the following doubt: "${doubt}". 
    ${context ? `Context: ${context}` : ""}
    Provide a step-by-step explanation if it's a problem, or a clear concise answer if it's a question.
    Use Markdown.`;
    
    const response = await ai.models.generateContent({
      model,
      contents: prompt,
    });
    return response.text;
  }
};

export const flashcardAgent = {
  async generateFlashcards(topic: string, count: number = 10): Promise<Flashcard[]> {
    const response = await ai.models.generateContent({
      model,
      contents: `Generate ${count} flashcards for the topic: "${topic}". Each flashcard should have a 'front' (question/term) and 'back' (answer/definition).`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              front: { type: Type.STRING },
              back: { type: Type.STRING }
            },
            required: ["front", "back"]
          }
        }
      }
    });
    return JSON.parse(response.text);
  }
};

export const codeMentorAgent = {
  async reviewCode(code: string, language: string) {
    const prompt = `Review the following ${language} code and provide feedback on its correctness, efficiency, and readability. 
    Code:
    \`\`\`${language}
    ${code}
    \`\`\`
    Provide a clear, constructive review with suggestions for improvement. Use Markdown.`;
    
    const response = await ai.models.generateContent({
      model,
      contents: prompt,
    });
    return response.text;
  },
  async explainError(error: string, code: string, language: string) {
    const prompt = `Explain the following error in this ${language} code:
    Error: ${error}
    Code:
    \`\`\`${language}
    ${code}
    \`\`\`
    Provide a clear explanation of why the error occurred and how to fix it. Use Markdown.`;
    
    const response = await ai.models.generateContent({
      model,
      contents: prompt,
    });
    return response.text;
  }
};
