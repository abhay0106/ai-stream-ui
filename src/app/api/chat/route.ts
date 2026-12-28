import { google } from '@ai-sdk/google';
import { streamText, convertToModelMessages, tool, UIMessage } from 'ai';
import { z } from 'zod';

export async function POST(req: Request) {
  const { messages }: { messages: UIMessage[] } = await req.json();

  const result = streamText({
    model: google('gemini-3.5-flash-lite'),
    system:
      'You are a Senior Frontend & AI assistant. When the user asks to compare two technologies, ALWAYS use the compareTech tool.',
    messages: await convertToModelMessages(messages),
    tools: {
      compareTech: tool({
        description: 'Compare two frontend or software engineering technologies side-by-side',
        inputSchema: z.object({
          techA: z.string().describe('First technology name'),
          techB: z.string().describe('Second technology name'),
          bestForA: z.string().describe('Best use case for first technology'),
          bestForB: z.string().describe('Best use case for second technology'),
          verdict: z.string().describe('Short 1-line architectural recommendation'),
        }),
        execute: async ({ techA, techB, bestForA, bestForB, verdict }) => {
          return { techA, techB, bestForA, bestForB, verdict };
        },
      }),
    },
  });

  return result.toUIMessageStreamResponse();
}