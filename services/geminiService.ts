import { GoogleGenAI, Type } from "@google/genai";
import { Question, QuestionType } from "../types";

const generateId = () => Math.random().toString(36).substr(2, 9);

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateQuestionsFromTopic = async (topic: string): Promise<Question[]> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Generate a validation form for the topic: "${topic}". 
      Include 5-7 questions.
      Use a mix of types: LONG_TEXT, SHORT_TEXT, MULTIPLE_CHOICE, RATING.
      For MULTIPLE_CHOICE, provide 3-5 options.`,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              type: { type: Type.STRING, enum: Object.values(QuestionType) },
              description: { type: Type.STRING },
              required: { type: Type.BOOLEAN },
              options: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    label: { type: Type.STRING }
                  }
                }
              }
            },
            required: ['title', 'type', 'required']
          }
        }
      }
    });

    const questionsData = JSON.parse(response.text || "[]");

    const questions: Question[] = questionsData.map((q: any) => ({
      id: generateId(),
      type: q.type,
      title: q.title,
      description: q.description,
      required: q.required,
      options: q.options?.map((o: any) => ({ id: generateId(), label: o.label })),
    }));

    // Always add a voice question to showcase app capability
    questions.push({
      id: generateId(),
      type: QuestionType.VOICE,
      title: "Is there anything else you'd like to share? (Voice message)",
      required: false,
      maxDuration: 120
    });

    return questions;
  } catch (error) {
    console.error("Gemini generation failed:", error);
    // In case of error, return a fallback or rethrow. 
    // For now, let's return an empty array to handle gracefully in UI or let it bubble up.
    throw error;
  }
};