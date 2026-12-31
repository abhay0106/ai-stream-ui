import { NextResponse } from 'next/server';

const SUGGESTED_PROMPTS = [
  {
    id: '1',
    label: 'Compare React vs Next.js',
    prompt: 'Compare React vs Next.js for a production SaaS app',
    category: 'compare',
  },
  {
    id: '2',
    label: 'Compare Zustand vs Redux',
    prompt: 'Compare Zustand vs Redux Toolkit for a senior frontend interview',
    category: 'compare',
  },
  {
    id: '3',
    label: 'Explain SSE vs WebSockets',
    prompt: 'Explain Server-Sent Events vs WebSockets in simple terms with tradeoffs',
    category: 'general',
  },
  {
    id: '4',
    label: 'Explain React Fiber',
    prompt: 'How does React Fiber reconciliation work under the hood?',
    category: 'general',
  },
];

export async function GET() {
  return NextResponse.json({ prompts: SUGGESTED_PROMPTS });
}