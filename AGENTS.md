# AGENTS.md

## Commands

- `bun run typecheck` — typecheck only
- `bun run build` — build only
- `bun run zip` — typecheck, build, and zip for Lambda deploy (all-in-one)

## Architecture

AWS Lambda function behind a Function URL, acting as an OpenAI-compatible transcription proxy for Google Gemini.

`POST /v1/audio/transcriptions` (multipart) → extract audio via `@fastify/busboy` → base64-encode → forward to Gemini `generateContent` → respond with `{ "text": "..." }`.

`BASE_URL` and `MODEL_NAME` are env vars. The API key is passed through from the request's `Authorization: Bearer` header.

## Code Style

- ESM source (`.mts`). Use `import type` for type-only imports.
- Never use `any`; use `unknown` with type guards instead.
- Use bracket notation for indexed access (`d["key"]`).
- Explicit type annotations on function parameters and return types.
- Do not omit semicolons. Use double quotes for strings.
- Keep dependencies minimal; prefer Node built-ins where possible.
