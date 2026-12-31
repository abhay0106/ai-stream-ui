# AI Stream UI

A production-style **Next.js (App Router)** AI streaming interface demonstrating real-time LLM streaming, Zod-validated Generative UI tool calling, and modern React state management.

## Key Features
- **Real-Time SSE Streaming:** Token-by-token responses powered by the **Vercel AI SDK** (`useChat` + `streamText`) and **Gemini 3.5 Flash-Lite**, with `AbortController`-backed stream cancellation (`Stop` button).
- **Generative UI (Tool Calling):** Strict **Zod schema** validation (`compareTech`) renders type-safe interactive React comparison cards directly inside the chat stream.
- **Client State (Zustand):** Lightweight store managing UI filter mode (`All` / `Compare`), session message counter, and chat reset.
- **Server State (TanStack Query):** Fetches and caches suggested prompts from `/api/prompts` with loading skeletons and retry handling.
- **Resilient UX:** Error banners with one-click retry (`regenerate`), empty-state prompt chips, and clean responsive styling with Tailwind CSS & Lucide icons.

## Tech Stack
- **Framework:** Next.js (App Router), TypeScript, Tailwind CSS
- **AI Layer:** Vercel AI SDK (`@ai-sdk/react`, `@ai-sdk/google`), Zod
- **State Management:** Zustand, TanStack Query

## Getting Started
1. Install dependencies:
   ```bash
   npm install