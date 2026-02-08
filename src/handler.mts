import type { APIGatewayProxyEventV2, APIGatewayProxyResultV2, Context } from "aws-lambda";
import { HttpError, corsHeaders, jsonResponse } from "./http.mjs";
import { validateEnvConfig, extractApiKey, getAudioFile } from "./request.mjs";
import { transcribe } from "./gemini.mjs";

export const handler = async (
  event: APIGatewayProxyEventV2,
  _context: Context,
): Promise<APIGatewayProxyResultV2> => {
  const method = event.requestContext.http.method;
  const path = event.requestContext.http.path;

  if (method === "OPTIONS") {
    return { statusCode: 204, headers: corsHeaders };
  }

  if (method === "POST" && path === "/v1/audio/transcriptions") {
    const apiKey = extractApiKey(event);
    if (!apiKey) {
      return jsonResponse(401, { error: "Unauthorized: Missing or invalid Authorization header." });
    }

    try {
      const { baseUrl, modelName } = validateEnvConfig();
      const { mimeType, audioBase64 } = await getAudioFile(event);

      console.log(`Received file with mime ${mimeType}`);

      const text = await transcribe({ baseUrl, modelName, apiKey, mimeType, audioBase64 });
      console.log("Transcription successful.");

      return jsonResponse(200, { text }, { "Access-Control-Allow-Origin": "*" });
    } catch (error) {
      if (error instanceof HttpError) {
        return jsonResponse(error.statusCode, { error: error.message });
      }
      console.error("Unexpected error:", error);
      return jsonResponse(500, { error: "Internal Server Error." });
    }
  }

  return jsonResponse(404, { error: "Not Found" });
};
