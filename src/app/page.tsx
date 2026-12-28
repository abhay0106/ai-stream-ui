'use client';

import { useState } from 'react';
import { useChat } from '@ai-sdk/react';

export default function Home() {
  const [input, setInput] = useState('');
  const { messages, sendMessage, status, stop } = useChat();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || status === 'streaming') return;
    sendMessage({ text: input });
    setInput('');
  };

  return (
    <main className="mx-auto flex h-screen max-w-2xl flex-col p-4">
      <h1 className="mb-4 text-xl font-semibold">AI Streaming UI</h1>

      <div className="flex-1 space-y-3 overflow-y-auto rounded border p-4">
        {messages.length === 0 && (
          <p className="text-sm text-gray-500">
            Try: &quot;Compare React vs Next.js&quot; or &quot;Compare Redux vs Zustand&quot;
          </p>
        )}

        {messages.map((m) => (
          <div
            key={m.id}
            className={`space-y-2 rounded-lg p-3 text-sm ${
              m.role === 'user'
                ? 'ml-10 bg-blue-600 text-white'
                : 'mr-10 bg-gray-100 text-gray-900'
            }`}
          >
            {m.parts.map((part, idx) => {
              if (part.type === 'text') {
                return <span key={idx}>{part.text}</span>;
              }

              if (part.type === 'tool-compareTech' && part.state === 'output-available') {
                const data = part.output as {
                  techA: string;
                  techB: string;
                  bestForA: string;
                  bestForB: string;
                  verdict: string;
                };

                return (
                  <div
                    key={idx}
                    className="mt-2 rounded-lg border border-gray-300 bg-white p-4 shadow-sm"
                  >
                    <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-blue-600">
                      Generative UI · Tech Comparison
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="rounded bg-gray-50 p-3">
                        <div className="font-semibold text-gray-900">{data.techA}</div>
                        <p className="mt-1 text-xs text-gray-600">{data.bestForA}</p>
                      </div>
                      <div className="rounded bg-gray-50 p-3">
                        <div className="font-semibold text-gray-900">{data.techB}</div>
                        <p className="mt-1 text-xs text-gray-600">{data.bestForB}</p>
                      </div>
                    </div>
                    <p className="mt-3 border-t pt-2 text-xs font-medium text-gray-800">
                      Verdict: {data.verdict}
                    </p>
                  </div>
                );
              }

              return null;
            })}
          </div>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="mt-4 flex gap-2">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask or try: Compare Redux vs Zustand"
          className="flex-1 rounded border px-3 py-2 text-sm"
        />
        {status === 'streaming' ? (
          <button
            type="button"
            onClick={stop}
            className="rounded bg-red-600 px-4 py-2 text-sm text-white"
          >
            Stop
          </button>
        ) : (
          <button
            type="submit"
            className="rounded bg-black px-4 py-2 text-sm text-white"
          >
            Send
          </button>
        )}
      </form>
    </main>
  );
}