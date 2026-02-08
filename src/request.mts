import type { APIGatewayProxyEventV2 } from "aws-lambda";
import { HttpError } from "./http.mjs";
import { parseMultipart } from "./multipart.mjs";

interface EnvConfig {
  baseUrl: string;
  modelName: string;
}

export function validateEnvConfig(): EnvConfig {
  const baseUrl = process.env["BASE_URL"];
  if (!baseUrl) {
    throw new HttpError(500, "Internal Server Error: BASE_URL not configured.");
  }

  const modelName = process.env["MODEL_NAME"];
  if (!modelName) {
    throw new HttpError(500, "Internal Server Error: MODEL_NAME not configured.");
  }

  return { baseUrl, modelName };
}

export function extractApiKey(event: APIGatewayProxyEventV2): string | undefined {
  const authHeader = event.headers["authorization"];
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return undefined;
  }
  
  return authHeader.split(" ")[1];
}

export interface AudioFile {
  mimeType: string;
  audioBase64: string;
}

export async function getAudioFile(event: APIGatewayProxyEventV2): Promise<AudioFile> {
  const contentType = event.headers["content-type"] ?? "";
  if (!contentType.includes("multipart/form-data")) {
    throw new HttpError(400, "Bad Request: Content-Type must be multipart/form-data.");
  }

  if (!event.body) {
    throw new HttpError(400, "Bad Request: No body provided.");
  }

  if (!event.isBase64Encoded) {
    throw new HttpError(500, "Internal Server Error: Expected base64-encoded body.");
  }

  const bodyBuffer = Buffer.from(event.body, "base64");
  const files = await parseMultipart({ "content-type": contentType }, bodyBuffer);
  const file = files.find((f) => f.fieldname === "file");

  if (!file) {
    throw new HttpError(400, "Bad Request: No file provided or invalid file type.");
  }

  let mimeType = file.mimeType || "audio/wav";
  if (!mimeType.startsWith("audio/")) {
    const fileExt = file.filename.split(".").pop() ?? "wav";
    mimeType = `audio/${fileExt}`;
  }

  return { mimeType, audioBase64: file.data.toString("base64") };
}
