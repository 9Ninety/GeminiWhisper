# Gemini Whisper

An AWS Lambda function that exposes an OpenAI-compatible `/v1/audio/transcriptions` endpoint, but forwards the audio to Google's Gemini API for transcription.

This lets you use tools that expect the Whisper API (e.g. voice input features) with Gemini as the backend.

## How it works

1. Receives a `multipart/form-data` POST with an audio file (same format as the OpenAI Whisper API).
2. Extracts the audio, base64-encodes it, and sends it to a Gemini `generateContent` endpoint.
3. Returns the transcription as `{ "text": "..." }`.

## Environment variables

| Variable     | Description                                                        |
| ------------ | ------------------------------------------------------------------ |
| `BASE_URL`   | Gemini API base URL (e.g. `https://generativelanguage.googleapis.com`) |
| `MODEL_NAME` | Gemini model to use (e.g. `gemini-flash-lite-latest`)                     |

The Gemini API key is passed through from the request's `Authorization: Bearer <key>` header.

## Build and deploy

Requires Bun.

```sh
bun i
bnn zip       # typechecks, bundles, and creates lambda.zip
```

Create a Lambda function in the AWS Console, upload `lambda.zip`, set the environment variables, and enable Function URL.

## License

GPL-2.0-only
