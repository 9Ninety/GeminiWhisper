import * as z from "zod/mini";
import { HttpError } from "./http.mjs";

const GeminiSuccessSchema = z.object({
  candidates: z.array(z.object({
    content: z.object({
      parts: z.array(z.object({
        text: z.string(),
      })),
    }),
  })),
});

const GeminiErrorSchema = z.object({
  error: z.object({
    message: z.string(),
    code: z.number(),
  }),
});

export interface TranscribeOptions {
  baseUrl: string;
  modelName: string;
  apiKey: string;
  mimeType: string;
  audioBase64: string;
}

export async function transcribe(options: TranscribeOptions): Promise<string> {
  const payload = {
    system_instruction: {
      parts: [{ text: "You are an AI STT engine, your task is transcribe the given audio without any explanations. Use Simplified Chinese for Chinese speakers." }],
    },
    contents: [
      {
        role: "user",
        parts: [
          {
            inline_data: {
              mime_type: options.mimeType,
              data: options.audioBase64,
            },
          },
          {
            text: "👆 Do not include non human sound.",
          },
        ],
      },
    ],
  };

  const response = await fetch(`${options.baseUrl}/v1beta/models/${options.modelName}:generateContent`, {
    method: "POST",
    headers: {
      "x-goog-api-key": options.apiKey,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  const raw: unknown = await response.json();

  if (!response.ok) {
    const data = GeminiErrorSchema.parse(raw);
    console.error("Error from Gemini Flash backend:", data);
    throw new HttpError(response.status, data.error.message);
  }

  const data = GeminiSuccessSchema.parse(raw);
  const text = data.candidates[0]?.content.parts[0]?.text;

  if (!text) {
    console.error("No transcription found in Gemini Flash response:", JSON.stringify(data));
    throw new HttpError(500, "Internal Server Error: No transcription received.");
  }

  return text;
}
